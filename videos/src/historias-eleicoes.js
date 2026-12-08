// Vídeos sobre os candidatos do ABC nas eleições de 2026 (deputados federais e estaduais).
// Regra da casa: conteúdo neutro. Só número oficial do TSE (votação totalizada), sem adjetivo,
// mesmo tratamento para todos os partidos, regra explicada em vez de opinião, pergunta aberta no fim.
//
// Cada vídeo é uma lista de cenas. Cada cena tem a fala (narração), a legenda curta da tela e uma "tela":
//   titulo  → frase grande                      cards  → fotos dos candidatos, mesmo tamanho para todos
//   numero  → um número grande                  barras → barras horizontais com foto
//   fatia   → rosca com uma porcentagem         lista  → fila de um partido/federação (quem entrou)
//   mapa    → cidades do ABC destacadas         pontos → um ponto por local de votação
//   fim     → pergunta final
import { ABC_FALADO } from "./formatos.js";
import { HISTORIAS_REFORMA } from "./historias-reforma.js";
import { HISTORIAS_PROXIMIDADE } from "./historias-proximidade.js";

export const VOZ_ELEICOES = "MZxV5lN3cv7hi1376O0m"; // Ana Dias, a mesma voz feminina das contagens

const cena = (id, fala, tela, legenda, extra = {}) => ({
  id,
  fala,
  texto: fala.replaceAll(ABC_FALADO, "ABC"),
  minimo: 75,
  segurar: 60,
  tela,
  legenda,
  ...extra,
});

// Candidatos (SQ do TSE = nome da foto em public/eleicoes/). Votos: total no estado de SP, resultado oficial.
export const C = {
  paulo: { sq: "250002550394", nome: "Paulo Serra", partido: "PSDB", votos: 132866 },
  ana: { sq: "250002548910", nome: "Ana Carolina Serra", partido: "PSDB", votos: 132881 },
  orlando: { sq: "250002533640", nome: "Orlando Morando", partido: "MDB", votos: 102086 },
  carla: { sq: "250002540562", nome: "Carla Morando", partido: "PSD", votos: 94596 },
  manente: { sq: "250002550395", nome: "Alex Manente", partido: "CIDADANIA", votos: 102716 },
  selerges: { sq: "250002536738", nome: "Moisés Selerges", partido: "PT", votos: 89939 },
  josa: { sq: "250002536267", nome: "Josa", partido: "PT", votos: 59381 },
  marcio: { sq: "250002548890", nome: "Márcio da Farmácia", partido: "CIDADANIA", votos: 22643 },
  volpi: { sq: "250002540915", nome: "Clovis Volpi", partido: "PSD", votos: 13942 },
  romulo: { sq: "250002536836", nome: "Rômulo", partido: "PT", votos: 73648 },
  atila: { sq: "250002534178", nome: "Atila Jacomussi", partido: "PRD", votos: 54065 },
  luiz: { sq: "250002536270", nome: "Luiz Fernando", partido: "PT", votos: 94901 },
  barba: { sq: "250002536240", nome: "Barba", partido: "PT", votos: 74115 },
  thiago: { sq: "250002536423", nome: "Thiago Auricchio", partido: "PL", votos: 59942 },
  pavanato: { sq: "250002535995", nome: "Lucas Pavanato", partido: "PL", votos: 3038438 },
  erika: { sq: "250002539612", nome: "Erika Hilton", partido: "PSOL", votos: 1596472 },
  eduarda: { sq: "250002536384", nome: "Eduarda Campopiano", partido: "PL", votos: 1956238 },
  suplicy: { sq: "250002536851", nome: "Eduardo Suplicy", partido: "PT", votos: 654627 },
};

const FONTE_TSE = "Fonte: TSE, resultado oficial totalizado das Eleições 2026 (1º turno, 04/10/2026), arquivos de dados abertos gerados em 06/12/2026.";
const ELEITO = "ELEITO";
const ELEITA = "ELEITA";
const SUPLENTE = "SUPLENTE";

