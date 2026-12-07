// Roteiro de cada episódio: o que aparece na legenda (texto) e o que a voz lê (fala).
// "minimo" é quanto a cena dura (em quadros, 30 por segundo) se ainda não houver narração.
// Com narração, a cena dura o tempo da fala — exceto se tiver "segurar", que é o mínimo
// pra animação terminar (o ranking, por exemplo, precisa de tempo pra ser lido).
// Na fala, números vão por extenso e "ABC" soletrado, pra a voz pronunciar certo.
import { reais, inteiro, porcento, mes, vezes, slug, porExtenso, reaisFalado, inteiroFalado, porcentoFalado, ordinalFalado, ABC_FALADO, fracaoDaFala } from "./formatos.js";
const maiuscula = (t) => t[0].toUpperCase() + t.slice(1);
// marca em que ponto da fala o número aparece ("destaque", de 0 a 1)
const comDestaque = (cena, trechoFalado) => ({ ...cena, destaque: fracaoDaFala(cena.fala, trechoFalado) });

export function roteiroEp1(dados) {
  const ordenadas = [...dados.cidades].sort((a, b) => a.posicao - b.posicao);
  const topo = ordenadas[0];
  const fim = ordenadas[ordenadas.length - 1];
  const m = mes(dados.atualizadoEm);
  const razao = topo.receitaHab / fim.receitaHab;
  return [
    { id: "abertura", minimo: 120, texto: "Sete cidades vizinhas." },
    { id: "desigual", minimo: 120, texto: "Mas o dinheiro não é igual pra todas." },
    comDestaque({
      id: "topo", minimo: 190,
      texto: `De janeiro a ${m}, ${topo.nome} arrecadou ${reais(topo.receitaHab)} por morador.`,
      fala: `De janeiro a ${m}, ${topo.nome} arrecadou ${reaisFalado(topo.receitaHab)} por morador.`,
    }, reaisFalado(topo.receitaHab)),
    comDestaque({
      id: "fim", minimo: 150,
      texto: `Em ${fim.nome}, foram ${reais(fim.receitaHab)}.`,
      fala: `Em ${fim.nome}, foram ${reaisFalado(fim.receitaHab)}.`,
    }, reaisFalado(fim.receitaHab)),
    { id: "razao", minimo: 110, segurar: 50, texto: `${maiuscula(vezes(razao))} menos.`, fala: `${maiuscula(vezes(razao, porExtenso))} menos.` },
    { id: "ranking", minimo: 240, segurar: 165, texto: "E a sua cidade? Olha o ranking." },
    { id: "encerramento", minimo: 150, segurar: 75, texto: "Comenta qual cidade você quer no próximo.", semLegenda: true },
  ];
}

export function roteiroCidade(dados, nome) {
  const c = dados.cidades.find((x) => x.nome === nome);
  const acima = c.receitaHab >= dados.receitaHabMedia;
  const m = mes(dados.atualizadoEm);
  return [
    { id: "abertura", minimo: 120, segurar: 55, texto: `${c.nome}, no Grande ABC.`, fala: `${c.nome}, no Grande ${ABC_FALADO}.` },
    comDestaque({
      id: "populacao", minimo: 150,
      texto: `São ${inteiro(c.pop)} moradores, ${porcento(c.pop / dados.popTotal)} da região.`,
      fala: `São ${inteiroFalado(c.pop)} moradores, ${porcentoFalado(c.pop / dados.popTotal)} da região.`,
    }, inteiroFalado(c.pop)),
    comDestaque({
      id: "receita", minimo: 180,
      texto: `De janeiro a ${m}, a prefeitura arrecadou ${reais(c.receitaHab)} por morador.`,
      fala: `De janeiro a ${m}, a prefeitura arrecadou ${reaisFalado(c.receitaHab)} por morador.`,
    }, reaisFalado(c.receitaHab)),
    {
      id: "media", minimo: 150, segurar: 75,
      texto: `${c.posicao}º lugar entre as sete. ${acima ? "Acima" : "Abaixo"} da média do ABC.`,
      fala: `${maiuscula(ordinalFalado(c.posicao))} lugar entre as sete. ${acima ? "Acima" : "Abaixo"} da média do ${ABC_FALADO}.`,
    },
    { id: "encerramento", minimo: 150, segurar: 75, texto: "Siga o Índice ABC pra ver as outras cidades.", fala: `Siga o Índice ${ABC_FALADO} pra ver as outras cidades.`, semLegenda: true },
  ];
}

