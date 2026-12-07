// Formatos de número e texto. Ficam separados do tema (que carrega fontes)
// pra poderem ser usados também pelos scripts de linha de comando.

// espaço que não quebra, pra "R$" e o número ficarem juntos na legenda
export const reais = (v) => "R$ " + Math.round(v).toLocaleString("pt-BR");
export const inteiro = (v) => Math.round(v).toLocaleString("pt-BR");
export const porcento = (v) => (v * 100).toFixed(1).replace(".", ",") + "%";
export const data = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("pt-BR");
export const mes = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("pt-BR", { month: "long" });

// "quase 4 vezes", "mais de 3 vezes", "3 vezes" — arredonda do jeito que se fala
// "numero" escreve o número: algarismo na legenda, por extenso na fala
export function vezes(razao, numero = String) {
  const inteiroAbaixo = Math.floor(razao);
  const fracao = razao - inteiroAbaixo;
  if (fracao >= 0.75) return `quase ${numero(inteiroAbaixo + 1)} vezes`;
  if (fracao < 0.15) return `${numero(inteiroAbaixo)} vezes`;
  return `mais de ${numero(inteiroAbaixo)} vezes`;
}

export const slug = (nome) => nome.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-");

// Versões "faladas" — escritas do jeito que a voz deve ler (por extenso, sem símbolos)
export const reaisFalado = (v) => `${porExtenso(v)} ${Math.round(v) === 1 ? "real" : "reais"}`;
export const inteiroFalado = (v) => porExtenso(v);
export function porcentoFalado(v) {
  const [inteira, decimal] = (v * 100).toFixed(1).split(".");
  return `${porExtenso(Number(inteira))}${decimal !== "0" ? ` vírgula ${porExtenso(Number(decimal))}` : ""} por cento`;
}
export const ordinalFalado = (n) => ["primeiro", "segundo", "terceiro", "quarto", "quinto", "sexto", "sétimo"][n - 1] || `${n}º`;
// "ABC" lido letra por letra em português (sem isso a voz fala "ei-bi-ci")
export const ABC_FALADO = "á bê cê";

// Número por extenso em português ("nove mil novecentos e trinta e três"),
// pra a voz não ter que adivinhar como ler os algarismos.
const UNIDADES = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "catorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
const DEZENAS = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
const CENTENAS = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];

function ateMil(n) {
  if (n === 100) return "cem";
  const partes = [];
  if (n >= 100) partes.push(CENTENAS[Math.floor(n / 100)]);
  const resto = n % 100;
  if (resto >= 20) partes.push(DEZENAS[Math.floor(resto / 10)] + (resto % 10 ? " e " + UNIDADES[resto % 10] : ""));
  else if (resto > 0) partes.push(UNIDADES[resto]);
  return partes.join(" e ");
}

export function porExtenso(valor) {
  const n = Math.round(valor);
  if (n === 0) return "zero";
  const milhoes = Math.floor(n / 1e6);
  const milhares = Math.floor((n % 1e6) / 1000);
  const resto = n % 1000;
  const partes = [];
  if (milhoes) partes.push(milhoes === 1 ? "um milhão" : `${ateMil(milhoes)} milhões`);
  if (milhares) partes.push(milhares === 1 ? "mil" : `${ateMil(milhares)} mil`);
  if (resto) {
    // "mil e duzentos", "mil e quinze" — mas "mil, duzentos e trinta"
    const comE = resto < 100 || resto % 100 === 0;
    partes.push((partes.length && comE ? "e " : "") + ateMil(resto));
  }
  return partes.join(" ");
}

// Quanto tempo (aproximado, em letras) uma palavra da legenda leva pra ser falada.
// "R$ 9.933" é uma palavra só na legenda, mas vira "nove mil novecentos e trinta e três reais" na voz.
export function pesoFalado(palavra) {
  const digitos = palavra.replace(/[^\d,]/g, "");
  if (!/\d/.test(digitos)) return palavra.length + 1;
  const valor = Number(digitos.replace(",", "."));
  if (palavra.includes("%")) return porcentoFalado(valor / 100).length + 1;
  if (palavra.includes("º")) return ordinalFalado(valor).length + 1;
  if (palavra.includes("R$")) return reaisFalado(valor).length + 1;
  return porExtenso(valor).length + 1;
}

// Em que ponto da fala (0 a 1) aparece um trecho — usado pra mostrar o número na tela na hora em que ele é dito
export function fracaoDaFala(fala, trecho) {
  const i = fala.indexOf(trecho);
  return i < 0 ? 0 : i / fala.length;
}
