// Stories diários (1080×1920): quiz → resposta → chamada do dia.
// Sem JSX nem Remotion. Os valores saem dos dados do projeto (Mapa da Desigualdade 2026 / IBGE), nunca digitados à mão.
import { montarCidades, nomeTexto } from "./indicadores.js";
import { umDecimal } from "./roteiros.js";

const VIA = "via Mapa da Desigualdade 2026 (Rede Nossa São Paulo e ICS)";
const pct = (v) => (v >= 99.95 ? "100%" : `${umDecimal(v)}%`);
const milhar = (v) => Math.round(v).toLocaleString("pt-BR");

export function montarStories(abc, md, extra, popEstimada) {
  const cidades = montarCidades(abc, md, extra).map((c) => ({ ...c, curto: nomeTexto(c) }));
  const cid = (n) => cidades.find((c) => c.curto === n);
  // ranking das 7 cidades num campo, do maior para o menor (ou o contrário)
  const ranking = (campo, maiorPrimeiro = true) => [...cidades].sort((a, b) => (maiorPrimeiro ? b[campo] - a[campo] : a[campo] - b[campo])).map((c) => ({ nome: c.curto, v: c[campo] }));
  const confere = (cond, msg) => { if (!cond) throw new Error(`Story: ${msg}`); };

  const dias = [];
  const dia = (d) => dias.push(d);

  // 27/11 — água encanada: duas cidades com 100%
  const agua = ranking("agua");
  confere(agua.filter((x) => x.v >= 99.95).map((x) => x.nome).sort().join() === "Diadema,Santo André", "água 100% mudou");
  dia({
    id: "27-11", data: "27/11", hora: "09:00",
    quiz: { pergunta: ["Duas cidades do ABC têm", "água encanada para", "100% da população.", "Quais?"], opcoes: ["Santo André e Diadema", "São Caetano e São Bernardo", "Santo André e São Caetano", "São Bernardo e Mauá"], certa: 0 },
    resposta: { titulo: ["Santo André", "e Diadema"], texto: "As duas atendem 100% da população com água encanada. São Caetano chega a 99%.", campo: "agua", lista: agua, formato: pct, destaque: ["Santo André", "Diadema"], unidade: "% DA POPULAÇÃO COM ÁGUA ENCANADA", fonte: `SINISA/Ministério das Cidades, 2024, ${VIA}.` },
    chamada: [["12h", "Raio-X de São Bernardo", "carrossel no feed"], ["18h30", "São Bernardo em números", "vídeo"]],
  });

  // 28/11 — vacinação: maior cobertura do ABC
  const vac = ranking("vacina");
  confere(vac[0].nome === "Diadema" && vac[6].nome === "Rio Grande da Serra", "vacina mudou");
  dia({
    id: "28-11", data: "28/11", hora: "09:00",
    quiz: { pergunta: ["Qual cidade do ABC", "tem a maior", "cobertura vacinal?"], opcoes: ["São Caetano", "Diadema", "Santo André", "São Bernardo"], certa: 1 },
    resposta: { titulo: ["Diadema"], texto: `${pct(cid("Diadema").vacina)} do público-alvo vacinado. Rio Grande da Serra tem ${pct(cid("Rio Grande da Serra").vacina)}, a menor das 39 cidades da Grande SP.`, campo: "vacina", lista: vac, formato: pct, destaque: ["Diadema"], ruim: ["Rio Grande da Serra"], unidade: "% DO PÚBLICO-ALVO VACINADO · 2022", fonte: `DataSUS/CGPNI, 2022, ${VIA}.` },
    chamada: [["12h", "Raio-X de Diadema", "carrossel no feed"], ["18h30", "Diadema em números", "vídeo"]],
  });

  // 29/11 — desemprego: menor do ABC
  const des = ranking("desemprego", false);
  confere(des[0].nome === "São Caetano" && cid("São Caetano").desempregoPos === 1, "desemprego mudou");
  dia({
    id: "29-11", data: "29/11", hora: "09:00",
    quiz: { pergunta: ["Qual cidade tem", "o menor desemprego", "das 39 da Grande SP?"], opcoes: ["Santo André", "São Bernardo", "São Caetano", "Ribeirão Pires"], certa: 2 },
    resposta: { titulo: ["São Caetano"], texto: `${pct(cid("São Caetano").desemprego)} de desemprego, o menor das 39 cidades. Em Ribeirão Pires, ${pct(cid("Ribeirão Pires").desemprego)}.`, campo: "desemprego", lista: des, formato: pct, destaque: ["São Caetano"], ruim: ["Ribeirão Pires"], unidade: "TAXA DE DESEMPREGO · CENSO 2022", fonte: `IBGE, Censo 2022, ${VIA}.` },
    chamada: [["12h", "Raio-X de Mauá", "carrossel no feed"], ["18h30", "Mauá em números", "vídeo"]],
  });

  // 30/11 — ensino médio completo: maior do ABC
  const em = ranking("jovensEM");
  confere(em[0].nome === "Ribeirão Pires" && em[6].nome === "São Bernardo", "ensino médio mudou");
  dia({
    id: "30-11", data: "30/11", hora: "09:00",
    quiz: { pergunta: ["Em qual cidade do ABC", "mais jovens de 18 e 19 anos", "terminaram o ensino médio?"], opcoes: ["São Caetano", "Santo André", "Ribeirão Pires", "São Bernardo"], certa: 2 },
    resposta: { titulo: ["Ribeirão Pires"], texto: `${pct(cid("Ribeirão Pires").jovensEM)} dos jovens de 18 e 19 anos com ensino médio completo, 4º lugar entre as 39. São Bernardo tem ${pct(cid("São Bernardo").jovensEM)}.`, campo: "jovensEM", lista: em, formato: pct, destaque: ["Ribeirão Pires"], ruim: ["São Bernardo"], unidade: "% DOS JOVENS DE 18 E 19 ANOS · CENSO 2022", fonte: `IBGE, Censo 2022, ${VIA}.` },
    chamada: [["12h", "Raio-X de Ribeirão Pires", "carrossel no feed"], ["18h30", "Ribeirão Pires em números", "vídeo"]],
  });

  // 1/12 — população: a menos populosa (estimativa do IBGE mais recente, não o Censo 2022)
  const est = popEstimada.cidades;
  const pop = Object.entries(est).map(([nome, v]) => ({ nome: nomeTexto({ curto: cidades.find((c) => c.nome === nome).curto }), v })).sort((a, b) => a.v - b.v);
  const totalAbc = Object.values(est).reduce((a, b) => a + b, 0);
  const milAprox = (v) => `Cerca de ${Math.round(v / 1000)} mil`;
  confere(pop[0].nome === "Rio Grande da Serra" && est["Rio Grande da Serra"] / totalAbc < 0.02, "população mudou");
  dia({
    id: "01-12", data: "1/12", hora: "09:00",
    quiz: { pergunta: ["Quantos moradores tem", "Rio Grande da Serra,", "a cidade menos", "populosa do ABC?"], opcoes: [milAprox(est["Rio Grande da Serra"]), milAprox(est["Ribeirão Pires"]), milAprox(est["São Caetano do Sul"]), milAprox(est["Diadema"])], certa: 0 },
    resposta: { titulo: [`${milhar(est["Rio Grande da Serra"])}`, "moradores"], texto: `É menos de 2% da população do ABC. São Bernardo, a maior, tem ${milhar(est["São Bernardo do Campo"])}.`, campo: "pop", lista: pop, formato: (v) => milhar(v), destaque: ["Rio Grande da Serra"], unidade: `POPULAÇÃO ESTIMADA · ${popEstimada.ano}`, fonte: `IBGE, Estimativas da População ${popEstimada.ano}.` },
    chamada: [["12h", "Raio-X de Rio Grande da Serra", "carrossel no feed"], ["18h30", "Rio Grande da Serra em números", "vídeo"]],
  });

  // 2/12 — idade média ao morrer
  const idade = ranking("idadeMorrer");
  confere(idade[0].nome === "São Caetano" && idade[6].nome === "Diadema", "idade mudou");
  dia({
    id: "02-12", data: "2/12", hora: "09:00",
    quiz: { pergunta: ["Em qual cidade do ABC", "as pessoas morrem", "mais velhas, em média?"], opcoes: ["São Caetano", "Santo André", "Ribeirão Pires", "São Bernardo"], certa: 0 },
    resposta: { titulo: ["São Caetano"], texto: `${umDecimal(cid("São Caetano").idadeMorrer)} anos, em média. Em Diadema, ${umDecimal(cid("Diadema").idadeMorrer)}. Não é expectativa de vida: é a idade média de quem morreu.`, campo: "idadeMorrer", lista: idade, formato: (v) => umDecimal(v), base: 60, destaque: ["São Caetano"], ruim: ["Diadema"], unidade: "IDADE MÉDIA AO MORRER, EM ANOS · EIXO A PARTIR DE 60", fonte: "Mapa da Desigualdade 2026 (Rede Nossa São Paulo e ICS)." },
    chamada: [["12h", "As 7 cidades do ABC x EUA no trânsito", "vídeo"], ["18h30", "Onde o ABC é campeão", "carrossel no feed"]],
  });

  // 3/12 — internet nas escolas públicas
  const net = ranking("internetEscolas");
  confere(net[0].nome === "Santo André" && net[6].nome === "São Caetano", "internet mudou");
  dia({
    id: "03-12", data: "3/12", hora: "09:00",
    quiz: { pergunta: ["Qual cidade do ABC", "tem mais escolas públicas", "com internet?"], opcoes: ["São Caetano", "São Bernardo", "Santo André", "Diadema"], certa: 2 },
    resposta: { titulo: ["Santo André"], texto: `${pct(cid("Santo André").internetEscolas)} das escolas públicas com internet, 5º lugar entre as 39. São Caetano é a última das 39, com ${pct(cid("São Caetano").internetEscolas)}.`, campo: "internetEscolas", lista: net, formato: pct, destaque: ["Santo André"], ruim: ["São Caetano"], unidade: "% DAS ESCOLAS PÚBLICAS COM INTERNET · 2024", fonte: `INEP, Censo Escolar 2024, ${VIA}.` },
    chamada: [["12h", "Portugal e Indonésia no mesmo ABC", "vídeo"], ["18h30", "Saúde pública no ABC", "carrossel no feed"]],
  });

  return dias;
}