// Onde ficam os áudios de cada episódio (dentro de public/)
export const pastaEp1 = () => "narracao/ep1";
export const pastaCidade = (nome) => `narracao/cidade-${slug(nome)}`;
export const nomeArquivoCena = (indice, cena) => `${String(indice + 1).padStart(2, "0")}-${cena.id}`;

// Formatos aceitos, na ordem de preferência: gravação própria (m4a do celular, mp3) antes da voz provisória (wav)
export const EXTENSOES_AUDIO = ["m4a", "mp3", "wav"];

// Episódio 2 — desigualdade (Mapa da Desigualdade 2026). "md" é dados/desigualdade.json.
const decimal = (v) => v.toFixed(1).replace(".", ",");
export function roteiroEp2(md) {
  const c = md.cidades;
  const anos = Object.entries(c).sort((a, b) => b[1].idadeMorrer - a[1].idadeMorrer);
  const [nomeTopo, topo] = anos[0];
  const [nomeFim, fim] = anos[anos.length - 1];
  const diferenca = Math.round(topo.idadeMorrer - fim.idadeMorrer);
  const [nomeFavela, favela] = Object.entries(c).sort((a, b) => b[1].favelas - a[1].favelas)[0];
  const piorGeral = Math.max(...Object.values(c).map((x) => x.rankingGeral));
  return [
    { id: "abertura", minimo: 120, segurar: 60, texto: `${diferenca} anos separam duas cidades vizinhas do ABC.`, fala: `${maiuscula(porExtenso(diferenca))} anos separam duas cidades vizinhas do Grande ${ABC_FALADO}.` },
    comDestaque({
      id: "topo", minimo: 170,
      texto: `Em ${nomeTopo}, a idade média ao morrer é de ${Math.floor(topo.idadeMorrer)} anos.`,
      fala: `Em ${nomeTopo}, a idade média ao morrer é de ${porExtenso(Math.floor(topo.idadeMorrer))} anos.`,
    }, porExtenso(Math.floor(topo.idadeMorrer))),
    comDestaque({
      id: "fim", minimo: 130,
      texto: `Em ${nomeFim}, não chega a ${Math.ceil(fim.idadeMorrer)}.`,
      fala: `Em ${nomeFim}, não chega a ${porExtenso(Math.ceil(fim.idadeMorrer))}.`,
    }, porExtenso(Math.ceil(fim.idadeMorrer))),
    { id: "ranking", minimo: 220, segurar: 165, texto: "Só São Caetano e Santo André passam dos 70.", fala: "Só São Caetano e Santo André passam dos setenta." },
    comDestaque({
      id: "favela", minimo: 200, segurar: 120,
      texto: `${nomeFavela} tem a maior proporção de moradores em favelas da Grande São Paulo: ${decimal(favela.favelas)}%.`,
      fala: `${nomeFavela} tem a maior proporção de moradores em favelas da Grande São Paulo: ${porcentoFalado(favela.favelas / 100)}.`,
    }, porcentoFalado(favela.favelas / 100)),
    {
      id: "geral", minimo: 220, segurar: 170,
      texto: `No ranking geral das ${md.municipios} cidades, o ABC vai do 1º ao ${piorGeral}º lugar.`,
      fala: `No ranking geral das ${porExtenso(md.municipios)} cidades, o ${ABC_FALADO} vai do primeiro ao vigésimo quarto lugar.`,
    },
    { id: "encerramento", minimo: 150, segurar: 75, texto: "Siga o Índice ABC e comenta o que você quer comparar no próximo.", fala: `Siga o Índice ${ABC_FALADO} e comenta o que você quer comparar no próximo.`, semLegenda: true },
  ];
}
export const pastaEp2 = () => "narracao/ep2";

