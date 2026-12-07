// Série "Reforma tributária no ABC". Mesmo formato das histórias de eleição (Historia.jsx).
// Regra da casa: neutro. Mostra o que a lei diz e os números do TCE, sem dizer se a reforma é boa ou ruim.
// Dados: TCE-SP, receita arrecadada jan–out/2026 (ISS = natureza 1114.51.10; ICMS = cota-parte 1721.50.00,
// já descontado o Fundeb; FPM = 1711.51.xx). Regras: EC 132/2023, ADCT arts. 128, 129 e 131.
// Siglas vão soletradas na fala (para a voz) e normais no texto.
import { ABC_FALADO } from "./formatos.js";

const SIGLAS = [["cê bê ésse", "CBS"], ["í ésse ésse", "ISS"], ["í cê ême ésse", "ICMS"], ["í bê ésse", "IBS"], ["éfe pê ême", "FPM"], [ABC_FALADO, "ABC"]];
const escrito = (fala) => SIGLAS.reduce((s, [de, para]) => s.replaceAll(de, para), fala);

const cena = (id, fala, tela, legenda, extra = {}) => ({ id, fala, texto: escrito(fala), minimo: 75, segurar: 60, tela, legenda, ...extra });

// % da receita arrecadada (jan–out/2026) que vem de ISS + cota-parte do ICMS
const PESO = [
  { nome: "Mauá", valor: 35.732 },
  { nome: "São Caetano do Sul", valor: 32.935 },
  { nome: "São Bernardo do Campo", valor: 31.079 },
  { nome: "Santo André", valor: 26.746 },
  { nome: "Diadema", valor: 26.042 },
  { nome: "Ribeirão Pires", valor: 23.138 },
  { nome: "Rio Grande da Serra", valor: 11.503, nota: "FPM: 32% da receita" },
];

const BARRAS = { tipo: "barras", titulo: [["Peso na receita"], ["da prefeitura", "dourado"]], linhas: PESO, semFoto: true, compacto: true, formato: "pct", unidade: "ISS + ICMS, EM % DA RECEITA DE JAN A OUT/2026" };

// alíquota de ISS e ICMS em relação à de hoje (ADCT art. 128 e 129)
const ANOS = [["2026", 100], ["2027", 100], ["2028", 100], ["2029", 90], ["2030", 80], ["2031", 70], ["2032", 60], ["2033", 0]];
const LINHA = { tipo: "linha", titulo: [["Quando muda?"]], anos: ANOS, rotulo: "ALÍQUOTA DO ISS E DO ICMS EM RELAÇÃO À DE HOJE" };

const IMPOSTOS = [
  { nome: "ISS", sub: "sobre serviços" },
  { nome: "ICMS", sub: "sobre mercadorias, o estado divide com as cidades" },
];

