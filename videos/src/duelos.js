// Vídeos de "duelo": duas cidades do ABC comparadas nos 18 indicadores do Mapa da Desigualdade.
// Regra: cada indicador vale 1 ponto; se o valor exibido é igual nas duas, é empate.
// Sem JSX nem Remotion: usado por Duelo.jsx, gerar-narracao.mjs e renderizar-contagens.mjs.
import { INDICADORES, montarCidades, nomeTexto } from "./indicadores.js";

// indicadores em que o maior valor é o melhor (nos demais, o menor)
const MAIOR_MELHOR = new Set(["vacina", "jovensEM", "internetEscolas", "esgoto", "agua", "pibHab", "cultura"]);
const cena = (id, fala, segurar) => ({ id, fala, texto: fala, minimo: segurar, segurar });

export function compararCidades(A, B) {
  return INDICADORES.filter((i) => !i.volatil).map((i) => {
    const va = i.formato(A[i.id]);
    const vb = i.formato(B[i.id]);
    const vence = va === vb ? "=" : (MAIOR_MELHOR.has(i.id) ? A[i.id] > B[i.id] : A[i.id] < B[i.id]) ? "A" : "B";
    return { id: i.id, nome: i.nome, grupo: i.grupo, va, vb, vence };
  });
}
const contar = (linhas, quem) => linhas.filter((l) => l.vence === quem).length;

export function montarDuelos(abc, md, extra) {
  const cidades = montarCidades(abc, md, extra).map((c) => ({ ...c, curto: nomeTexto(c) }));
  const cid = (n) => cidades.find((c) => c.curto === n);

  // "esperado" trava o placar dito na narração: se os dados mudarem, o script para em vez de mentir
  const duelo = ({ a, b, esperado, ...resto }) => {
    const A = cid(a);
    const B = cid(b);
    const linhas = compararCidades(A, B);
    const rodadas = ["vida", "cidade"].map((g) => linhas.filter((l) => l.grupo === g));
    const placar = [...rodadas, linhas].map((r) => [contar(r, "A"), contar(r, "B"), contar(r, "=")].join("-"));
    if (placar.join(" ") !== esperado.join(" ")) throw new Error(`Duelo ${a} x ${b}: placar ${placar} diferente do narrado ${esperado}`);
    return { A, B, rodadas, ...resto };
  };

  const fonte = "18 indicadores, 1 ponto cada (valor igual = empate). IBGE, DataSUS, INEP, SINISA e MDS, 2021 a 2024, via Mapa da Desigualdade 2026 (Rede Nossa São Paulo e ICS).";

  return {
    "sbc-diadema": duelo({
      a: "São Bernardo", b: "Diadema", esperado: ["4-4-0", "4-5-1", "8-9-1"],
      saida: "duelo-sbc-diadema", pasta: "narracao/duelo-sbc-diadema", fonte,
      resultado: [["DIADEMA", "dourado"], ["POR 1 PONTO", "dourado"]],
      virada: { titulo: [["MAS NO"], ["RANKING GERAL...", "vermelho"]] },
      legendas: { abertura: ["São Bernardo", "x Diadema"], regra: ["18 indicadores,", "1 ponto cada"], resultado: ["Diadema 9, São Bernardo 8,", "1 empate"], virada: ["São Bernardo fica", "11 posições à frente"], fim: ["Comenta o nome", "da sua cidade"] },
      roteiro: [
        cena("abertura", "São Bernardo ou Diadema: quem fica na frente?", 90),
        cena("regra", "Comparamos dezoito indicadores. Cada um vale um ponto.", 80),
        cena("rodada1", "Em saúde e educação, quatro a quatro. São Bernardo tem menos mortalidade infantil. Diadema vacina mais e tem mais jovens com ensino médio completo.", 240),
        cena("rodada2", "Em trabalho e vida na cidade, Diadema fica com cinco, São Bernardo com quatro. São Bernardo tem menos homicídios. Diadema tem menos mortes no trânsito e mais coleta de esgoto. No desemprego, empate.", 280),
        cena("resultado", "No total, Diadema nove, São Bernardo oito, e um empate.", 110),
        cena("virada", "Mas no ranking geral do Mapa da Desigualdade, que tem outros indicadores, São Bernardo é o décimo segundo, e Diadema, o vigésimo terceiro.", 150),
        cena("fim", "Você concorda com o placar? Comenta aqui.", 110),
      ],
    }),
    "sa-sbc": duelo({
      a: "Santo André", b: "São Bernardo", esperado: ["6-2-0", "6-4-0", "12-6-0"],
      saida: "duelo-santo-andre-sbc", pasta: "narracao/duelo-sa-sbc", fonte,
      resultado: [["SANTO ANDRÉ"], ["NA FRENTE"]],
      virada: { titulo: [["MAS NO"], ["RANKING GERAL...", "vermelho"]] },
      legendas: { abertura: ["Santo André", "x São Bernardo"], regra: ["18 indicadores,", "1 ponto cada"], resultado: ["Santo André 12,", "São Bernardo 6"], virada: ["elas estão", "coladas"], fim: ["Comenta o nome", "da sua cidade"] },
      roteiro: [
        cena("abertura", "Santo André ou São Bernardo: quem fica na frente?", 90),
        cena("regra", "Comparamos dezoito indicadores. Cada um vale um ponto.", 80),
        cena("rodada1", "Em saúde e educação, seis a dois para Santo André, que tem mais jovens com ensino médio completo e mais internet nas escolas públicas. São Bernardo vacina mais.", 240),
        cena("rodada2", "Em trabalho e vida na cidade, seis a quatro para Santo André, que tem menos desemprego e menos mortes no trânsito. São Bernardo tem menos homicídios e menos pobreza no Cadastro Único.", 280),
        cena("resultado", "No total, Santo André doze, São Bernardo seis.", 110),
        cena("virada", "Mas no ranking geral do Mapa da Desigualdade, que tem outros indicadores, elas estão coladas: décimo primeiro e décimo segundo lugar.", 150),
        cena("fim", "Você concorda com o placar? Comenta aqui.", 110),
      ],
    }),
  };
}