// Episódio 3 — desemprego (Censo 2022, via Mapa da Desigualdade 2026)
// arredonda como o painel oficial (metade vai pro par: 16,25 → 16,2)
export const umDecimal = (v) => {
  const centesimos = Math.round(v * 100);
  let decimos = Math.floor(centesimos / 10);
  const resto = centesimos % 10;
  if (resto > 5 || (resto === 5 && decimos % 2 === 1)) decimos++;
  return (decimos / 10).toFixed(1).replace(".", ",");
};
const pctFalado = (v) => porcentoFalado(Number(umDecimal(v).replace(",", ".")) / 100);
export function roteiroEp3(md) {
  const c = md.cidades;
  const rp = c["Ribeirão Pires"];
  const scs = c["São Caetano do Sul"];
  return [
    { id: "abertura", minimo: 140, segurar: 60, texto: "Quase 1 em cada 6 jovens de Ribeirão Pires que procuram emprego não encontra.", fala: "Quase um em cada seis jovens de Ribeirão Pires que procuram emprego não encontra." },
    comDestaque({
      id: "jovens", minimo: 190,
      texto: `É o maior desemprego de jovens da Grande São Paulo: ${umDecimal(rp.desempregoJovens)}%, segundo o Censo de 2022.`,
      fala: `É o maior desemprego de jovens da Grande São Paulo: ${pctFalado(rp.desempregoJovens)}, segundo o Censo de dois mil e vinte e dois.`,
    }, pctFalado(rp.desempregoJovens)),
    comDestaque({
      id: "topo", minimo: 170,
      texto: `Em São Caetano, o desemprego geral é de ${umDecimal(scs.desemprego)}%, o menor das ${md.municipios} cidades.`,
      fala: `Em São Caetano, o desemprego geral é de ${pctFalado(scs.desemprego)}, o menor das ${porExtenso(md.municipios)} cidades.`,
    }, pctFalado(scs.desemprego)),
    { id: "ranking", minimo: 220, segurar: 165, texto: "Ribeirão Pires e Rio Grande da Serra têm mais que o dobro.", fala: "Ribeirão Pires e Rio Grande da Serra têm mais que o dobro." },
    {
      id: "contraste", minimo: 200, segurar: 120,
      texto: `Ribeirão Pires é a ${rp.rankingGeral}ª no ranking da desigualdade, mas a ${rp.desempregoPos}ª no desemprego.`,
      fala: "Ribeirão Pires é a terceira melhor no ranking da desigualdade, mas a trigésima oitava no desemprego.",
    },
    { id: "encerramento", minimo: 150, segurar: 75, texto: "Siga o Índice ABC e comenta qual tema você quer no próximo.", fala: `Siga o Índice ${ABC_FALADO} e comenta qual tema você quer no próximo.`, semLegenda: true },
  ];
}
export const pastaEp3 = () => "narracao/ep3";