export const HISTORIAS_REFORMA = {
  "reforma-impostos-que-acabam": {
    saida: "reforma-impostos-que-acabam",
    pasta: "narracao/reforma-impostos-que-acabam",
    assinatura: "Dados oficiais do TCE-SP",
    fonte: "Fontes: TCE-SP, Portal da Transparência Municipal, receita arrecadada de janeiro a outubro de 2026 (arquivos de 25 a 27/11/2026); ICMS = parte da prefeitura, já descontado o Fundeb. Emenda Constitucional 132/2023, ADCT arts. 128, 129 e 131.",
    roteiro: [
      cena("abertura", `Quase três de cada dez reais que as prefeituras do ${ABC_FALADO} arrecadam vêm de dois impostos que vão acabar.`,
        { tipo: "moedas", titulo: [["Receita das"], ["prefeituras do ABC", "dourado"]], de: 3, total: 10, rotulo: "29,6% DA RECEITA VEM DE DOIS IMPOSTOS QUE VÃO ACABAR" }, ["Quase R$ 3 de cada R$ 10", "impostos com data para acabar"]),
      cena("quais", "São o í ésse ésse, cobrado sobre serviços, e o í cê ême ésse, sobre mercadorias, que o estado divide com as cidades.",
        { tipo: "caixas", titulo: [["Quais impostos?"]], itens: IMPOSTOS }, ["ISS e ICMS", "serviços e mercadorias"]),
      cena("ibs", "A reforma tributária troca os dois por um imposto novo, o í bê ésse.",
        { tipo: "caixas", titulo: [["Quais impostos?"]], itens: IMPOSTOS, resultado: { nome: "IBS", sub: "imposto novo da reforma tributária" } }, ["No lugar,", "entra o IBS"]),
      cena("topo", "Em Mauá, eles são trinta e seis por cento da receita. Em São Caetano, trinta e três. Em São Bernardo, trinta e um.",
        { ...BARRAS, revelar: [0, 1, 2] }, ["Mauá 36%", "São Caetano 33% · SBC 31%"]),
      cena("meio", "Em Santo André, vinte e sete. Em Diadema, vinte e seis. Em Ribeirão Pires, vinte e três.",
        { ...BARRAS, revelar: [0, 1, 2, 3, 4, 5] }, ["Santo André 27% · Diadema 26%", "Ribeirão Pires 23%"]),
      cena("rgs", "E em Rio Grande da Serra, onze e meio por cento. Lá, um terço da receita vem de um repasse federal, o éfe pê ême.",
        { ...BARRAS, revelar: [0, 1, 2, 3, 4, 5, 6] }, ["Rio Grande da Serra 11,5%", "1/3 da receita vem do FPM"], { segurar: 70 }),
      cena("quando", "A troca é aos poucos: os dois impostos começam a diminuir em dois mil e vinte e nove, e acabam em dois mil e trinta e três.",
        LINHA, ["Começa em 2029", "acaba em 2033"]),
      cena("ate2077", "E, até dois mil e setenta e sete, parte do imposto novo continua dividida pelo que cada cidade arrecadava antes.",
        { ...LINHA, faixa: "Até 2077, parte do IBS é dividida pela arrecadação de antes de cada cidade" }, ["Até 2077,", "a divisão muda devagar"], { segurar: 80 }),
      cena("fim", "Você sabia que a sua cidade dependia tanto desses dois impostos? Comenta aqui.",
        { tipo: "fim", titulo: [["Você sabia que sua"], ["cidade dependia tanto"], ["desses impostos?", "dourado"]] }, ["Comenta", "aqui"], { segurar: 110 }),
    ],
  },
};

// ---------- vídeo 2: como o dinheiro vai ser dividido
// ICMS (cota-parte, líquida do Fundeb) jan–out/2026 ÷ população IBGE 2026
const ICMS_MORADOR = [
  { nome: "São Caetano do Sul", valor: 2280 },
  { nome: "São Bernardo do Campo", valor: 1235 },
  { nome: "Mauá", valor: 918 },
  { nome: "Diadema", valor: 873 },
  { nome: "Ribeirão Pires", valor: 630 },
  { nome: "Santo André", valor: 568 },
  { nome: "Rio Grande da Serra", valor: 240 },
];
const BARRAS_ICMS = { tipo: "barras", titulo: [["ICMS por morador"], ["que a prefeitura recebe", "dourado"]], linhas: ICMS_MORADOR, semFoto: true, compacto: true, formato: "reais", unidade: "R$ POR MORADOR, JAN A OUT/2026" };
// fatia de cada cidade nos moradores do ABC e no ICMS das 7 prefeituras
const PARES = [
  { nome: "São Bernardo do Campo", a: 30.1, b: 38.4 },
  { nome: "Santo André", a: 28.0, b: 16.4 },
  { nome: "Mauá", a: 15.3, b: 14.5 },
  { nome: "Diadema", a: 14.4, b: 13.0 },
  { nome: "São Caetano do Sul", a: 6.2, b: 14.6 },
  { nome: "Ribeirão Pires", a: 4.3, b: 2.8 },
  { nome: "Rio Grande da Serra", a: 1.6, b: 0.4 },
];
// parte do IBS fora da "retenção" (ADCT art. 131: 80% retidos em 2029–32, 90% em 2033, depois −2 pontos por ano)
const NOVA = [["2029", 20], ["2033", 10], ["2040", 24], ["2050", 44], ["2060", 64], ["2070", 84], ["2077", 98]];

