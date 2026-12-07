#!/usr/bin/env python3
"""
Radar dos Diários Oficiais — coleta contratos, dispensas e inexigibilidades
publicados nos diários oficiais do Grande ABC e salva no Supabase.

Fonte: API pública do Querido Diário (https://queridodiario.ok.org.br), que já
baixa e transforma em texto os diários de vários municípios. Hoje só
São Bernardo do Campo tem texto aproveitável lá — Santo André sai como imagem
(precisaria de OCR) e as outras 5 cidades ainda não estão cobertas.

Uso:
  python3 radar/coletar.py              # últimos 7 dias, só mostra o resultado
  python3 radar/coletar.py --dias 30    # últimos 30 dias
  python3 radar/coletar.py --salvar     # envia pro Supabase

Pra salvar, defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente
(a service role key fica só no servidor / GitHub Secrets, nunca no site).

Só usa a biblioteca padrão do Python — não precisa instalar nada.
"""

import argparse
import hashlib
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from datetime import date, timedelta

API = "https://api.queridodiario.org.br/gazettes"

# Código IBGE de cada cidade com texto aproveitável no Querido Diário.
CIDADES = {
    "3548708": "São Bernardo do Campo",
}

# Contratos acima desse valor ganham o selo de "valor alto" no site.
VALOR_ALTO = 1_000_000

# Onde começa cada publicação (extrato, termo, dispensa...). Usado pra cortar
# o texto do diário em blocos, um por contrato.
INICIO_BLOCO = re.compile(
    r"\b\d{1,3}\.\s+TERMO\s+DE"
    r"|EXTRATOS?\s+D[EOA]S?\s+(?:TERMOS?\s+DE\s+)?CONTRATO"
    r"|\bCONTRATO\s+N[º°o.]"
    r"|\bPR\s+N[º°]"
    r"|TERMO\s+DE\s+ADITAMENTO",
    re.IGNORECASE,
)

CONTRATADA = re.compile(r"\b(?:CONTRATAD[AO]|VENCEDORA)\s*:\s*", re.IGNORECASE)

# Rótulos que encerram o nome da empresa contratada.
FIM_CAMPO = (
    r"(?=\s*[.,;]?\s*(?:CNPJ|CPF|PROCESSO|VALOR|MODALIDADE|OBJETO|VIG[ÊE]NCIA|"
    r"FUNDAMENTO|EMBASAMENTO|ASSINATURA|PRAZO|DOTA[ÇC][ÃA]O)\b|:\s*\d{2}/\d{2}/\d{4}|$)"
)

VALOR = re.compile(r"\bVALOR[^:]{0,20}:\s*R\$\s*([\d.]+,\d{2})", re.IGNORECASE)
# O objeto termina no próximo rótulo ("VALOR:", "VIGÊNCIA:"...) — só com os
# dois-pontos, porque essas palavras também aparecem soltas no texto — ou na
# assinatura do departamento ("SA-2, 29 de outubro de 2026").
OBJETO = re.compile(
    r"\bOBJETO\s*:\s*(.+?)(?=\s*(?:CONTRATAD[AO]|VALOR|VIG[ÊE]NCIA|ASSINATURA|PROCESSO|"
    r"MODALIDADE|FUNDAMENTO|EMBASAMENTO|CNPJ)[^:]{0,15}:|\.\s+[A-Z]{2,5}-?\d*,\s+\d{1,2}\s+de\s+\w+\s+de\s+\d{4}|$)",
    re.IGNORECASE,
)
CNPJ = re.compile(r"\b(\d{2}\.\d{3}\.\d{3}/\d{4}-\d{2})\b")
# Cabeçalho de página do diário de São Bernardo: "29 de outubro de 2026 | Edição 2702 38"
PAGINA = re.compile(r"\d{1,2} de \w+ de \d{4}\s+\|\s+Edi[çc][ãa]o\s+\d+\s+(\d+)", re.IGNORECASE)


def baixar(url, tentativas=3):
    for i in range(tentativas):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "indice-abc-radar/1.0"})
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except Exception as e:
            if i == tentativas - 1:
                raise
            print(f"  tentando de novo ({e})", file=sys.stderr)


def listar_diarios(ibge, desde):
    params = urllib.parse.urlencode({
        "territory_ids": ibge,
        "published_since": desde.isoformat(),
        "size": 100,
        "sort_by": "descending_date",
    })
    data = json.loads(baixar(f"{API}?{params}"))
    return data.get("gazettes", [])


def normalizar(texto):
    """Junta o texto do diário numa linha só, guardando onde cada página começa."""
    partes, paginas, pos = [], [], 0
    for linha in texto.splitlines():
        m = PAGINA.search(linha)
        if m:
            paginas.append((pos, int(m.group(1))))
            continue
        linha = re.sub(r"\s+", " ", linha).strip()
        if not linha or set(linha) <= set(".-– "):
            continue
        partes.append(linha)
        pos += len(linha) + 1
    return " ".join(partes), paginas


def pagina_em(paginas, pos):
    atual = 1
    for inicio, num in paginas:
        if inicio > pos:
            break
        atual = num
    return atual


def limpar(s, limite):
    s = re.sub(r"\s+", " ", s).strip(" .,;–-")
    return s[:limite].rstrip() + ("…" if len(s) > limite else "")