// Episódio 4 — segurança (DataSUS/SIM 2023, via Mapa da Desigualdade 2026)
const taxaFalada = (v) => {
  const [inteira, dec] = umDecimal(v).split(",");
  return `${porExtenso(Number(inteira))}${dec !== "0" ? ` vírgula ${porExtenso(Number(dec))}` : ""}`;
};
export function roteiroEp4(md) {
  const c = md.cidades;
  const scs = c["São Caetano do Sul"];
  const dia = c["Diadema"];
  const sa = c["Santo André"];
  const razao = Math.floor(dia.homicidios / scs.homicidios);
  const capital = md.seguranca.homicidios.capital;
  return [
    { id: "abertura", minimo: 140, segurar: 70, texto: `Em Diadema, a taxa de homicídios é mais de ${razao} vezes a de São Caetano.`, fala: `Em Diadema, a taxa de homicídios é mais de ${porExtenso(razao)} vezes a de São Caetano.` },
    comDestaque({
      id: "topo", minimo: 190,
      texto: `São Caetano teve ${umDecimal(scs.homicidios)} homicídio por 100 mil habitantes em 2023, uma das 3 menores taxas da Grande São Paulo.`,
      fala: `São Caetano teve ${taxaFalada(scs.homicidios)} homicídio por cem mil habitantes em dois mil e vinte e três, uma das três menores taxas da Grande São Paulo.`,
    }, taxaFalada(scs.homicidios)),
    comDestaque({
      id: "fim", minimo: 170,
      texto: `Diadema teve ${umDecimal(dia.homicidios)}, a maior do ABC e acima da média da região.`,
      fala: `Diadema teve ${taxaFalada(dia.homicidios)}, a maior do ${ABC_FALADO} e acima da média da região.`,
    }, taxaFalada(dia.homicidios)),
    { id: "ranking", minimo: 220, segurar: 170, texto: `Só São Caetano tem taxa menor que a da capital, de ${umDecimal(capital)}.`, fala: `Só São Caetano tem taxa menor que a da capital, de ${taxaFalada(capital)}.` },
    {
      id: "mulheres", minimo: 200, segurar: 140,
      texto: `Em 2023, não houve registro de mulher assassinada em São Caetano, Ribeirão Pires e Rio Grande da Serra. Santo André teve a maior taxa do ABC.`,
      fala: `Em dois mil e vinte e três, não houve registro de mulher assassinada em São Caetano, Ribeirão Pires e Rio Grande da Serra. Santo André teve a maior taxa do ${ABC_FALADO}.`,
    },
    { id: "encerramento", minimo: 150, segurar: 75, texto: "Siga o Índice ABC e comenta qual tema você quer no próximo.", fala: `Siga o Índice ${ABC_FALADO} e comenta qual tema você quer no próximo.`, semLegenda: true },
  ];
}
export const pastaEp4 = () => "narracao/ep4";

// Episódio 5 — educação (Censo 2022 e Censo Escolar 2024, via Mapa da Desigualdade 2026)
export function roteiroEp5(md) {
  const c = md.cidades;
  const scs = c["São Caetano do Sul"];
  const sa = c["Santo André"];
  const ed = md.educacao;
  return [
    { id: "abertura", minimo: 150, segurar: 110, texto: "São Caetano é a 1ª da Grande São Paulo em alfabetização. E a última em internet nas escolas públicas.", fala: "São Caetano é a primeira da Grande São Paulo em alfabetização. E a última em internet nas escolas públicas." },
    comDestaque({
      id: "topo", minimo: 190,
      texto: `Lá, só ${umDecimal(scs.analfabetismo)}% dos moradores de 15 anos ou mais não sabem ler e escrever. É o menor índice das ${md.municipios} cidades.`,
      fala: `Lá, só ${pctFalado(scs.analfabetismo)} dos moradores de quinze anos ou mais não sabem ler e escrever. É o menor índice das ${porExtenso(md.municipios)} cidades.`,
    }, pctFalado(scs.analfabetismo)),
    { id: "ranking", minimo: 230, segurar: 170, texto: `O pódio é todo do ABC: São Caetano, Santo André e São Bernardo. Só Rio Grande da Serra fica acima da média da região, de ${umDecimal(ed.analfabetismo.media)}%.`, fala: `O pódio é todo do ${ABC_FALADO}: São Caetano, Santo André e São Bernardo. Só Rio Grande da Serra fica acima da média da região, de ${pctFalado(ed.analfabetismo.media)}.` },
    comDestaque({
      id: "internet", minimo: 200, segurar: 120,
      texto: `Mas só ${umDecimal(scs.internetEscolas)}% das escolas públicas de São Caetano têm internet. É o último lugar da Grande São Paulo.`,
      fala: `Mas só ${pctFalado(scs.internetEscolas)} das escolas públicas de São Caetano têm internet. É o último lugar da Grande São Paulo.`,
    }, pctFalado(scs.internetEscolas)),
    { id: "rankingInternet", minimo: 220, segurar: 170, texto: `No ABC, Santo André lidera, com ${umDecimal(sa.internetEscolas)}%. A média da região é de ${umDecimal(ed.internetEscolas.media)}%.`, fala: `No ${ABC_FALADO}, Santo André lidera, com ${pctFalado(sa.internetEscolas)}. A média da região é de ${pctFalado(ed.internetEscolas.media)}.` },
    { id: "encerramento", minimo: 150, segurar: 75, texto: "Siga o Índice ABC e comenta qual tema você quer no próximo.", fala: `Siga o Índice ${ABC_FALADO} e comenta qual tema você quer no próximo.`, semLegenda: true },
  ];
}
export const pastaEp5 = () => "narracao/ep5";

