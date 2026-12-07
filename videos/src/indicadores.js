// Catálogo dos 19 indicadores do Mapa da Desigualdade 2026 que temos por cidade,
// com a posição de cada cidade entre os 39 municípios (1º = melhor).
// Sem JSX nem Remotion, pra ser usado também pelos scripts de linha de comando (legendas).
import { umDecimal } from "./roteiros.js";

const pct = (v) => `${umDecimal(v)}%`;
const dec = (v) => umDecimal(v);
const milReais = (v) => `R$ ${Math.round(v / 1000)} mil`;

// chave do desigualdade-extra.json → campo usado aqui
const EXTRA = {
  "Mortalidade infantil (crianças menores de 1 ano) (mil nascidas vivas)": "mortInfantil",
  "Gravidez na adolescência (%)": "gravidezAdol",
  "Cobertura vacinal (%)": "vacina",
  "Obesidade infantil (%)": "obesidadeInfantil",
  "Incidência de tuberculose (100 mil habitantes)": "tuberculose",
  "Analfabetismo na população com 15 anos ou mais (%)": "analfabetismo",
  "Jovens entre 18 e 19 anos de idade com ensino médio concluído (%)": "jovensEM",
  "Acesso à internet nas escolas do ensino fundamental e médio, na rede pública (%)": "internetEscolas",
  "População atendida com esgotamento sanitário (%)": "esgoto",
  "População total atendida com abastecimento de água (%)": "agua",
  "Mortes no trânsito (100 mil habitantes)": "transito",
  "Percentual da população de baixa renda com tempo de deslocamento ao trabalho superior a uma hora (%)": "deslocamento",
  "PIB per capita (R$ per capita)": "pibHab",
  "Percentual de pessoas abaixo da linha da pobreza no Cadastro Único pós Bolsa Família": "pobreza",
  "Centros culturais, casas e espaços de cultura (100 mil habitantes)": "cultura",
};

// grupo: em qual slide da tabela o indicador aparece
// volatil: taxa com poucos casos em cidade pequena — fica na tabela, mas não entra em "vai bem / fica pra trás"
export const INDICADORES = [
  { id: "mortInfantil", nome: "Mortalidade infantil", unidade: "por mil nascidos vivos", ano: 2023, fonte: "DataSUS", formato: dec, grupo: "vida" },
  { id: "gravidezAdol", nome: "Mães adolescentes", unidade: "% dos nascidos", ano: 2023, fonte: "DataSUS", formato: pct, grupo: "vida" },
  { id: "vacina", nome: "Cobertura vacinal", unidade: "% do público-alvo", ano: 2022, fonte: "DataSUS", formato: pct, grupo: "vida" },
  { id: "obesidadeInfantil", nome: "Obesidade infantil", unidade: "% das crianças até 5 anos", ano: 2024, fonte: "DataSUS", formato: pct, grupo: "vida" },
  { id: "tuberculose", nome: "Tuberculose", unidade: "casos por 100 mil hab.", ano: 2024, fonte: "DataSUS", formato: dec, grupo: "vida" },
  { id: "analfabetismo", nome: "Analfabetismo", unidade: "% com 15 anos ou mais", ano: 2022, fonte: "IBGE", formato: pct, grupo: "vida" },
  { id: "jovensEM", nome: "Ensino médio completo", unidade: "% dos jovens de 18 e 19 anos", ano: 2022, fonte: "IBGE", formato: pct, grupo: "vida" },
  { id: "internetEscolas", nome: "Internet nas escolas", unidade: "% das escolas públicas", ano: 2024, fonte: "INEP", formato: pct, grupo: "vida" },
  { id: "esgoto", nome: "Coleta de esgoto", unidade: "% da população", ano: 2023, fonte: "SINISA", formato: (v) => (v >= 99.95 ? "100%" : pct(v)), grupo: "cidade" },
  { id: "agua", nome: "Água encanada", unidade: "% da população", ano: 2024, fonte: "SINISA", formato: (v) => (v >= 99.95 ? "100%" : pct(v)), grupo: "cidade" },
  { id: "desemprego", nome: "Desemprego", unidade: "% da força de trabalho", ano: 2022, fonte: "IBGE", formato: pct, grupo: "cidade" },
  { id: "desempregoJovens", nome: "Desemprego jovem", unidade: "% de 14 a 29 anos", ano: 2022, fonte: "IBGE", formato: pct, grupo: "cidade" },
  { id: "pibHab", nome: "PIB por habitante", unidade: "riqueza produzida, não salário", ano: 2023, fonte: "IBGE", formato: milReais, grupo: "cidade" },
  { id: "pobreza", nome: "Abaixo da linha da pobreza", unidade: "% no CadÚnico, após o Bolsa Família", ano: 2024, fonte: "MDS", formato: pct, grupo: "cidade" },
  { id: "deslocamento", nome: "Mais de 1h até o trabalho", unidade: "% dos trabalhadores de baixa renda", ano: 2022, fonte: "IBGE", formato: pct, grupo: "cidade" },
  { id: "homicidios", nome: "Homicídios", unidade: "por 100 mil hab.", ano: 2023, fonte: "DataSUS", formato: dec, grupo: "cidade" },
  { id: "mulheresMortas", nome: "Mulheres assassinadas", unidade: "por 100 mil mulheres", ano: 2023, fonte: "DataSUS", formato: dec, grupo: "cidade", volatil: true },
  { id: "transito", nome: "Mortes no trânsito", unidade: "por 100 mil hab.", ano: 2023, fonte: "DataSUS", formato: dec, grupo: "cidade" },
  { id: "cultura", nome: "Espaços de cultura", unidade: "por 100 mil hab.", ano: 2021, fonte: "IBGE/Munic", formato: dec, grupo: "cidade" },
];

