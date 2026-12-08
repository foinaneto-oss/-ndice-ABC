// Ranking de proximidade a serviços e emprego (IPSE, do Imds), divulgado pela Forbes em 07/12/2026.
// Mesmo formato das histórias de eleição e da reforma (Historia.jsx).
// Posições: Forbes (top 50). Distâncias: Imds, Plataforma Vizinhança, dados de 2019 (dados/ipse-2019.json).
// Siglas vão soletradas na fala (para a voz) e normais no texto.
import { ABC_FALADO } from "./formatos.js";

const SIGLAS = [["í ême dê ésse", "Imds"], [ABC_FALADO, "ABC"]];
const escrito = (fala) => SIGLAS.reduce((s, [de, para]) => s.replaceAll(de, para), fala);
const cena = (id, fala, tela, legenda, extra = {}) => ({ id, fala, texto: escrito(fala), minimo: 75, segurar: 60, tela, legenda, ...extra });

// distância média (km) das moradias até o serviço mais próximo, 2019 (cópia de dados/ipse-2019.json)
const CIDADES = [
  { nome: "Santo André", escola: 1.4705, saude: 2.1620, assistencia: 3.4539, emprego: 0.9419 },
  { nome: "São Bernardo do Campo", escola: 2.6904, saude: 3.5124, assistencia: 3.6850, emprego: 1.7687 },
  { nome: "São Caetano do Sul", escola: 0.2336, saude: 0.3699, assistencia: 0.6605, emprego: 0.0901 },
  { nome: "Diadema", escola: 0.3096, saude: 0.6400, assistencia: 0.6567, emprego: 0.1129 },
  { nome: "Mauá", escola: 0.5795, saude: 0.9575, assistencia: 1.1843, emprego: 0.2490 },
  { nome: "Ribeirão Pires", escola: 0.8931, saude: 1.6217, assistencia: 1.6698, emprego: 0.4821 },
  { nome: "Rio Grande da Serra", escola: 1.0695, saude: 1.2152, assistencia: 2.9459, emprego: 0.6518 },
];
const linhas = (campo) => [...CIDADES].sort((a, b) => a[campo] - b[campo]).map((c) => ({ nome: c.nome, valor: c[campo] }));
const EMPREGO = linhas("emprego");
const SAUDE = linhas("saude");
const ESCOLA = linhas("escola");

const barras = (titulo, lista, unidade) => ({ tipo: "barras", titulo, linhas: lista, semFoto: true, compacto: true, formato: "km", unidade });
const UNIDADE = "KM ATÉ O MAIS PRÓXIMO, MÉDIA DAS MORADIAS · 2019";

export const HISTORIAS_PROXIMIDADE = {
  "proximidade-servicos": {
    saida: "proximidade-servicos",
    pasta: "narracao/proximidade-servicos",
    assinatura: "Dados do Imds, via Forbes",
    fonte: "Fontes: Forbes Brasil, 07/12/2026 (ranking das 50 cidades); Imds, Plataforma Vizinhança, Índice de Proximidade a Serviços e Emprego (IPSE), dados de 2019.",
    roteiro: [
      cena("abertura", "São Caetano do Sul é a cidade do Brasil com mais serviços e empregos perto de casa.",
        { tipo: "numero", titulo: [["São Caetano"], ["é a número 1", "dourado"]], valor: 1, depois: "º", rotulo: "NO BRASIL EM SERVIÇOS PERTO DE CASA" }, ["Nº 1 do Brasil", "em serviços perto de casa"]),
      cena("como", "O ranking, divulgado pela Forbes, usa um índice do instituto í ême dê ésse, que mede a distância das casas até a escola, a saúde, a assistência social e o emprego.",
        { tipo: "itens", titulo: [["O que o"], ["ranking mede", "dourado"]], itens: ["Escola", "Saúde", "Assistência social", "Emprego"], revelar: 4 }, ["Distância das casas até", "escola, saúde, assistência e emprego"]),
      cena("abc", `E o ${ABC_FALADO} tem mais duas no top cinquenta: Diadema, em quarto lugar, e Mauá, em vigésimo primeiro.`,
        { tipo: "mapa", titulo: [["Três do ABC"], ["no top 50", "dourado"]], destaque: ["São Caetano do Sul", "Diadema", "Mauá"], numeros: { "São Caetano do Sul": "1º", Diadema: "4º", "Mauá": "21º" } }, ["Diadema em 4º", "Mauá em 21º"]),
      cena("emprego", "Em São Caetano, o emprego formal mais perto fica, em média, a noventa metros de casa. Em São Bernardo, a quase dois quilômetros.",
        { ...barras([["Emprego formal"], ["mais perto", "dourado"]], EMPREGO, UNIDADE), revelar: [0, 1, 2, 3, 4, 5, 6] }, ["São Caetano: 90 metros", "São Bernardo: 1,8 km"]),
      cena("saude", "Até a unidade de saúde mais próxima, são menos de quatrocentos metros em São Caetano, e três quilômetros e meio em São Bernardo.",
        { ...barras([["Unidade de saúde"], ["mais perto", "dourado"]], SAUDE, UNIDADE), revelar: [0, 1, 2, 3, 4, 5, 6] }, ["São Caetano: 0,4 km", "São Bernardo: 3,5 km"]),
      cena("escola", "E a escola mais perto fica a duzentos e trinta metros em São Caetano, e a dois quilômetros e setecentos em São Bernardo.",
        { ...barras([["Escola"], ["mais perto", "dourado"]], ESCOLA, UNIDADE), revelar: [0, 1, 2, 3, 4, 5, 6] }, ["São Caetano: 230 metros", "São Bernardo: 2,7 km"]),
      cena("porque", "Parte da explicação: São Bernardo e Santo André têm grandes áreas de manancial e zona rural, com casas mais espalhadas.",
        { tipo: "titulo", titulo: [["Por que"], ["a diferença?", "dourado"]], frase: [["Áreas de manancial"], ["e zona rural"]], nota: "Em São Bernardo e Santo André, as casas ficam mais espalhadas" }, ["Manancial e zona rural", "casas mais espalhadas"]),
      cena("ano", "Os dados são de dois mil e dezenove, os mais recentes do índice.",
        { tipo: "titulo", titulo: [["De quando"], ["são os dados?", "dourado"]], frase: [["Dados de 2019"]], nota: "Os mais recentes do Índice de Proximidade a Serviços e Emprego" }, ["Dados de 2019", "os mais recentes"], { minimo: 60, segurar: 40 }),
      cena("fim", "E na sua cidade, tem tudo perto de casa? Comenta aqui.",
        { tipo: "fim", titulo: [["Na sua cidade,"], ["tem tudo perto", "dourado"], ["de casa?", "dourado"]] }, ["Comenta", "aqui"], { segurar: 110 }),
    ],
  },
};