// Episódio 6 — saúde das crianças (DataSUS 2023 e SISVAN 2024, via Mapa da Desigualdade 2026)
export function roteiroEp6(md) {
  const c = md.cidades;
  const scs = c["São Caetano do Sul"];
  const maua = c["Mauá"];
  const s = md.saude;
  const razao = Math.floor(maua.mortInfantil / scs.mortInfantil);
  return [
    { id: "abertura", minimo: 140, segurar: 70, texto: `Em Mauá, a mortalidade de bebês é ${razao} vezes a de São Caetano.`, fala: `Em Mauá, a mortalidade de bebês é ${porExtenso(razao)} vezes a de São Caetano.` },
    comDestaque({
      id: "topo", minimo: 200,
      texto: `Em São Caetano, foram ${umDecimal(scs.mortInfantil)} mortes de bebês com menos de 1 ano a cada mil nascidos vivos, em 2023.`,
      fala: `Em São Caetano, foram ${taxaFalada(scs.mortInfantil)} mortes de bebês com menos de um ano a cada mil nascidos vivos, em dois mil e vinte e três.`,
    }, taxaFalada(scs.mortInfantil)),
    comDestaque({
      id: "fim", minimo: 170,
      texto: `Em Mauá, ${umDecimal(maua.mortInfantil)}. A maior taxa do ABC.`,
      fala: `Em Mauá, ${taxaFalada(maua.mortInfantil)}. A maior taxa do ${ABC_FALADO}.`,
    }, taxaFalada(maua.mortInfantil)),
    { id: "ranking", minimo: 220, segurar: 170, texto: `Mauá e Diadema ficam acima da média da Grande São Paulo, de ${umDecimal(s.mortInfantil.media)}.`, fala: `Mauá e Diadema ficam acima da média da Grande São Paulo, de ${taxaFalada(s.mortInfantil.media)}.` },
    {
      id: "obesidade", minimo: 220, segurar: 150,
      texto: `Mauá também lidera a obesidade infantil no ABC: ${umDecimal(maua.obesidadeInfantil)}% das crianças de até 5 anos, o dobro da média da região.`,
      fala: `Mauá também lidera a obesidade infantil no ${ABC_FALADO}: ${pctFalado(maua.obesidadeInfantil)} das crianças de até cinco anos, o dobro da média da região.`,
    },
    { id: "encerramento", minimo: 150, segurar: 75, texto: "Siga o Índice ABC e comenta qual tema você quer no próximo.", fala: `Siga o Índice ${ABC_FALADO} e comenta qual tema você quer no próximo.`, semLegenda: true },
  ];
}
export const pastaEp6 = () => "narracao/ep6";

