// Vídeos avulsos de "contagem" (fora da série de episódios): ranking das 7 cidades do ABC,
// revelado do último ao 1º, com uma linha de comparação (um país, o Brasil...).
// Sem JSX nem Remotion: usado pelo componente Contagem.jsx e pelo gerar-narracao.mjs.
//
// Estrutura das cenas (os ids viram nomes de arquivo de narração, não mudar depois de gerar):
//   abertura → contagem → cenas com "revela" (posições) → pergunta → primeiro → razao → virada → fim
import { montarCidades, nomeTexto } from "./indicadores.js";
import { ABC_FALADO } from "./formatos.js";
import { umDecimal } from "./roteiros.js";

export const VOZ_FEMININA = "MZxV5lN3cv7hi1376O0m"; // Ana Dias (ElevenLabs, português do Brasil)
const DOLAR_2023 = 4.9953; // média da PTAX de venda nos 249 dias úteis de 2023 (Banco Central, SGS 1)

// Receita arrecadada consolidada, janeiro a outubro de 2026 (TCE-SP, planilhas de receita 2026 de cada
// município, somadas; conferidas com o painel do TCE em 01/12/2026) e população estimada do IBGE para 2026
// (SIDRA, tabela 6579).
const RECEITA_2026 = {
  "São Bernardo do Campo": 5908076847.82, "Santo André": 4263528275.59, "São Caetano do Sul": 2292945737.91, Diadema: 1948141684.67,
  "Mauá": 1587741320.94, "Ribeirão Pires": 530401227.94, "Rio Grande da Serra": 153026054.87,
};
const POP_2026 = {
  "São Bernardo do Campo": 842558, "Santo André": 784290, "São Caetano do Sul": 173216, Diadema: 403802,
  "Mauá": 429064, "Ribeirão Pires": 119023, "Rio Grande da Serra": 45331,
};
const soma = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const MEDIA_RECEITA_ABC = soma(RECEITA_2026) / soma(POP_2026) / 1000; // ≈ 5,96 mil

const VIA = "via Mapa da Desigualdade 2026 (Rede Nossa São Paulo e ICS)";
const pct = (v) => `${umDecimal(v)}%`;
const dec = (v) => umDecimal(v);

// cena de narração: id, fala e quanto tempo segurar a cena (em quadros, a 30 fps)
const cena = (id, fala, segurar = 60, extra = {}) => ({ id, fala, texto: fala.replaceAll(ABC_FALADO, "ABC"), minimo: segurar, segurar, ...extra });