// ---------- vídeo 3: e no seu bolso?
const CESTA = ["Arroz", "Feijão", "Leite", "Café", "Pão francês", "Carnes", "Farinhas", "Açúcar", "Massas", "Manteiga", "Ovos", "Frutas", "Verduras e legumes", "Raízes"];

Object.assign(HISTORIAS_REFORMA, {
  "reforma-divisao": {
    saida: "reforma-divisao",
    pasta: "narracao/reforma-divisao",
    assinatura: "Dados oficiais do TCE-SP e IBGE",
    fonte: "Fontes: TCE-SP, cota-parte do ICMS arrecadada de jan. a out./2026, já descontado o Fundeb (arquivos de 25 a 27/11/2026); IBGE, Estimativas da População 2026. Constituição Federal, art. 158, §§ 1º e 2º; EC 132/2023, ADCT art. 131.",
    roteiro: [
      cena("abertura", "A prefeitura de São Caetano recebe mais de nove vezes mais í cê ême ésse por morador do que a de Rio Grande da Serra.",
        { ...BARRAS_ICMS, revelar: [0, 6] }, ["São Caetano R$ 2.280", "Rio Grande da Serra R$ 240"]),
      cena("ranking", "Em São Bernardo, são mil duzentos e trinta e cinco reais por morador. Em Mauá, novecentos e dezoito. Em Diadema, oitocentos e setenta e três. Em Ribeirão Pires, seiscentos e trinta. E em Santo André, quinhentos e sessenta e oito.",
        { ...BARRAS_ICMS, revelar: [0, 1, 2, 3, 4, 5, 6] }, ["De janeiro a outubro", "de 2026"]),
      cena("hoje", "Hoje, pelo menos sessenta e cinco por cento dessa divisão seguem o valor adicionado: quanto mais a cidade produz e vende, mais recebe.",
        { tipo: "titulo", titulo: [["Como é hoje"]], frase: [["Pelo menos 65%"], ["seguem o que a"], ["cidade produz e vende"]], nota: "Constituição, art. 158, § 1º (valor adicionado)" }, ["Hoje: pela produção", "o valor adicionado"], { segurar: 70 }),
      cena("nova", "Com a reforma, a parte das cidades no í bê ésse estadual tem outra regra: oitenta por cento pela população. Os outros vinte vão para educação, meio ambiente e partes iguais.",
        { tipo: "fatia", titulo: [["Com a reforma"]], pct: 80, rotulo: "DA PARTE DAS CIDADES NO IBS ESTADUAL SERÁ DIVIDIDA PELA POPULAÇÃO · 10% EDUCAÇÃO · 5% MEIO AMBIENTE · 5% PARTES IGUAIS" }, ["Reforma: 80%", "pela população"], { segurar: 70 }),
      cena("pares", "No á bê cê, São Caetano tem seis por cento dos moradores e recebe quinze por cento do í cê ême ésse das sete prefeituras. Santo André tem vinte e oito por cento dos moradores e recebe dezesseis.",
        { tipo: "pares", titulo: [["Moradores x ICMS"]], linhas: PARES, rotuloA: "% DOS MORADORES DO ABC", rotuloB: "% DO ICMS DAS 7 PREFEITURAS", destaque: [1, 4] }, ["São Caetano: 6% e 15%", "Santo André: 28% e 16%"], { segurar: 80 }),
      cena("devagar", "Mas a regra nova entra devagar. Ela vale para uma parte do imposto que começa pequena e só chega perto do total em dois mil e setenta e sete.",
        { tipo: "linha", titulo: [["Até quando?"]], anos: NOVA, rotulo: "PARTE DO IBS DIVIDIDA PELAS REGRAS NOVAS (O RESTO SEGUE A ARRECADAÇÃO DE ANTES)" }, ["Regra nova entra", "aos poucos até 2077"], { segurar: 80 }),
      cena("fim", "Para você, esse dinheiro deve ser dividido pelo que a cidade produz ou pelo número de moradores? Comenta aqui.",
        { tipo: "fim", titulo: [["Pela produção ou"], ["pelos moradores?", "dourado"]] }, ["Comenta", "aqui"], { segurar: 110 }),
    ],
  },
  "reforma-bolso": {
    saida: "reforma-bolso",
    pasta: "narracao/reforma-bolso",
    assinatura: "Fonte: Lei Complementar 214/2025",
    fonte: "Fonte: Lei Complementar 214/2025 (texto compilado, com a LC 227/2026): art. 125 e Anexos I e XV (cesta básica), arts. 112, 113, 118 e 123 (devolução do IBS e da CBS).",
    roteiro: [
      cena("abertura", "Arroz, feijão, leite e pão francês vão ter alíquota zero nos impostos novos da reforma tributária.",
        { tipo: "itens", titulo: [["Alíquota zero"], ["na cesta básica", "dourado"]], itens: CESTA, revelar: 4 }, ["Cesta básica", "com alíquota zero"]),
      cena("cesta", "A cesta básica nacional também tem café, carnes, farinhas, açúcar, massas, manteiga, ovos, frutas, verduras e legumes.",
        { tipo: "itens", titulo: [["Alíquota zero"], ["na cesta básica", "dourado"]], itens: CESTA, revelar: CESTA.length }, ["Lista completa na", "Lei Complementar 214"]),
      cena("quais", "Os impostos novos são dois: a cê bê ésse, federal, e o í bê ésse, de estados e municípios.",
        { tipo: "caixas", titulo: [["Quais impostos?"]], itens: [{ nome: "CBS", sub: "federal" }, { nome: "IBS", sub: "estados e municípios" }] }, ["CBS e IBS", "os impostos novos"]),
      cena("quem", "E famílias do Cadastro Único com renda de até meio salário mínimo por pessoa vão receber parte desses impostos de volta.",
        { tipo: "titulo", titulo: [["Imposto de volta"]], frase: [["Famílias do CadÚnico"], ["com renda de até"], ["½ salário mínimo"], ["por pessoa"]] }, ["Devolução do imposto", "o cashback"], { segurar: 70 }),
      cena("quanto", "Nas contas de luz, água, esgoto, gás e telefone, e no botijão de gás, volta toda a cê bê ésse e vinte por cento do í bê ésse. Nas outras compras, vinte por cento dos dois.",
        { tipo: "caixas", titulo: [["Quanto volta?"]], itens: [{ nome: "100%", sub: "da CBS + 20% do IBS em luz, água, esgoto, gás, telefone e botijão" }, { nome: "20%", sub: "da CBS e do IBS nas outras compras" }] }, ["Contas da casa: 100% da CBS", "outras compras: 20%"], { segurar: 80 }),
      cena("quando", "A devolução da cê bê ésse vale para compras a partir de janeiro de dois mil e vinte e sete. A do í bê ésse, a partir de janeiro de dois mil e vinte e nove.",
        { tipo: "caixas", titulo: [["Quando começa?"]], itens: [{ nome: "2027", sub: "devolução da CBS" }, { nome: "2029", sub: "devolução do IBS" }] }, ["CBS em 2027", "IBS em 2029"], { segurar: 70 }),
      cena("fim", "Você já sabia que vai dar para receber parte do imposto de volta? Comenta aqui.",
        { tipo: "fim", titulo: [["Você já sabia"], ["do imposto de volta?", "dourado"]] }, ["Comenta", "aqui"], { segurar: 110 }),
    ],
  },
});