// Episódio 7 — gravidez na adolescência (DataSUS/SINASC 2023, via Mapa da Desigualdade 2026)
export function roteiroEp7(md) {
  const c = md.cidades;
  const scs = c["São Caetano do Sul"];
  const rgs = c["Rio Grande da Serra"];
  const g = md.saude.gravidezAdol;
  return [
    { id: "abertura", minimo: 150, segurar: 100, texto: `As 3 cidades com menos mães adolescentes da Grande São Paulo estão no ABC.`, fala: `As três cidades com menos mães adolescentes da Grande São Paulo estão no ${ABC_FALADO}.` },
    comDestaque({
      id: "topo", minimo: 200,
      texto: `Em São Caetano, só ${umDecimal(scs.gravidezAdol)}% dos bebês nascidos em 2023 tinham mãe com 19 anos ou menos. O menor índice das ${md.municipios} cidades.`,
      fala: `Em São Caetano, só ${pctFalado(scs.gravidezAdol)} dos bebês nascidos em dois mil e vinte e três tinham mãe com dezenove anos ou menos. O menor índice das ${porExtenso(md.municipios)} cidades.`,
    }, pctFalado(scs.gravidezAdol)),
    { id: "ranking", minimo: 220, segurar: 170, texto: `Santo André e São Bernardo completam o pódio. Todo o ABC fica abaixo da média da região, de ${umDecimal(g.media)}%… menos uma cidade.`, fala: `Santo André e São Bernardo completam o pódio. Todo o ${ABC_FALADO} fica abaixo da média da região, de ${pctFalado(g.media)}... menos uma cidade.` },
    comDestaque({
      id: "fim", minimo: 190,
      texto: `Em Rio Grande da Serra, ${umDecimal(rgs.gravidezAdol)}% dos bebês são de mães adolescentes. Mais de 1 em cada 10.`,
      fala: `Em Rio Grande da Serra, ${pctFalado(rgs.gravidezAdol)} dos bebês são de mães adolescentes. Mais de um em cada dez.`,
    }, pctFalado(rgs.gravidezAdol)),
    { id: "encerramento", minimo: 150, segurar: 75, texto: "Siga o Índice ABC e comenta qual tema você quer no próximo.", fala: `Siga o Índice ${ABC_FALADO} e comenta qual tema você quer no próximo.`, semLegenda: true },
  ];
}
export const pastaEp7 = () => "narracao/ep7";

// Episódio 8 — PIB por habitante (IBGE, PIB dos Municípios 2023, via Mapa da Desigualdade 2026)
const milReais = (v) => `R$ ${Math.round(v / 1000)} mil`;
const milReaisFalado = (v) => `${porExtenso(Math.round(v / 1000))} mil reais`;
export function roteiroEp8(md) {
  const c = md.cidades;
  const scs = c["São Caetano do Sul"];
  const rgs = c["Rio Grande da Serra"];
  const e = md.economia.pibHab;
  const razao = Math.floor(scs.pibHab / rgs.pibHab);
  return [
    { id: "abertura", minimo: 140, segurar: 70, texto: `Por morador, São Caetano produz mais de ${razao} vezes a riqueza de Rio Grande da Serra.`, fala: `Por morador, São Caetano produz mais de ${porExtenso(razao)} vezes a riqueza de Rio Grande da Serra.` },
    comDestaque({
      id: "topo", minimo: 190,
      texto: `O PIB por habitante de São Caetano foi de ${milReais(scs.pibHab)} em 2023, o ${scs.pibHabPos}º maior da Grande São Paulo.`,
      fala: `O PIB por habitante de São Caetano foi de ${milReaisFalado(scs.pibHab)} em dois mil e vinte e três, o ${ordinalFalado(scs.pibHabPos)} maior da Grande São Paulo.`,
    }, milReaisFalado(scs.pibHab)),
    comDestaque({
      id: "fim", minimo: 160,
      texto: `Em Rio Grande da Serra, ${milReais(rgs.pibHab)}. O menor do ABC.`,
      fala: `Em Rio Grande da Serra, ${milReaisFalado(rgs.pibHab)}. O menor do ${ABC_FALADO}.`,
    }, milReaisFalado(rgs.pibHab)),
    { id: "ranking", minimo: 220, segurar: 170, texto: `Só São Caetano e São Bernardo passam da média da região, de ${milReais(e.media)}.`, fala: `Só São Caetano e São Bernardo passam da média da região, de ${milReaisFalado(e.media)}.` },
    { id: "explica", minimo: 220, segurar: 150, texto: "Atenção: PIB por habitante é tudo o que a cidade produz, dividido pela população. Não é o salário de quem mora lá.", fala: "Atenção: PIB por habitante é tudo o que a cidade produz, dividido pela população. Não é o salário de quem mora lá." },
    { id: "encerramento", minimo: 150, segurar: 75, texto: "Siga o Índice ABC e comenta qual tema você quer no próximo.", fala: `Siga o Índice ${ABC_FALADO} e comenta qual tema você quer no próximo.`, semLegenda: true },
  ];
}
export const pastaEp8 = () => "narracao/ep8";