export function montarContagens(abc, md, extra) {
  const cidades = montarCidades(abc, md, extra).map((c) => ({ ...c, curto: nomeTexto(c) }));
  // lista do melhor para o pior
  const ranking = (campo, maiorMelhor = false, conv = (v) => v) =>
    cidades.map((c) => ({ nome: c.nome, curto: c.curto, v: conv(c[campo]) })).sort((a, b) => (maiorMelhor ? b.v - a.v : a.v - b.v));
  const nomes = (lista) => lista.map((x) => (x.length < 30 ? cidades.find((c) => c.curto === x || c.nome === x).nome : x));
  const TODAS = cidades.map((c) => c.nome);

  return {
    // ---------------------------------------------------------------- já publicado em 22/11
    seguranca: {
      saida: "contagem-seguranca-eua",
      pasta: "narracao/contagem-seguranca",
      lista: ranking("homicidios"),
      n: 5,
      formato: dec,
      teto: 7.2,
      unidade: "HOMICÍDIOS POR 100 MIL HABITANTES · 2023",
      referencias: [{ rotulo: "EUA", valor: 5.9, pais: "eua", desde: "inicio" }],
      mapa: { bons: nomes(["São Caetano", "Ribeirão Pires", "São Bernardo", "Rio Grande da Serra", "Mauá"]), ruins: nomes(["Santo André", "Diadema"]), bandeiras: ["eua"] },
      viradaDestaque: nomes(["Santo André", "Diadema"]),
      titulos: {
        abertura: [["MENOS HOMICÍDIOS"], ["QUE OS EUA", "vermelho"]],
        contagem: [["A CONTAGEM"]],
        pergunta: [["E A Nº 1?", "vermelho"]],
        primeiro: [["SÃO CAETANO", "dourado"], ["DO SUL", "dourado"]],
        virada: [["MAS 2 CIDADES"], ["PASSAM DOS EUA", "vermelho"]],
        fim: [["VOCÊ SE SENTE"], ["SEGURO NA SUA"], ["CIDADE?", "dourado"]],
      },
      legendas: {
        abertura: [["5 cidades do ABC têm", "menos homicídios"], ["que os", "Estados Unidos"]],
        q5: ["Em 5º lugar,", "Mauá"], q4: ["4º,", "Rio Grande da Serra"], q3: ["3º,", "São Bernardo"], q2: ["2º,", "Ribeirão Pires"],
        pergunta: ["E a", "número 1?"], primeiro: ["1,2", "homicídio por 100 mil"], razao: ["quase 5 vezes", "menos que os EUA"],
        fim: ["Comenta o nome", "da sua cidade"],
      },
      fonte: `Homicídios por 100 mil habitantes, 2023. ABC: DataSUS/SIM, ${VIA}. EUA: Bureau of Justice Statistics.`,
      roteiro: [
        cena("abertura", `Cinco cidades do ${ABC_FALADO} têm menos homicídios que os Estados Unidos.`, 100),
        cena("contagem", "Vamos à contagem.", 40),
        cena("q5", "Em quinto lugar, Mauá.", 60, { revela: [5] }),
        cena("q4", "Em quarto, Rio Grande da Serra.", 60, { revela: [4] }),
        cena("q3", "Em terceiro, São Bernardo.", 60, { revela: [3] }),
        cena("q2", "Em segundo, Ribeirão Pires.", 60, { revela: [2] }),
        cena("pergunta", "E a número um?", 60),
        cena("primeiro", "São Caetano do Sul. Um vírgula dois homicídio por cem mil habitantes.", 75),
        cena("razao", "Quase cinco vezes menos que os Estados Unidos.", 60),
        cena("virada", "Mas Santo André e Diadema passam da taxa americana.", 100),
        cena("fim", "E você, se sente seguro na sua cidade? Comenta aqui.", 130),
      ],
    },

    // ---------------------------------------------------------------- 1. trânsito
    transito: {
      saida: "contagem-transito-eua",
      pasta: "narracao/contagem-transito",
      lista: ranking("transito"),
      n: 7,
      alt: 96,
      formato: dec,
      teto: 18,
      unidade: "MORTES NO TRÂNSITO POR 100 MIL HABITANTES · 2023",
      referencias: [
        { rotulo: "EUA", valor: 12.2, pais: "eua", desde: "inicio" },
        { rotulo: "BRASIL", valor: 16.5, pais: "brasil", desde: "inicio", linha: 1 },
        { rotulo: "EUROPA", valor: 4.6, pais: "ue", desde: "virada", linha: 1 },
      ],
      mapa: { bons: TODAS, ruins: [], bandeiras: ["eua"] },
      viradaDestaque: nomes(["São Caetano"]),
      titulos: {
        abertura: [["MENOS MORTES"], ["NO TRÂNSITO"], ["QUE OS EUA", "vermelho"]],
        contagem: [["A CONTAGEM"]],
        pergunta: [["E A Nº 1?", "vermelho"]],
        primeiro: [["SÃO CAETANO", "dourado"], ["DO SUL", "dourado"]],
        virada: [["QUASE NO NÍVEL"], ["DA EUROPA", "dourado"]],
        fim: [["E NA SUA"], ["CIDADE?", "dourado"]],
      },
      legendas: {
        abertura: [["As 7 cidades do ABC", "matam menos no trânsito"], ["que os", "Estados Unidos"]],
        q765: ["Do 7º ao 5º:", "Rio Grande, S. Bernardo e Mauá"], q4: ["4º,", "Diadema"], q3: ["3º,", "Santo André"], q2: ["2º,", "Ribeirão Pires"],
        pergunta: ["E a", "número 1?"], primeiro: ["4,8", "mortes por 100 mil"], razao: ["EUA 12,2 ·", "Brasil 16,5"],
        fim: ["O trânsito é perigoso", "na sua cidade?"],
      },
      fonte: `Mortes no trânsito por 100 mil habitantes, 2023. ABC: DataSUS/SIM, ${VIA}. EUA: NHTSA. Brasil: Ministério da Saúde. Europa: média da União Europeia, Comissão Europeia.`,
      roteiro: [
        cena("abertura", `As sete cidades do ${ABC_FALADO} têm menos mortes no trânsito que os Estados Unidos.`, 100),
        cena("contagem", "Vamos à contagem.", 40),
        cena("q765", "Em sétimo, Rio Grande da Serra. Depois, São Bernardo e Mauá.", 75, { revela: [7, 6, 5] }),
        cena("q4", "Em quarto, Diadema.", 55, { revela: [4] }),
        cena("q3", "Em terceiro, Santo André.", 55, { revela: [3] }),
        cena("q2", "Em segundo, Ribeirão Pires.", 55, { revela: [2] }),
        cena("pergunta", "E a número um?", 60),
        cena("primeiro", "São Caetano do Sul. Quatro vírgula oito mortes por cem mil habitantes.", 75),
        cena("razao", "Os Estados Unidos têm doze vírgula dois. O Brasil, dezesseis e meio.", 70),
        cena("virada", "E São Caetano chega perto da média da Europa, de quatro vírgula seis.", 100),
        cena("fim", "E na sua cidade, o trânsito é perigoso? Comenta aqui.", 130),
      ],
    },

    // ---------------------------------------------------------------- 2. analfabetismo
    analfabetismo: {
      saida: "contagem-analfabetismo-portugal",
      pasta: "narracao/contagem-analfabetismo",
      lista: ranking("analfabetismo"),
      n: 4,
      formato: pct,
      teto: 7.6,
      unidade: "% DA POPULAÇÃO QUE NÃO SABE LER E ESCREVER",
      referencias: [
        { rotulo: "PORTUGAL", valor: 3.1, pais: "portugal", desde: "inicio" },
        { rotulo: "BRASIL", valor: 7.0, pais: "brasil", desde: "razao", linha: 1 },
      ],
      mapa: { bons: nomes(["São Caetano", "Santo André", "São Bernardo", "Ribeirão Pires"]), ruins: [], bandeiras: ["portugal"] },
      viradaDestaque: nomes(["Diadema", "Mauá", "Rio Grande da Serra"]),
      titulos: {
        abertura: [["MENOS"], ["ANALFABETISMO"], ["QUE PORTUGAL", "vermelho"]],
        contagem: [["A CONTAGEM"]],
        pergunta: [["E A Nº 1?", "vermelho"]],
        primeiro: [["SÃO CAETANO", "dourado"], ["DO SUL", "dourado"]],
        virada: [["DIADEMA E MAUÁ"], ["QUASE LÁ", "vermelho"]],
        fim: [["QUAL DADO TE"], ["SURPREENDEU?", "dourado"]],
      },
      legendas: {
        abertura: [["4 cidades do ABC têm", "menos analfabetismo"], ["que", "Portugal"]],
        q4: ["Em 4º lugar,", "Ribeirão Pires"], q3: ["3º,", "São Bernardo"], q2: ["2º,", "Santo André"],
        pergunta: ["E a", "número 1?"], primeiro: ["só 1,2%", "não sabem ler"], razao: ["6 vezes menos", "que o Brasil"],
        fim: ["Comenta o nome", "da sua cidade"],
      },
      fonte: `Analfabetismo: ABC e Brasil, população de 15 anos ou mais, IBGE, Censo 2022, ${VIA}. Portugal: 10 anos ou mais, INE, Censos 2021.`,
      roteiro: [
        cena("abertura", `Quatro cidades do ${ABC_FALADO} têm menos analfabetismo que Portugal.`, 100),
        cena("contagem", "Vamos à contagem.", 40),
        cena("q4", "Em quarto lugar, Ribeirão Pires.", 60, { revela: [4] }),
        cena("q3", "Em terceiro, São Bernardo.", 60, { revela: [3] }),
        cena("q2", "Em segundo, Santo André.", 60, { revela: [2] }),
        cena("pergunta", "E a número um?", 60),
        cena("primeiro", "São Caetano do Sul. Só um vírgula dois por cento não sabem ler e escrever.", 75),
        cena("razao", "Menos da metade de Portugal. E seis vezes menos que o Brasil.", 75),
        cena("virada", "Diadema e Mauá ficam a um passo de Portugal. Rio Grande da Serra, mais longe.", 100),
        cena("fim", "Qual desses dados te surpreendeu? Comenta aqui.", 130),
      ],
    },

    // ---------------------------------------------------------------- 3. mortalidade infantil
    mortalidade: {
      saida: "contagem-mortalidade-infantil-eua",
      pasta: "narracao/contagem-mortalidade",
      lista: ranking("mortInfantil"),
      n: 5,
      formato: dec,
      teto: 14.8,
      unidade: "MORTES DE BEBÊS POR MIL NASCIDOS VIVOS · 2023",
      referencias: [
        { rotulo: "EUA", valor: 5.6, pais: "eua", desde: "inicio" },
        { rotulo: "MÉDIA DA GRANDE SP", valor: md.saude.mortInfantil.media, desde: "virada", linha: 1 },
      ],
      mapa: { bons: nomes(["São Caetano"]), ruins: [], bandeiras: ["eua"] },
      viradaDestaque: nomes(["Diadema", "Mauá"]),
      titulos: {
        abertura: [["MENOS MORTES"], ["DE BEBÊS"], ["QUE NOS EUA", "vermelho"]],
        contagem: [["O RANKING"]],
        pergunta: [["E A Nº 1?", "vermelho"]],
        primeiro: [["SÃO CAETANO", "dourado"], ["DO SUL", "dourado"]],
        virada: [["MAS EM MAUÁ,"], ["3 VEZES MAIS", "vermelho"]],
        fim: [["E NA SUA"], ["CIDADE?", "dourado"]],
      },
      legendas: {
        abertura: [["Em São Caetano,", "morrem menos bebês"], ["do que nos", "Estados Unidos"]],
        q5: ["Em 5º lugar,", "São Bernardo"], q4: ["4º,", "Rio Grande da Serra"], q3: ["3º,", "Santo André"], q2: ["2º,", "Ribeirão Pires"],
        pergunta: ["E a", "número 1?"], primeiro: ["4,5", "por mil nascidos vivos"], razao: ["Estados Unidos:", "5,6"],
        fim: ["Comenta o nome", "da sua cidade"],
      },
      fonte: `Mortes de bebês com menos de 1 ano por mil nascidos vivos, 2023. ABC: DataSUS (SINASC e SIM), ${VIA}. EUA: CDC/NCHS.`,
      roteiro: [
        cena("abertura", "Em São Caetano do Sul, morrem menos bebês do que nos Estados Unidos.", 100),
        cena("contagem", `Veja o ranking do ${ABC_FALADO}.`, 40),
        cena("q5", "Em quinto lugar, São Bernardo.", 60, { revela: [5] }),
        cena("q4", "Em quarto, Rio Grande da Serra.", 60, { revela: [4] }),
        cena("q3", "Em terceiro, Santo André.", 60, { revela: [3] }),
        cena("q2", "Em segundo, Ribeirão Pires.", 60, { revela: [2] }),
        cena("pergunta", "E a número um?", 60),
        cena("primeiro", "São Caetano do Sul. Quatro vírgula cinco mortes por mil nascidos vivos.", 75),
        cena("razao", "Nos Estados Unidos, são cinco vírgula seis.", 60),
        cena("virada", "Mas Diadema e Mauá passam da média da Grande São Paulo. Em Mauá, a taxa é três vezes a de São Caetano.", 110),
        cena("fim", "E na sua cidade? Comenta aqui.", 120),
      ],
    },

    // ---------------------------------------------------------------- 4. PIB por habitante em dólar
    pib: {
      saida: "contagem-pib-portugal-indonesia",
      pasta: "narracao/contagem-pib",
      lista: ranking("pibHab", true, (v) => v / DOLAR_2023 / 1000),
      n: 5,
      formato: (v) => `${umDecimal(v)} mil`,
      teto: 34,
      unidade: "MIL DÓLARES POR HABITANTE · 2023",
      referencias: [
        { rotulo: "BRASIL", valor: 10.378, pais: "brasil", desde: "inicio", linha: 1, texto: "10,4" },
        { rotulo: "PORTUGAL", valor: 27.635, pais: "portugal", desde: "primeiro", texto: "27,6" },
        { rotulo: "INDONÉSIA", valor: 4.9, pais: "indonesia", desde: "virada", texto: "4,9" },
      ],
      mapa: { bons: [], ruins: [], bandeiras: [], pins: [["São Caetano do Sul", "portugal"], ["Rio Grande da Serra", "indonesia"]] },
      viradaDestaque: nomes(["Rio Grande da Serra", "Ribeirão Pires"]),
      titulos: {
        abertura: [["PORTUGAL E"], ["INDONÉSIA"], ["NO MESMO ABC", "dourado"]],
        contagem: [["PIB POR"], ["HABITANTE"]],
        pergunta: [["E A Nº 1?", "vermelho"]],
        primeiro: [["SÃO CAETANO", "dourado"], ["QUASE PORTUGAL", "dourado"]],
        virada: [["RIO GRANDE DA SERRA"], ["PERTO DA INDONÉSIA", "vermelho"]],
        fim: [["VOCÊ IMAGINAVA"], ["ESSA DIFERENÇA?", "dourado"]],
      },
      legendas: {
        abertura: [["No mesmo ABC,", "riqueza de Portugal"], ["e riqueza da", "Indonésia"]],
        contagem: ["PIB por habitante,", "em dólar"],
        q5: ["Em 5º lugar,", "Santo André"], q4: ["4º,", "Diadema"], q3: ["3º,", "Mauá"], q2: ["2º, São Bernardo,", "perto do Chile"],
        pergunta: ["E a", "número 1?"], primeiro: ["US$ 27 mil,", "quase igual a Portugal"], razao: ["PIB não é", "salário"],
        fim: ["Comenta o nome", "da sua cidade"],
      },
      fonte: `PIB por habitante, 2023. ABC: IBGE, PIB dos Municípios, ${VIA}, convertido pelo dólar médio de 2023 (R$ 5,00, Banco Central). Países: Banco Mundial.`,
      roteiro: [
        cena("abertura", `No mesmo ${ABC_FALADO}, tem cidade com a riqueza de Portugal e cidade com a riqueza da Indonésia.`, 100),
        cena("contagem", "Veja o PIB por habitante, em dólar.", 45),
        cena("q5", "Em quinto, Santo André, abaixo da média do Brasil.", 65, { revela: [5] }),
        cena("q4", "Em quarto, Diadema, perto da média do Brasil.", 65, { revela: [4] }),
        cena("q3", "Em terceiro, Mauá.", 55, { revela: [3] }),
        cena("q2", "Em segundo, São Bernardo, perto do Chile.", 65, { revela: [2] }),
        cena("pergunta", "E a número um?", 60),
        cena("primeiro", "São Caetano do Sul. Vinte e sete mil dólares por habitante, praticamente igual a Portugal.", 80),
        cena("razao", "Mas atenção: PIB por habitante é a riqueza produzida na cidade, não o salário de quem mora lá.", 75),
        cena("virada", "E Rio Grande da Serra? Cinco mil dólares, perto da Indonésia. Cinco vezes menos que São Caetano.", 110),
        cena("fim", "Você imaginava essa diferença? Comenta aqui.", 120),
      ],
    },

    // ---------------------------------------------------------------- 5. esgoto
    esgoto: {
      saida: "contagem-esgoto-brasil",
      pasta: "narracao/contagem-esgoto",
      lista: ranking("esgoto", true),
      n: 5,
      formato: (v) => (v >= 99.95 ? "100%" : pct(v)),
      base: 30,
      teto: 100,
      larg: 640,
      extrasBons: true,
      unidade: "% DA POPULAÇÃO COM COLETA DE ESGOTO · 2023",
      referencias: [{ rotulo: "BRASIL", valor: 59.7, pais: "brasil", desde: "inicio" }],
      mapa: { bons: TODAS, ruins: [], bandeiras: ["brasil"] },
      viradaDestaque: nomes(["Ribeirão Pires", "Rio Grande da Serra"]),
      titulos: {
        abertura: [["MAIS ESGOTO"], ["QUE O BRASIL", "dourado"]],
        contagem: [["A CONTAGEM"]],
        pergunta: [["E A Nº 1?", "vermelho"]],
        primeiro: [["SANTO ANDRÉ", "dourado"], ["100%", "dourado"]],
        virada: [["ATÉ A ÚLTIMA"], ["PASSA O BRASIL", "vermelho"]],
        fim: [["TEM ESGOTO"], ["NA SUA RUA?", "dourado"]],
      },
      legendas: {
        abertura: [["As 7 cidades do ABC têm", "mais coleta de esgoto"], ["que a média do", "Brasil"]],
        q5: ["Em 5º lugar,", "Mauá"], q4: ["4º,", "São Bernardo"], q3: ["3º,", "Diadema"], q2: ["2º,", "São Caetano"],
        pergunta: ["E a", "número 1?"], primeiro: ["100% da população", "com coleta"], razao: ["No Brasil, cerca de", "60 em cada 100"],
        fim: ["Comenta o nome", "da sua cidade"],
      },
      fonte: `População atendida com coleta de esgoto, 2023. ABC: SINISA/Ministério das Cidades, ${VIA}. Brasil: SINISA 2024, ano de referência 2023.`,
      roteiro: [
        cena("abertura", `As sete cidades do ${ABC_FALADO} têm mais coleta de esgoto que a média do Brasil.`, 100),
        cena("contagem", "Vamos à contagem.", 40),
        cena("q5", "Em quinto lugar, Mauá.", 60, { revela: [5] }),
        cena("q4", "Em quarto, São Bernardo.", 60, { revela: [4] }),
        cena("q3", "Em terceiro, Diadema.", 60, { revela: [3] }),
        cena("q2", "Em segundo, São Caetano.", 60, { revela: [2] }),
        cena("pergunta", "E a número um?", 60),
        cena("primeiro", "Santo André. Cem por cento da população tem coleta de esgoto.", 75),
        cena("razao", "No Brasil, são cerca de sessenta em cada cem pessoas.", 70),
        cena("virada", `Ribeirão Pires e Rio Grande da Serra ficam atrás no ${ABC_FALADO}, mas ainda acima do Brasil.`, 100),
        cena("fim", "E na sua rua, tem esgoto? Comenta aqui.", 120),
      ],
    },

    // ---------------------------------------------------------------- 6. tuberculose
    tuberculose: {
      saida: "contagem-tuberculose-brasil",
      pasta: "narracao/contagem-tuberculose",
      lista: ranking("tuberculose"),
      n: 5,
      formato: dec,
      teto: 62,
      unidade: "CASOS NOVOS DE TUBERCULOSE POR 100 MIL HAB. · 2024",
      referencias: [{ rotulo: "BRASIL", valor: 39.7, pais: "brasil", desde: "inicio" }],
      mapa: { bons: nomes(["São Caetano", "Rio Grande da Serra", "Ribeirão Pires", "Santo André", "São Bernardo"]), ruins: nomes(["Mauá", "Diadema"]), bandeiras: ["brasil"] },
      viradaDestaque: nomes(["Mauá", "Diadema"]),
      titulos: {
        abertura: [["TUBERCULOSE"], ["NO ABC", "vermelho"]],
        contagem: [["A CONTAGEM"]],
        pergunta: [["E A Nº 1?", "vermelho"]],
        primeiro: [["SÃO CAETANO", "dourado"], ["DO SUL", "dourado"]],
        virada: [["MAUÁ E DIADEMA"], ["PASSAM DO BRASIL", "vermelho"]],
        fim: [["TEM CURA E"], ["É DE GRAÇA", "dourado"]],
      },
      legendas: {
        abertura: [["São Caetano tem", "quase 3× menos"], ["mas 2 vizinhas", "passam do Brasil"]],
        q5: ["5º, São Bernardo,", "empatado com o Brasil"], q4: ["4º,", "Santo André"], q3: ["3º,", "Ribeirão Pires"], q2: ["2º,", "Rio Grande da Serra"],
        pergunta: ["E a", "número 1?"], primeiro: ["13 casos", "por 100 mil"], razao: ["quase 3 vezes", "menos que o Brasil"],
        fim: ["Tratamento", "gratuito no SUS"],
      },
      fonte: `Casos novos de tuberculose por 100 mil habitantes, 2024. ABC: DataSUS/SINAN, ${VIA}. Brasil: Ministério da Saúde, Boletim Epidemiológico 2025.`,
      roteiro: [
        cena("abertura", "São Caetano tem quase três vezes menos tuberculose que o Brasil. Mas duas vizinhas passam da média do país.", 100),
        cena("contagem", "Vamos à contagem.", 40),
        cena("q5", "Em quinto lugar, São Bernardo, empatado com o Brasil.", 65, { revela: [5] }),
        cena("q4", "Em quarto, Santo André.", 55, { revela: [4] }),
        cena("q3", "Em terceiro, Ribeirão Pires.", 55, { revela: [3] }),
        cena("q2", "Em segundo, Rio Grande da Serra.", 60, { revela: [2] }),
        cena("pergunta", "E a número um?", 60),
        cena("primeiro", "São Caetano do Sul. Treze casos por cem mil habitantes.", 75),
        cena("razao", "Quase três vezes menos que o Brasil.", 60),
        cena("virada", "Mas Mauá e Diadema passam da média do Brasil. Diadema tem mais de quatro vezes a taxa de São Caetano.", 110),
        cena("fim", "Tuberculose tem cura, e o tratamento é gratuito no SUS. Compartilha.", 130),
      ],
    },

    // ---------------------------------------------------------------- 8. receita por morador (TCE-SP, 2026)
    receita: {
      saida: "contagem-receita-morador",
      pasta: "narracao/contagem-receita",
      lista: cidades
        .map((c) => ({ nome: c.nome, curto: c.curto, v: RECEITA_2026[c.nome] / POP_2026[c.nome] / 1000 }))
        .sort((a, b) => b.v - a.v),
      n: 5,
      formato: (v) => `${umDecimal(v)} mil`,
      teto: 15,
      unidade: "MIL REAIS POR MORADOR · RECEITA DE JAN A OUT DE 2026",
      referencias: [{ rotulo: "MÉDIA DO ABC", valor: MEDIA_RECEITA_ABC, desde: "inicio", linha: 1, texto: `${umDecimal(MEDIA_RECEITA_ABC)} mil` }],
      mapa: { bons: nomes(["São Caetano"]), ruins: nomes(["Rio Grande da Serra", "Mauá"]), bandeiras: [] },
      viradaDestaque: nomes(["Rio Grande da Serra", "Mauá"]),
      titulos: {
        abertura: [["4× MAIS"], ["DINHEIRO", "dourado"], ["NO MESMO ABC"]],
        contagem: [["RECEITA POR"], ["MORADOR"]],
        pergunta: [["E A Nº 1?", "vermelho"]],
        primeiro: [["SÃO CAETANO", "dourado"], ["DO SUL", "dourado"]],
        virada: [["RIO GRANDE DA SERRA"], ["4× MENOS", "vermelho"]],
        fim: [["ESSE DINHEIRO"], ["APARECE NA"], ["SUA CIDADE?", "dourado"]],
      },
      legendas: {
        abertura: [["Uma prefeitura recebe", "4 vezes mais"], ["por morador", "que a outra"]],
        contagem: ["Receita da prefeitura", "por morador, em 2026"],
        q5: ["Em 5º lugar,", "Ribeirão Pires"], q4: ["4º,", "Diadema"], q3: ["3º,", "Santo André"], q2: ["2º, São Bernardo,", "R$ 7 mil"],
        pergunta: ["E a", "número 1?"], primeiro: ["R$ 13,2 mil", "por morador"], razao: ["Impostos +", "repasses"],
        fim: ["Comenta o nome", "da sua cidade"],
      },
      fonte: "Receita arrecadada consolidada do município de janeiro a outubro de 2026: TCE-SP, Portal da Transparência Municipal (atualizado em 26/11/2026). População: IBGE, Estimativas da População 2026.",
      roteiro: [
        cena("abertura", `No mesmo ${ABC_FALADO}, uma prefeitura recebe quatro vezes mais dinheiro por morador do que a outra.`, 100),
        cena("contagem", "Veja quanto entrou nos cofres de cada prefeitura, por morador, de janeiro a outubro.", 45),
        cena("q5", "Em quinto, Ribeirão Pires.", 60, { revela: [5] }),
        cena("q4", "Em quarto, Diadema.", 60, { revela: [4] }),
        cena("q3", "Em terceiro, Santo André.", 60, { revela: [3] }),
        cena("q2", "Em segundo, São Bernardo, com sete mil reais por morador.", 65, { revela: [2] }),
        cena("pergunta", "E a número um?", 60),
        cena("primeiro", `São Caetano do Sul. Treze mil e duzentos reais por morador, mais que o dobro da média do ${ABC_FALADO}.`, 80),
        cena("razao", "Nessa conta entram os impostos da cidade e os repasses do estado e da União. Cidade com muita indústria e pouco morador sai na frente.", 75),
        cena("virada", "E Rio Grande da Serra? Três mil e quatrocentos reais por morador. Quase quatro vezes menos que São Caetano.", 110),
        cena("fim", "Esse dinheiro vira escola, saúde e asfalto. Na sua cidade, ele aparece? Comenta aqui.", 120),
      ],
    },

    // ---------------------------------------------------------------- 7. cultura
    cultura: {
      saida: "contagem-cultura",
      pasta: "narracao/contagem-cultura",
      lista: ranking("cultura", true),
      n: 5,
      formato: dec,
      teto: 16,
      unidade: "ESPAÇOS DE CULTURA POR 100 MIL HABITANTES · 2021",
      referencias: [{ rotulo: "MÉDIA DA GRANDE SP", valor: 9.4, desde: "inicio" }],
      mapa: { bons: nomes(["Rio Grande da Serra"]), ruins: [], bandeiras: [] },
      viradaDestaque: nomes(["Diadema", "Mauá"]),
      titulos: {
        abertura: [["QUEM TEM MAIS"], ["CULTURA NO ABC?", "dourado"]],
        contagem: [["A CONTAGEM"]],
        pergunta: [["E A Nº 1?", "vermelho"]],
        primeiro: [["RIO GRANDE", "dourado"], ["DA SERRA", "dourado"]],
        virada: [["EM DIADEMA E MAUÁ"], ["FALTA ESPAÇO", "vermelho"]],
        fim: [["ONDE VOCÊ VÊ"], ["CULTURA NA"], ["SUA CIDADE?", "dourado"]],
      },
      legendas: {
        abertura: [["A menos populosa do ABC", "lidera em cultura"], ["espaços", "por habitante"]],
        q5: ["Em 5º lugar,", "Santo André"], q4: ["4º,", "São Caetano"], q3: ["3º,", "Ribeirão Pires"], q2: ["2º,", "São Bernardo"],
        pergunta: ["E a", "número 1?"], primeiro: ["a única", "acima da média"], razao: ["6 espaços para", "44 mil moradores"],
        fim: ["Comenta o nome", "da sua cidade"],
      },
      fonte: `Centros culturais, casas e espaços de cultura, públicos e privados, por 100 mil habitantes. IBGE/Munic 2021, ${VIA}.`,
      roteiro: [
        cena("abertura", `A menor cidade do ${ABC_FALADO} em população é a que tem mais espaços de cultura por habitante.`, 100),
        cena("contagem", "Vamos à contagem.", 40),
        cena("q5", "Em quinto lugar, Santo André.", 60, { revela: [5] }),
        cena("q4", "Em quarto, São Caetano.", 60, { revela: [4] }),
        cena("q3", "Em terceiro, Ribeirão Pires.", 60, { revela: [3] }),
        cena("q2", "Em segundo, São Bernardo.", 60, { revela: [2] }),
        cena("pergunta", "E a número um?", 60),
        cena("primeiro", `Rio Grande da Serra. É a única do ${ABC_FALADO} acima da média da Grande São Paulo.`, 75),
        cena("razao", "São seis espaços para quarenta e quatro mil moradores.", 70),
        cena("virada", "Já em Diadema e Mauá, são menos de quatro espaços por cem mil habitantes.", 110),
        cena("fim", "Onde você vê cultura na sua cidade? Comenta aqui.", 120),
      ],
    },
  };
}