const num = (s) => Number(String(s).replace(/\./g, "").replace(",", "."));

// Junta abc.json + desigualdade.json + desigualdade-extra.json numa lista de cidades com
// cidade[id] = valor e cidade[`${id}Pos`] = posição entre os 39.
// Empates na última posição aparecem como 38 no painel; quem o painel aponta como "pior" vira 39.
export function montarCidades(abc, md, extra) {
  const cidades = abc.cidades.map((c) => ({ ...c, ...md.cidades[c.nome] }));
  for (const [chave, id] of Object.entries(EXTRA)) {
    const pior = extra.meta[chave].pior.split("\n")[1];
    for (const c of cidades) {
      const v = extra.valores[chave][c.nome];
      c[id] = num(v.valor);
      c[`${id}Pos`] = pior === c.nome ? md.municipios : Number(v.pos);
    }
  }
  // indicadores que só estão no desigualdade.json
  if (md.desemprego?.jovens?.pior) {
    const c = cidades.find((x) => x.nome === md.desemprego.jovens.pior[0]);
    if (c) c.desempregoJovensPos = md.municipios;
  }
  if (md.desemprego?.geral?.pior) {
    const c = cidades.find((x) => x.nome === md.desemprego.geral.pior[0]);
    if (c) c.desempregoPos = md.municipios;
  }
  return cidades;
}

// Médias da Grande SP de cada indicador (para os rankings temáticos)
export function medias(extra) {
  const m = {};
  for (const [chave, id] of Object.entries(EXTRA)) m[id] = num(extra.meta[chave].media);
  return m;
}

// Os n indicadores em que a cidade está melhor (ou pior) colocada
export function destaques(cidade, n, pior = false) {
  const lista = INDICADORES.filter((i) => !i.volatil).map((i) => ({ ...i, valor: cidade[i.id], pos: cidade[`${i.id}Pos`] }));
  lista.sort((a, b) => (pior ? b.pos - a.pos : a.pos - b.pos));
  return lista.slice(0, n);
}

// Nome da cidade pra texto corrido (o "curto" abrevia Rio Grande da Serra)
export const nomeTexto = (c) => (c.curto === "Rio Gde. da Serra" ? "Rio Grande da Serra" : c.curto);

// Legenda do post do Raio-X de uma cidade
export function legendaRaioX(cidade, N) {
  const c = { ...cidade, curto: nomeTexto(cidade) };
  const bons = destaques(c, 4);
  const ruins = destaques(c, 4, true);
  const linha = (i) => `${i.pos}º · ${i.nome}: ${i.formato(i.valor)}${i.unidade.startsWith("%") || i.id === "pibHab" ? "" : ` ${i.unidade}`}`;
  return [
    `Raio-X de ${c.curto} 🔎`,
    ``,
    `Como ${c.curto} se sai em ${INDICADORES.length} indicadores, comparada às ${N} cidades da Grande São Paulo. Arrasta pro lado 👉`,
    ``,
    `🏅 ${c.rankingGeral}º lugar no ranking geral do Mapa da Desigualdade 2026.`,
    ``,
    `✅ Onde vai bem`,
    ...bons.map(linha),
    ``,
    `⚠️ Onde fica pra trás`,
    ...ruins.map(linha),
    ``,
    `(1º = melhor situação entre as ${N} cidades)`,
    ``,
    `Mora em ${c.curto}? Comenta o que mais te surpreendeu 👇`,
    `Salva e manda pra alguém da cidade.`,
    ``,
    `Fontes: IBGE, DataSUS, INEP, SINISA/Ministério das Cidades e MDS (2021 a 2024), via Mapa da Desigualdade 2026 da Região Metropolitana de São Paulo (Rede Nossa São Paulo e Instituto Cidades Sustentáveis).`,
    ``,
    `#GrandeABC #${c.nome.replace(/[^\p{L}]/gu, "")} #RaioX #DadosAbertos #ÍndiceABC`,
  ].join("\n");
}