// Episódio 9 — saneamento (SINISA/Ministério das Cidades, via Mapa da Desigualdade 2026)
export function roteiroEp9(md) {
  const c = md.cidades;
  const sa = c["Santo André"];
  const rgs = c["Rio Grande da Serra"];
  const rp = c["Ribeirão Pires"];
  const s = md.saneamento;
  return [
    { id: "abertura", minimo: 150, segurar: 80, texto: "Em Rio Grande da Serra, mais de 1 em cada 4 moradores não tem coleta de esgoto.", fala: "Em Rio Grande da Serra, mais de um em cada quatro moradores não tem coleta de esgoto." },
    comDestaque({
      id: "topo", minimo: 190,
      texto: `Santo André é uma das ${s.esgoto.cidadesCom100} cidades da Grande São Paulo com 100% da população atendida por esgoto.`,
      fala: `Santo André é uma das ${porExtenso(s.esgoto.cidadesCom100)} cidades da Grande São Paulo com cem por cento da população atendida por esgoto.`,
    }, "cem por cento"),
    comDestaque({
      id: "fim", minimo: 170,
      texto: `Rio Grande da Serra tem ${umDecimal(rgs.esgoto)}%, a menor cobertura do ABC, em 2023.`,
      fala: `Rio Grande da Serra tem ${pctFalado(rgs.esgoto)}, a menor cobertura do ${ABC_FALADO}, em dois mil e vinte e três.`,
    }, pctFalado(rgs.esgoto)),
    { id: "ranking", minimo: 220, segurar: 170, texto: `No ranking do esgoto, Rio Grande da Serra é a única do ABC abaixo da média da região, de ${umDecimal(s.esgoto.media)}%.`, fala: `No ranking do esgoto, Rio Grande da Serra é a única do ${ABC_FALADO} abaixo da média da região, de ${pctFalado(s.esgoto.media)}.` },
    {
      id: "agua", minimo: 220, segurar: 150,
      texto: `Na água encanada, quem fica para trás é Ribeirão Pires: ${umDecimal(rp.agua)}% dos moradores atendidos, abaixo da média da região.`,
      fala: `Na água encanada, quem fica para trás é Ribeirão Pires: ${pctFalado(rp.agua)} dos moradores atendidos, abaixo da média da região.`,
    },
    { id: "encerramento", minimo: 150, segurar: 75, texto: "Siga o Índice ABC e comenta qual tema você quer no próximo.", fala: `Siga o Índice ${ABC_FALADO} e comenta qual tema você quer no próximo.`, semLegenda: true },
  ];
}
export const pastaEp9 = () => "narracao/ep9";