def tipo_do_bloco(bloco):
    b = bloco.upper()
    if "INEXIGIBILIDADE" in b:
        return "inexigibilidade"
    if "DISPENSA" in b:
        return "dispensa"
    if "ADITAMENTO" in b or "ADITIVO" in b:
        return "aditamento"
    if "APOSTILAMENTO" in b:
        return "apostilamento"
    return "contrato"


def valor_float(s):
    return float(s.replace(".", "").replace(",", "."))


def extrair(texto, diario, cidade):
    linha, paginas = normalizar(texto)
    inicios = [m.start() for m in INICIO_BLOCO.finditer(linha)]
    achados = [m for m in CONTRATADA.finditer(linha)]
    itens = []

    for i, m in enumerate(achados):
        anterior = achados[i - 1].end() if i > 0 else 0
        proximo = achados[i + 1].start() if i + 1 < len(achados) else len(linha)

        # Começo do bloco: o último "início de publicação" antes da contratada,
        # sem voltar pra dentro do bloco anterior.
        candidatos = [a for a in inicios if anterior < a <= m.start()]
        ini = candidatos[-1] if candidatos else max(anterior, m.start() - 600)
        # Fim do bloco: o próximo "início de publicação" depois da contratada.
        depois = [a for a in inicios if m.end() < a < proximo]
        fim = depois[0] if depois else min(proximo, m.end() + 1500)
        bloco = linha[ini:fim]

        emp = re.match(r"(.+?)" + FIM_CAMPO, linha[m.end():fim], re.IGNORECASE)
        empresa = limpar(emp.group(1) if emp else linha[m.end():m.end() + 120], 160)
        if len(empresa) < 3:
            continue

        v = VALOR.search(bloco)
        valor = valor_float(v.group(1)) if v else None
        o = OBJETO.search(bloco)
        if o:
            objeto = limpar(o.group(1), 400)
        else:
            # Sem "OBJETO:", usa o texto entre o começo do bloco e a contratada.
            objeto = limpar(linha[ini:m.start()], 400)
        cnpj = CNPJ.search(bloco)
        tipo = tipo_do_bloco(bloco)
        pagina = pagina_em(paginas, m.start())

        chave = f"{diario['url']}|{empresa}|{valor}|{objeto[:80]}"
        itens.append({
            "id": hashlib.sha1(chave.encode()).hexdigest()[:20],
            "city": cidade,
            "published_on": diario["date"],
            "edition": diario.get("edition"),
            "tipo": tipo,
            "empresa": empresa,
            "cnpj": cnpj.group(1) if cnpj else None,
            "valor": valor,
            "objeto": objeto,
            "alerta": tipo in ("dispensa", "inexigibilidade") or (valor or 0) >= VALOR_ALTO,
            "pdf_url": f"{diario['url']}#page={pagina}",
            "trecho": limpar(bloco, 1200),
        })

    # O mesmo extrato às vezes aparece duas vezes no diário.
    unicos = {}
    for it in itens:
        unicos.setdefault(it["id"], it)
    return list(unicos.values())


def salvar_supabase(itens):
    url = os.environ.get("SUPABASE_URL")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if not url or not key:
        sys.exit("Faltam SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente.")
    for i in range(0, len(itens), 200):
        lote = json.dumps(itens[i:i + 200]).encode()
        req = urllib.request.Request(
            f"{url.rstrip('/')}/rest/v1/radar_contratos?on_conflict=id",
            data=lote,
            method="POST",
            headers={
                "apikey": key,
                "Authorization": f"Bearer {key}",
                "Content-Type": "application/json",
                "Prefer": "resolution=merge-duplicates,return=minimal",
            },
        )
        with urllib.request.urlopen(req, timeout=60):
            pass


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--dias", type=int, default=7, help="quantos dias pra trás buscar (padrão: 7)")
    p.add_argument("--salvar", action="store_true", help="envia o resultado pro Supabase")
    p.add_argument("--json", help="grava o resultado num arquivo .json")
    args = p.parse_args()

    desde = date.today() - timedelta(days=args.dias)
    todos = []
    for ibge, cidade in CIDADES.items():
        diarios = listar_diarios(ibge, desde)
        print(f"{cidade}: {len(diarios)} diário(s) desde {desde.strftime('%d/%m/%Y')}", file=sys.stderr)
        for d in diarios:
            if not d.get("txt_url"):
                continue
            texto = baixar(d["txt_url"]).decode("utf-8", errors="replace")
            itens = extrair(texto, d, cidade)
            print(f"  {d['date']} ed. {d.get('edition')}: {len(itens)} contrato(s)", file=sys.stderr)
            todos.extend(itens)

    alertas = [i for i in todos if i["alerta"]]
    print(f"\nTotal: {len(todos)} contrato(s), {len(alertas)} com alerta.", file=sys.stderr)
    for it in sorted(todos, key=lambda x: -(x["valor"] or 0))[:15]:
        valor = f"R$ {it['valor']:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".") if it["valor"] else "sem valor"
        marca = "⚠ " if it["alerta"] else "  "
        print(f"{marca}{it['published_on']} {it['tipo']:<15} {valor:>18}  {it['empresa'][:60]}", file=sys.stderr)

    if args.json:
        with open(args.json, "w", encoding="utf-8") as f:
            json.dump(todos, f, ensure_ascii=False, indent=2)
    if args.salvar:
        salvar_supabase(todos)
        print("Salvo no Supabase.", file=sys.stderr)


if __name__ == "__main__":
    main()