export const HISTORIAS = {
  // ------------------------------------------------------------------ 1. votos sem cadeira
  "votos-sem-cadeira": {
    saida: "eleicoes-votos-sem-cadeira",
    pasta: "narracao/eleicoes-votos-sem-cadeira",
    fonte: `${FONTE_TSE} Quociente eleitoral: votos válidos para deputado federal em SP ÷ 70 cadeiras.`,
    roteiro: [
      cena("abertura", `Três candidatos do ${ABC_FALADO} somaram duzentos e noventa e quatro mil votos para deputado federal em 2026. Nenhum deles foi eleito.`,
        { tipo: "cards", titulo: [["294 mil votos"], ["nenhuma cadeira", "dourado"]], itens: [C.manente, C.orlando, C.selerges], mostrarVotos: false },
        ["Deputado federal", "2026"], { segurar: 100 }),
      cena("manente", "Alex Manente, do Cidadania, teve cento e dois mil, setecentos e dezesseis votos.",
        { tipo: "cards", titulo: [["Quem são"]], itens: [C.manente, C.orlando, C.selerges], revelar: [0] }, ["Alex Manente", "102.716"]),
      cena("orlando", "Orlando Morando, do MDB, cento e dois mil e oitenta e seis.",
        { tipo: "cards", titulo: [["Quem são"]], itens: [C.manente, C.orlando, C.selerges], revelar: [0, 1] }, ["Orlando Morando", "102.086"]),
      cena("selerges", "E Moisés Selerges, do PT, oitenta e nove mil, novecentos e trinta e nove.",
        { tipo: "cards", titulo: [["Quem são"]], itens: [C.manente, C.orlando, C.selerges], revelar: [0, 1, 2], selos: [SUPLENTE, SUPLENTE, SUPLENTE], seloDepois: 0.7 },
        ["Os três", "suplentes"]),
      cena("regra", "Por quê? Na eleição para deputado, a cadeira não vai direto para quem tem mais votos. Primeiro se somam os votos de cada partido ou federação.",
        { tipo: "titulo", titulo: [["Por quê?"]], frase: [["A cadeira não vai direto"], ["para o mais votado"]], nota: "Primeiro contam os votos do partido ou da federação" },
        ["Primeiro conta", "o partido"]),
      cena("quociente", "Em São Paulo, cada cadeira de deputado federal custou trezentos e trinta e oito mil votos. É o quociente eleitoral.",
        { tipo: "numero", titulo: [["Quociente"], ["eleitoral", "dourado"]], valor: 338204, rotulo: "VOTOS POR CADEIRA DE DEPUTADO FEDERAL EM SP", nota: "23,7 milhões de votos válidos ÷ 70 cadeiras" },
        ["Uma cadeira", "338 mil votos"], { segurar: 80 }),
      cena("federacao", "A federação PSDB e Cidadania fez uma cadeira. Ela ficou com o mais votado da lista, Paulo Serra. Alex Manente foi o segundo e ficou como primeiro suplente.",
        { tipo: "lista", titulo: [["PSDB + Cidadania"]], cadeiras: 1, linhas: [{ ...C.paulo, pos: 1 }, { ...C.manente, pos: 2 }] },
        ["1 cadeira", "PSDB + Cidadania"], { segurar: 90 }),
      cena("mdb", "O MDB fez quatro cadeiras. O último eleito teve cento e seis mil votos. Orlando Morando ficou em quinto na lista do partido.",
        { tipo: "lista", titulo: [["MDB"]], cadeiras: 4, linhas: [{ nome: "Enrico Misasi", partido: "MDB", votos: 106225, pos: 4 }, { ...C.orlando, pos: 5 }] },
        ["4 cadeiras", "MDB"], { segurar: 90 }),
      cena("pt", "A federação de PT, PCdoB e PV fez onze cadeiras. O último eleito teve cento e nove mil votos. Moisés Selerges ficou em décimo quinto.",
        { tipo: "lista", titulo: [["PT + PCdoB + PV"]], cadeiras: 11, linhas: [{ nome: "João Paulo Cunha", partido: "PT", votos: 109548, pos: 11 }, { ...C.selerges, pos: 15 }] },
        ["11 cadeiras", "PT + PCdoB + PV"], { segurar: 90 }),
      cena("suplente", "O suplente assume se um eleito do mesmo partido ou federação deixar o cargo.",
        { tipo: "titulo", titulo: [["E o suplente?"]], frase: [["Assume se um eleito"], ["da mesma lista"], ["deixar o cargo"]] },
        ["Suplente", "pode assumir"]),
      cena("fim", "Você conhecia essa regra? Conta aqui nos comentários.",
        { tipo: "fim", titulo: [["Você conhecia"], ["essa regra?", "dourado"]] }, ["Comenta", "aqui"], { segurar: 110 }),
    ],
  },

  // ------------------------------------------------------------------ 2. os dois casais
  casais: {
    saida: "eleicoes-casais",
    pasta: "narracao/eleicoes-casais",
    fonte: `${FONTE_TSE} Os dois casais são citados em notícias da Assembleia Legislativa de SP.`,
    roteiro: [
      cena("abertura", `Em 2026, dois casais do ${ABC_FALADO} foram às urnas ao mesmo tempo. Em cada um, ele concorreu a deputado federal, e ela, a deputada estadual.`,
        { tipo: "cards", titulo: [["Dois casais"], ["na mesma eleição", "dourado"]], itens: [C.paulo, C.ana, C.orlando, C.carla], mostrarVotos: false, rotulos: ["FEDERAL", "ESTADUAL", "FEDERAL", "ESTADUAL"] },
        ["Federal e", "estadual"], { segurar: 100 }),
      cena("serra", "Em Santo André, Paulo Serra e Ana Carolina Serra, os dois do PSDB.",
        { tipo: "cards", titulo: [["Santo André"]], itens: [C.paulo, C.ana], mostrarVotos: false, rotulos: ["FEDERAL", "ESTADUAL"] }, ["Paulo e Ana Carolina", "PSDB"]),
      cena("serraVotos", "Ele teve cento e trinta e dois mil, oitocentos e sessenta e seis votos. Ela, cento e trinta e dois mil, oitocentos e oitenta e um.",
        { tipo: "cards", titulo: [["Santo André"]], itens: [C.paulo, C.ana], revelar: [0, 1], rotulos: ["FEDERAL", "ESTADUAL"] }, ["132.866", "132.881"], { segurar: 80 }),
      cena("quinze", "Uma diferença de quinze votos. Os dois foram eleitos.",
        { tipo: "cards", titulo: [["15 votos", "dourado"], ["de diferença"]], itens: [C.paulo, C.ana], revelar: [0, 1], selos: [ELEITO, ELEITA], seloDepois: 0.5, rotulos: ["FEDERAL", "ESTADUAL"] },
        ["Os dois", "eleitos"], { segurar: 80 }),
      cena("morando", "Em São Bernardo, Orlando Morando, do MDB, e Carla Morando, do PSD.",
        { tipo: "cards", titulo: [["São Bernardo"]], itens: [C.orlando, C.carla], mostrarVotos: false, rotulos: ["FEDERAL", "ESTADUAL"] }, ["Orlando e Carla", "MDB e PSD"]),
      cena("morandoVotos", "Ele teve cento e dois mil e oitenta e seis votos. Ela, noventa e quatro mil, quinhentos e noventa e seis.",
        { tipo: "cards", titulo: [["São Bernardo"]], itens: [C.orlando, C.carla], revelar: [0, 1], rotulos: ["FEDERAL", "ESTADUAL"] }, ["102.086", "94.596"], { segurar: 80 }),
      cena("resultado", "Ela foi eleita. Ele ficou como suplente.",
        { tipo: "cards", titulo: [["São Bernardo"]], itens: [C.orlando, C.carla], revelar: [0, 1], selos: [SUPLENTE, ELEITA], seloDepois: 0.2, rotulos: ["FEDERAL", "ESTADUAL"] },
        ["Eleita e", "suplente"], { segurar: 80 }),
      cena("porque", "Mais votos, e não eleito? É que cada um disputou um cargo diferente, por um partido diferente. E na eleição para deputado, quem define as cadeiras é a votação do partido inteiro.",
        { tipo: "titulo", titulo: [["Por quê?"]], frase: [["Cargos diferentes,"], ["partidos diferentes"]], nota: "As cadeiras são divididas pela votação total de cada partido ou federação" },
        ["Conta o voto", "do partido"], { segurar: 80 }),
      cena("fim", "E você, na hora de votar para deputado, pensa no candidato ou no partido? Comenta aqui.",
        { tipo: "fim", titulo: [["Candidato"], ["ou partido?", "dourado"]] }, ["Comenta", "aqui"], { segurar: 110 }),
    ],
  },

  // ------------------------------------------------------------------ 3. de onde vem o seu deputado
  "de-onde-vem": {
    saida: "eleicoes-de-onde-vem",
    pasta: "narracao/eleicoes-de-onde-vem",
    fonte: `${FONTE_TSE} Candidato da região: teve pelo menos metade da sua votação nas 7 cidades do ABC. Votos nominais válidos.`,
    roteiro: [
      cena("abertura", `De cada dez votos para deputado federal dados no ${ABC_FALADO}, só três foram para candidatos da região.`,
        { tipo: "fatia", titulo: [["3 em cada 10"], ["votos ficaram aqui", "dourado"]], pct: 29.2, rotulo: "DOS VOTOS PARA DEPUTADO FEDERAL NO ABC FORAM PARA CANDIDATOS DA REGIÃO" },
        ["Deputado federal", "29%"], { segurar: 100 }),
      cena("fora", "Os outros setenta e um por cento foram para candidatos com votos espalhados pelo estado.",
        { tipo: "fatia", titulo: [["71% foram"], ["para fora", "dourado"]], pct: 29.2, inverter: true, rotulo: "PARA CANDIDATOS COM A MAIOR PARTE DOS VOTOS FORA DO ABC" },
        ["71%", "para fora"]),
      cena("topFederal", `Os mais votados para federal no ${ABC_FALADO}. Em primeiro, Lucas Pavanato, do PL, com cento e cinquenta e oito mil votos aqui. Só cinco por cento da votação dele.`,
        { tipo: "barras", titulo: [["Federal"], ["mais votados no ABC", "dourado"]], unidade: "VOTOS NO ABC", linhas: [
          { ...C.pavanato, valor: 158047, nota: "5% da votação dele" },
          { ...C.paulo, valor: 119135, nota: "90% da votação dele" },
          { ...C.erika, valor: 111136, nota: "7% da votação dela" },
          { ...C.orlando, valor: 78780, nota: "77% da votação dele" },
          { ...C.manente, valor: 63139, nota: "61% da votação dele" },
        ], revelar: [0] }, ["Lucas Pavanato", "158 mil"], { segurar: 90 }),
      cena("topFederal2", "Depois, Paulo Serra, do PSDB, com cento e dezenove mil. E Erika Hilton, do PSOL, com cento e onze mil, sete por cento do total dela.",
        { tipo: "barras", titulo: [["Federal"], ["mais votados no ABC", "dourado"]], unidade: "VOTOS NO ABC", ref: "topFederal", revelar: [0, 1, 2] }, ["Serra e Hilton", "119 e 111 mil"], { segurar: 90 }),
      cena("topFederal3", "Completam a lista Orlando Morando e Alex Manente.",
        { tipo: "barras", titulo: [["Federal"], ["mais votados no ABC", "dourado"]], unidade: "VOTOS NO ABC", ref: "topFederal", revelar: [0, 1, 2, 3, 4] }, ["Top 5", "federal"]),
      cena("estadual", "Para deputado estadual, a fatia dos candidatos da região sobe para trinta e oito por cento.",
        { tipo: "fatia", titulo: [["Estadual"], ["38% ficaram aqui", "dourado"]], pct: 38.0, rotulo: "DOS VOTOS PARA DEPUTADO ESTADUAL NO ABC FORAM PARA CANDIDATOS DA REGIÃO" },
        ["Deputado estadual", "38%"]),
      cena("topEstadual", `A mais votada no ${ABC_FALADO} foi Ana Carolina Serra, do PSDB, com cento e onze mil votos. Logo atrás, Eduarda Campopiano, do PL, com cento e sete mil, cinco por cento do total dela.`,
        { tipo: "barras", titulo: [["Estadual"], ["mais votados no ABC", "dourado"]], unidade: "VOTOS NO ABC", linhas: [
          { ...C.ana, valor: 111442, nota: "84% da votação dela" },
          { ...C.eduarda, valor: 107273, nota: "5% da votação dela" },
          { ...C.carla, valor: 69277, nota: "73% da votação dela" },
          { ...C.suplicy, valor: 47292, nota: "7% da votação dele" },
          { ...C.romulo, valor: 44693, nota: "61% da votação dele" },
        ], revelar: [0, 1] }, ["Ana Carolina e Eduarda", "111 e 107 mil"], { segurar: 90 }),
      cena("topEstadual2", "Depois vêm Carla Morando, do PSD, Eduardo Suplicy e Rômulo, os dois do PT.",
        { tipo: "barras", titulo: [["Estadual"], ["mais votados no ABC", "dourado"]], unidade: "VOTOS NO ABC", ref: "topEstadual", revelar: [0, 1, 2, 3, 4] }, ["Top 5", "estadual"]),
      cena("regra", "Votar em candidato de fora é permitido. O deputado representa o estado inteiro, e o eleitor pode escolher qualquer candidato de São Paulo.",
        { tipo: "titulo", titulo: [["Pode votar"], ["em quem é de fora?", "dourado"]], frase: [["Pode. O deputado"], ["representa o estado"], ["inteiro"]] },
        ["Vale qualquer", "candidato de SP"], { segurar: 80 }),
      cena("fim", "E você, votou em alguém da sua cidade? Comenta aqui.",
        { tipo: "fim", titulo: [["Você votou em"], ["alguém daqui?", "dourado"]] }, ["Comenta", "aqui"], { segurar: 110 }),
    ],
  },

  // ------------------------------------------------------------------ 4. três cidades sem deputado
  "tres-cidades": {
    saida: "eleicoes-tres-cidades",
    pasta: "narracao/eleicoes-tres-cidades",
    fonte: `${FONTE_TSE} Base do deputado: cidade de onde veio a maior parte dos seus votos. Em Diadema, o eleito com maior fatia de votos na cidade teve 12% da votação lá.`,
    roteiro: [
      cena("abertura", `Três cidades do ${ABC_FALADO} terminaram a eleição de 2026 sem nenhum deputado eleito com base nelas.`,
        { tipo: "mapa", titulo: [["Três cidades"], ["sem deputado", "dourado"]], destaque: ["Diadema", "Ribeirão Pires", "Rio Grande da Serra"] },
        ["Nenhum eleito", "com base nelas"], { segurar: 100 }),
      cena("quais", "Diadema, Ribeirão Pires e Rio Grande da Serra. Juntas, têm quatrocentos e cinquenta mil eleitores.",
        { tipo: "mapa", titulo: [["450 mil"], ["eleitores", "dourado"]], destaque: ["Diadema", "Ribeirão Pires", "Rio Grande da Serra"], numeros: { Diadema: "330.772", "Ribeirão Pires": "85.765", "Rio Grande da Serra": "33.722" } },
        ["450 mil", "eleitores"], { segurar: 80 }),
      cena("criterio", "Nenhum deputado eleito, federal ou estadual, teve a maior parte dos votos em uma dessas cidades.",
        { tipo: "titulo", titulo: [["O que isso quer dizer"]], frase: [["Nenhum eleito teve"], ["a maior parte dos votos"], ["nessas cidades"]] },
        ["Federal e", "estadual"]),
      cena("diadema", "Em Diadema, o candidato a estadual mais votado foi Josa, do PT, com vinte e cinco mil votos na cidade. O segundo foi Márcio da Farmácia, do Cidadania. Os dois ficaram como suplentes.",
        { tipo: "cards", titulo: [["Diadema"]], itens: [{ ...C.josa, votos: 25281 }, { ...C.marcio, votos: 18135 }], revelar: [0, 1], selos: [SUPLENTE, SUPLENTE], seloDepois: 0.8, rotulos: ["VOTOS EM DIADEMA", "VOTOS EM DIADEMA"] },
        ["Os dois mais votados", "suplentes"], { segurar: 90 }),
      cena("ribeirao", "Em Ribeirão Pires, o mais votado para estadual foi Clovis Volpi, do PSD, com seis mil e setecentos votos na cidade. Também ficou como suplente.",
        { tipo: "cards", titulo: [["Ribeirão Pires"]], itens: [{ ...C.volpi, votos: 6700 }], revelar: [0], selos: [SUPLENTE], seloDepois: 0.75, rotulos: ["VOTOS EM RIBEIRÃO PIRES"] },
        ["Clovis Volpi", "suplente"], { segurar: 90 }),
      cena("rgs", "Em Rio Grande da Serra, a mais votada para estadual foi Carla Morando, que tem a base em São Bernardo, com mil novecentos e trinta votos.",
        { tipo: "cards", titulo: [["Rio Grande"], ["da Serra"]], itens: [{ ...C.carla, votos: 1930 }], revelar: [0], rotulos: ["VOTOS EM RIO GRANDE DA SERRA"] },
        ["Carla Morando", "1.930 votos"], { segurar: 90 }),
      cena("federal", "Para federal, nas três cidades, o mais votado foi Lucas Pavanato, do PL. Erika Hilton, do PSOL, ficou em segundo em Diadema e em Ribeirão Pires.",
        { tipo: "cards", titulo: [["Para federal"]], itens: [C.pavanato, C.erika], mostrarVotos: false, rotulos: ["1º NAS TRÊS CIDADES", "2º EM DIADEMA E RIB. PIRES"] },
        ["Os mais votados", "para federal"], { segurar: 90 }),
      cena("conta", "Uma conta ajuda a entender. Para fazer um deputado estadual, um partido precisava de duzentos e quarenta e oito mil votos. Diadema inteira deu duzentos e vinte mil votos válidos para estadual.",
        { tipo: "barras", titulo: [["A conta"]], unidade: "VOTOS", semFoto: true, linhas: [
          { nome: "Uma cadeira de estadual", valor: 247766, nota: "quociente eleitoral em SP" },
          { nome: "Diadema inteira", valor: 219859, nota: "votos válidos para estadual" },
          { nome: "Ribeirão Pires", valor: 59703, nota: "votos válidos para estadual" },
          { nome: "Rio Grande da Serra", valor: 22809, nota: "votos válidos para estadual" },
        ], revelar: [0, 1, 2, 3] }, ["Uma cadeira", "248 mil votos"], { segurar: 100 }),
      cena("fim", "Para você, ter um deputado da sua cidade faz diferença? Comenta aqui.",
        { tipo: "fim", titulo: [["Faz diferença"], ["ter um deputado daqui?", "dourado"]] }, ["Comenta", "aqui"], { segurar: 110 }),
    ],
  },

  // ------------------------------------------------------------------ 5. o mais votado em cada escola
  "mapa-escolas": {
    saida: "eleicoes-mapa-escolas",
    pasta: "narracao/eleicoes-mapa-escolas",
    fonte: `${FONTE_TSE} Votação por seção e locais de votação (TSE). A zona 56 de Santo André (9 seções) não consta no arquivo por seção; 3 locais sem coordenadas ficaram fora do mapa.`,
    roteiro: [
      cena("abertura", `Cada ponto deste mapa é um local de votação do ${ABC_FALADO}. São quase seiscentas escolas e prédios.`,
        { tipo: "pontos", titulo: [["Quem venceu"], ["em cada escola", "dourado"]], cargo: "Deputado Estadual", modo: "neutro" },
        ["582 locais", "de votação"], { segurar: 100 }),
      cena("como", "A cor mostra quem foi o candidato a deputado estadual mais votado em cada um.",
        { tipo: "pontos", titulo: [["Deputado"], ["estadual", "dourado"]], cargo: "Deputado Estadual", modo: "todos" }, ["Mais votado", "em cada local"]),
      cena("sa", "Em Santo André, Ana Carolina Serra, do PSDB, foi a mais votada em cento e quarenta e sete locais.",
        { tipo: "pontos", titulo: [["Santo André"]], cargo: "Deputado Estadual", destaques: [{ ...C.ana, n: 147, cidade: "SANTO ANDRÉ" }] }, ["Ana Carolina Serra", "147 locais"], { segurar: 80 }),
      cena("sbc", "Em São Bernardo, Carla Morando, do PSD, venceu em setenta e três. Luiz Fernando, do PT, em trinta.",
        { tipo: "pontos", titulo: [["São Bernardo"]], cargo: "Deputado Estadual", destaques: [{ ...C.carla, n: 73, cidade: "SÃO BERNARDO DO CAMPO" }, { ...C.luiz, n: 30, cidade: "SÃO BERNARDO DO CAMPO" }] }, ["Carla Morando 73", "Luiz Fernando 30"], { segurar: 80 }),
      cena("maua", "Mauá se dividiu: Rômulo, do PT, em quarenta e seis locais. Atila Jacomussi, do PRD, em trinta e seis.",
        { tipo: "pontos", titulo: [["Mauá"]], cargo: "Deputado Estadual", destaques: [{ ...C.romulo, n: 46, cidade: "MAUÁ" }, { ...C.atila, n: 36, cidade: "MAUÁ" }] }, ["Rômulo 46", "Atila 36"], { segurar: 80 }),
      cena("outros", "Em São Caetano, Thiago Auricchio, do PL, venceu nos trinta e um locais. Em Diadema, Josa, do PT, em cinquenta e cinco. Em Ribeirão Pires, Clovis Volpi, do PSD, em vinte e seis.",
        { tipo: "pontos", titulo: [["São Caetano, Diadema"], ["e Ribeirão Pires"]], cargo: "Deputado Estadual", destaques: [{ ...C.thiago, n: 31, cidade: "SÃO CAETANO DO SUL" }, { ...C.josa, n: 55, cidade: "DIADEMA" }, { ...C.volpi, n: 26, cidade: "RIBEIRÃO PIRES" }] },
        ["Thiago 31 · Josa 55", "Volpi 26"], { segurar: 90 }),
      cena("federal", "Para deputado federal, o mapa muda. Lucas Pavanato, do PL, foi o mais votado em duzentos e nove locais.",
        { tipo: "pontos", titulo: [["Deputado"], ["federal", "dourado"]], cargo: "Deputado Federal", destaques: [{ ...C.pavanato, n: 209 }] }, ["Lucas Pavanato", "209 locais"], { segurar: 80 }),
      cena("federal2", "Paulo Serra, do PSDB, em cento e cinquenta e um. Orlando Morando, do MDB, em noventa e nove. E Erika Hilton, do PSOL, em quarenta.",
        { tipo: "pontos", titulo: [["Deputado"], ["federal", "dourado"]], cargo: "Deputado Federal", destaques: [{ ...C.pavanato, n: 209 }, { ...C.paulo, n: 151 }, { ...C.orlando, n: 99 }, { ...C.erika, n: 40 }] },
        ["Serra 151 · Morando 99", "Hilton 40"], { segurar: 90 }),
      cena("fim", "Na escola onde você vota, quem foi o mais votado? Comenta aqui.",
        { tipo: "fim", titulo: [["E na sua"], ["escola?", "dourado"]] }, ["Comenta", "aqui"], { segurar: 110 }),
    ],
  },

  // ------------------------------------------------------------------ 6. a bancada do ABC na Assembleia
  bancada: {
    saida: "eleicoes-bancada-alesp",
    pasta: "narracao/eleicoes-bancada-alesp",
    fonte: `${FONTE_TSE} Deputados estaduais eleitos com pelo menos 40% da votação nas 7 cidades do ABC. Cidade: onde tiveram mais votos.`,
    roteiro: [
      cena("abertura", `Sete deputados estaduais eleitos em 2026 tiveram pelo menos quarenta por cento dos votos no ${ABC_FALADO}.`,
        { tipo: "cards", titulo: [["A bancada do ABC"], ["na Assembleia", "dourado"]], itens: [C.ana, C.luiz, C.carla, C.barba, C.romulo, C.thiago, C.atila], mostrarVotos: false, pequeno: true },
        ["7 deputados", "estaduais"], { segurar: 100 }),
      cena("ana", "Ana Carolina Serra, do PSDB, foi a mais votada, com cento e trinta e dois mil votos.",
        { tipo: "barras", titulo: [["Votos de cada um"]], unidade: "VOTOS NO ESTADO", linhas: [
          { ...C.ana, valor: 132881, nota: "Santo André · 84% no ABC" },
          { ...C.luiz, valor: 94901, nota: "São Bernardo · 45% no ABC" },
          { ...C.carla, valor: 94596, nota: "São Bernardo · 73% no ABC" },
          { ...C.barba, valor: 74115, nota: "São Bernardo · 43% no ABC" },
          { ...C.romulo, valor: 73648, nota: "Mauá · 61% no ABC" },
          { ...C.thiago, valor: 59942, nota: "São Caetano · 40% no ABC" },
          { ...C.atila, valor: 54065, nota: "Mauá · 70% no ABC" },
        ], revelar: [0], compacto: true }, ["Ana Carolina Serra", "132.881"]),
      cena("luizCarla", "Luiz Fernando, do PT, e Carla Morando, do PSD, passaram de noventa e quatro mil.",
        { tipo: "barras", titulo: [["Votos de cada um"]], unidade: "VOTOS NO ESTADO", ref: "ana", revelar: [0, 1, 2], compacto: true }, ["Luiz Fernando e Carla", "94 mil"]),
      cena("barbaRomulo", "Barba e Rômulo, os dois do PT, tiveram mais de setenta e três mil.",
        { tipo: "barras", titulo: [["Votos de cada um"]], unidade: "VOTOS NO ESTADO", ref: "ana", revelar: [0, 1, 2, 3, 4], compacto: true }, ["Barba e Rômulo", "73 mil"]),
      cena("thiagoAtila", "Thiago Auricchio, do PL, e Atila Jacomussi, do PRD, completam a lista.",
        { tipo: "barras", titulo: [["Votos de cada um"]], unidade: "VOTOS NO ESTADO", ref: "ana", revelar: [0, 1, 2, 3, 4, 5, 6], compacto: true }, ["Thiago e Atila", "60 e 54 mil"]),
      cena("partidos", "Por partido, são três do PT e um de cada: PSDB, PSD, PL e PRD.",
        { tipo: "contagem", titulo: [["Por partido"]], grupos: [["PT", 3], ["PSDB", 1], ["PSD", 1], ["PL", 1], ["PRD", 1]] }, ["5 partidos", "7 deputados"]),
      cena("cidades", "Por cidade de maior votação: três de São Bernardo, dois de Mauá, um de Santo André e um de São Caetano.",
        { tipo: "mapa", titulo: [["Por cidade"]], destaque: ["São Bernardo do Campo", "Mauá", "Santo André", "São Caetano do Sul"], numeros: { "São Bernardo do Campo": "3", "Mauá": "2", "Santo André": "1", "São Caetano do Sul": "1" } },
        ["SBC 3 · Mauá 2", "SA 1 · SCS 1"], { segurar: 80 }),
      cena("media", "Thiago Auricchio foi eleito por média. Depois da divisão pelo quociente, as cadeiras que sobram vão para os partidos com as maiores médias de votos.",
        { tipo: "titulo", titulo: [["Eleito por média?"]], frase: [["As cadeiras que sobram"], ["vão para as maiores"], ["médias de votos"]] }, ["Eleito", "por média"], { segurar: 80 }),
      cena("total", "No total, são sete das noventa e quatro cadeiras da Assembleia Legislativa de São Paulo.",
        { tipo: "numero", titulo: [["Na Assembleia"]], valor: 7, depois: " de 94", rotulo: "CADEIRAS DA ALESP COM DEPUTADOS DE BASE NO ABC" }, ["7 de 94", "cadeiras"]),
      cena("fim", "Você acompanha o trabalho de algum deles? Comenta aqui.",
        { tipo: "fim", titulo: [["Você acompanha"], ["algum deles?", "dourado"]] }, ["Comenta", "aqui"], { segurar: 110 }),
    ],
  },
};

// "ref" reaproveita as linhas de outra cena (mesmo gráfico, mais barras reveladas)
for (const h of Object.values(HISTORIAS)) {
  const porId = Object.fromEntries(h.roteiro.map((c) => [c.id, c]));
  for (const c of h.roteiro) if (c.tela.ref) c.tela.linhas = porId[c.tela.ref].tela.linhas;
}

// outras séries no mesmo formato (Historia.jsx)
Object.assign(HISTORIAS, HISTORIAS_REFORMA, HISTORIAS_PROXIMIDADE);
