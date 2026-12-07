// Busca os dados que os vídeos usam e grava em dados/abc.json:
// - contas públicas (TCE-SP) da tabela public_accounts do Supabase do site;
// - contorno oficial de cada município (malhas do IBGE), já convertido em desenho SVG.
// Rode de novo sempre que atualizar as contas no painel: `npm run dados`.
import fs from "node:fs";
import { geoMercator, geoPath, geoCentroid, geoArea } from "d3-geo";

// Mesmas variáveis do site (arquivo .env.local na pasta de cima)
const env = Object.fromEntries(
  fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split("\n")
    .filter((l) => l.includes("="))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")];
    })
);

// Código IBGE, nome curto pro vídeo e população (Censo 2022, igual ao site)
const CIDADES = [
  { nome: "São Bernardo do Campo", curto: "São Bernardo", ibge: 3548708, pop: 810729 },
  // o centro geométrico de Santo André cai no meio de Ribeirão Pires (por causa de Paranapiacaba),
  // então o nome vai na parte urbana, ao norte
  { nome: "Santo André", curto: "Santo André", ibge: 3547809, pop: 748919, rotulo: [370, 170] },
  { nome: "Mauá", curto: "Mauá", ibge: 3529401, pop: 418261 },
  { nome: "Diadema", curto: "Diadema", ibge: 3513801, pop: 393237 },
  { nome: "São Caetano do Sul", curto: "São Caetano", ibge: 3548807, pop: 165655 },
  { nome: "Ribeirão Pires", curto: "Ribeirão Pires", ibge: 3543303, pop: 115559 },
  { nome: "Rio Grande da Serra", curto: "Rio Gde. da Serra", ibge: 3544103, pop: 44170 },
];
const SAO_PAULO = 3550308; // aparece de fundo, só como referência

// Área do mapa dentro do vídeo (1080 de largura), em pixels
const MAPA = { largura: 960, altura: 1000 };

async function malha(codigo) {
  const url = `https://servicodados.ibge.gov.br/api/v3/malhas/municipios/${codigo}?formato=application/vnd.geo%2Bjson&qualidade=maxima`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`IBGE recusou a malha ${codigo}: ${res.status}`);
  return corrigirSentido((await res.json()).features[0]);
}

// O d3 espera os contornos no sentido anti-horário; algumas malhas do IBGE vêm
// no sentido contrário, e aí o d3 entende "o planeta inteiro menos a cidade".
function corrigirSentido(feature) {
  if (geoArea(feature) <= 2 * Math.PI) return feature;
  const g = feature.geometry;
  const inverter = (poligono) => poligono.map((anel) => [...anel].reverse());
  const coordinates = g.type === "Polygon" ? inverter(g.coordinates) : g.coordinates.map(inverter);
  return { ...feature, geometry: { ...g, coordinates } };
}

async function contas() {
  const url = `${env.VITE_SUPABASE_URL}/rest/v1/public_accounts?select=city,receita,despesa,period_start,as_of,source_url`;
  const res = await fetch(url, {
    headers: { apikey: env.VITE_SUPABASE_ANON_KEY, Authorization: `Bearer ${env.VITE_SUPABASE_ANON_KEY}` },
  });
  if (!res.ok) throw new Error(`Supabase recusou a consulta: ${res.status}`);
  return res.json();
}

const [linhas, ...formas] = await Promise.all([contas(), ...CIDADES.map((c) => malha(c.ibge)), malha(SAO_PAULO)]);
const formaSP = formas.pop();

// Enquadra só o ABC; São Paulo fica cortada na borda, como contexto
const projecao = geoMercator().fitSize([MAPA.largura, MAPA.altura], { type: "FeatureCollection", features: formas });
const caminho = geoPath(projecao);
const arred = (n) => Math.round(n * 10) / 10;

const cidades = CIDADES.map((c, i) => {
  const conta = linhas.find((l) => l.city === c.nome);
  if (!conta) throw new Error(`Sem contas públicas cadastradas para ${c.nome}`);
  const [cx, cy] = projecao(geoCentroid(formas[i]));
  const [[x0, y0], [x1, y1]] = caminho.bounds(formas[i]);
  return {
    nome: c.nome,
    curto: c.curto,
    pop: c.pop,
    receita: Number(conta.receita),
    despesa: Number(conta.despesa),
    receitaHab: Number(conta.receita) / c.pop,
    periodoInicio: conta.period_start,
    atualizadoEm: conta.as_of,
    fonte: conta.source_url,
    desenho: caminho(formas[i]),
    centro: c.rotulo || [arred(cx), arred(cy)],
    caixa: [arred(x0), arred(y0), arred(x1), arred(y1)],
  };
});

// Ranking de receita por habitante (1 = maior)
[...cidades].sort((a, b) => b.receitaHab - a.receitaHab).forEach((c, i) => { c.posicao = i + 1; });

const popTotal = cidades.reduce((s, c) => s + c.pop, 0);
const receitaTotal = cidades.reduce((s, c) => s + c.receita, 0);
const datas = [...new Set(cidades.map((c) => c.atualizadoEm))].sort();

const saida = {
  geradoEm: new Date().toISOString(),
  mapa: MAPA,
  atualizadoEm: datas[datas.length - 1],
  periodoInicio: cidades[0].periodoInicio,
  popTotal,
  receitaTotal,
  receitaHabMedia: receitaTotal / popTotal,
  saoPaulo: caminho(formaSP),
  cidades,
};

fs.mkdirSync(new URL("./dados/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("./dados/abc.json", import.meta.url), JSON.stringify(saida, null, 1));
console.log(`OK — ${cidades.length} cidades, contas de ${saida.atualizadoEm}.`);
for (const c of [...cidades].sort((a, b) => a.posicao - b.posicao)) {
  console.log(`  ${c.posicao}º ${c.nome.padEnd(22)} R$ ${Math.round(c.receitaHab).toLocaleString("pt-BR")}/hab`);
}
if (datas.length > 1) console.warn(`Atenção: as cidades têm datas diferentes de atualização (${datas.join(", ")}).`);
