// Lê RASCUNHO-6-PESQUISAS.md e gera um SQL para colar no editor SQL do Supabase.
// Uso (na pasta do projeto): node pesquisas/gerar-sql.mjs
// O texto das perguntas mora só no .md — mudou lá, é só rodar de novo.
import fs from "node:fs";

const md = fs.readFileSync(new URL("./RASCUNHO-6-PESQUISAS.md", import.meta.url), "utf8");

// Mesmas cotas de GRANDE_ABC_QUOTAS em src/App.jsx (IBGE, Censo 2022, 1.000 respostas)
const COTAS = [
  ["q13-17-m", "13–17 anos · Masculino", 37], ["q13-17-f", "13–17 anos · Feminino", 35],
  ["q18-24-m", "18–24 anos · Masculino", 57], ["q18-24-f", "18–24 anos · Feminino", 56],
  ["q25-34-m", "25–34 anos · Masculino", 85], ["q25-34-f", "25–34 anos · Feminino", 89],
  ["q35-44-m", "35–44 anos · Masculino", 95], ["q35-44-f", "35–44 anos · Feminino", 104],
  ["q45-59-m", "45–59 anos · Masculino", 111], ["q45-59-f", "45–59 anos · Feminino", 128],
  ["q60p-m", "60+ anos · Masculino", 85], ["q60p-f", "60+ anos · Feminino", 118],
].map(([id, label, target]) => ({ id, label, target }));

// Números do TCE-SP (portal de transparência), receita e despesa empenhada de jan a set/2026
const TCE = [
  ["São Bernardo do Campo", 5383533006.23, 6420920598.07],
  ["Santo André", 3894858906.0, 4145711927.66],
  ["São Caetano do Sul", 2085933064.81, 2282070336.24],
  ["Diadema", 1775617349.4, 2260493388.16],
  ["Mauá", 1446537608.45, 1617699405.13],
  ["Ribeirão Pires", 490084418.81, 534734940.4],
  ["Rio Grande da Serra", 139216225.2, 147853705.51],
];
const TCE_ATE = "2026-09-30";

function lerPergunta(linha, numero, sufixo) {
  const m = linha.match(/^\s*(?:\d+\.\s*)?\*\*(.+?)\*\*\s*\(([^)]+)\)\s*(.*)$/);
  if (!m) return null;
  const [, texto, tipoBruto, resto] = m;
  const tipo = tipoBruto.startsWith("múltipla") ? "multi" : tipoBruto.startsWith("texto") ? "text" : "single";
  const max = Number((tipoBruto.match(/até (\d+)/) || [])[1]) || null;
  const pergunta = {
    id: `q${String(numero).padStart(2, "0")}_${sufixo}`,
    text: texto.trim(),
    type: tipo,
    options: tipo === "text" ? [] : resto.split("·").map((o) => o.trim()).filter(Boolean),
    required: !tipoBruto.includes("opcional"),
  };
  if (max) pergunta.max = max;
  if (tipo !== "text" && pergunta.options.length < 2) throw new Error(`Pergunta sem opções: ${texto}`);
  return pergunta;
}

const linhaCidade = md.split("\n").find((l) => l.includes("**Em qual cidade você mora?**"));
const blocos = md.split(/\n## /).slice(1);
const pesquisas = blocos.map((bloco, n) => {
  const linhas = bloco.split("\n");
  const titulo = linhas[0].replace(/^\d+\.\s*/, "").trim();
  const descricao = (bloco.match(/\*Descrição:\*\s*(.+)/) || [])[1]?.trim() || "";
  const sufixo = `p${n + 1}`;
  const perguntas = [lerPergunta(linhaCidade, 1, sufixo)];
  for (const l of linhas) {
    if (/^\d+\.\s*\*\*/.test(l.trim())) perguntas.push(lerPergunta(l, perguntas.length + 1, sufixo));
  }
  return { titulo, descricao, perguntas };
});

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const json = (v) => `${q(JSON.stringify(v))}::jsonb`;

const sql = [
  "-- Índice ABC — gerado por pesquisas/gerar-sql.mjs",
  "-- Cole tudo no SQL Editor do Supabase e clique em Run. Roda tudo ou nada (transação).",
  "begin;",
  "",
  `-- 1) Contas públicas: números do TCE-SP de 01/01 a ${TCE_ATE.split("-").reverse().join("/")}`,
  ...TCE.map(([cidade, receita, despesa]) =>
    `update public_accounts set receita = ${receita.toFixed(2)}, despesa = ${despesa.toFixed(2)}, period_start = '2026-01-01', as_of = '${TCE_ATE}', updated_at = now() where city = ${q(cidade)};`
  ),
  "",
  "-- 2) Seis pesquisas regionais (Grande ABC). Entram ENCERRADAS para você revisar no painel;",
  "--    quando estiver tudo certo, clique em reabrir/ativar em cada uma.",
  ...pesquisas.map((p) =>
    `insert into surveys (title, description, questions, quotas, points, city, status, published, created_by)\n` +
    `select ${q(p.titulo)}, ${q(p.descricao)},\n  ${json(p.perguntas)},\n  ${json(COTAS)},\n  5, 'Grande ABC', 'encerrada', false,\n` +
    `  (select created_by from surveys where created_by is not null order by created_at limit 1)\n` +
    `where not exists (select 1 from surveys where title = ${q(p.titulo)});`
  ),
  "",
  "commit;",
  "",
  "-- Conferência:",
  "select city, receita, despesa, as_of from public_accounts order by receita desc;",
  "select title, city, status, jsonb_array_length(questions) as perguntas from surveys where city = 'Grande ABC' order by created_at;",
  "",
].join("\n");

fs.writeFileSync(new URL("./atualizar-supabase.sql", import.meta.url), sql);
for (const p of pesquisas) console.log(`${p.perguntas.length} perguntas — ${p.titulo}`);
console.log("OK — pesquisas/atualizar-supabase.sql");
