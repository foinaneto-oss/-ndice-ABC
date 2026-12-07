import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";

const SITE = "https://www.indiceabc.com.br";

// Título e descrição de cada página fixa. Depois do build, cada uma ganha o
// próprio HTML (ex.: dist/sobre/index.html) já com título, descrição e endereço
// oficial — assim o Google e a prévia do WhatsApp veem isso sem rodar o JavaScript.
const PAGINAS = [
  { path: "/", title: "Índice ABC — Instituto Índice e Desenvolvimento do ABC", description: "Pesquisas de opinião, contas públicas das prefeituras e índices das 7 cidades do Grande ABC Paulista, conferidos na fonte." },
  { path: "/pesquisas", title: "Pesquisas · Índice ABC", description: "Pesquisas em andamento e resultados já publicados pelo Instituto Índice e Desenvolvimento do ABC." },
  { path: "/contas-publicas", title: "Contas Públicas · Índice ABC", description: "Receita e despesa das 7 prefeituras do Grande ABC, com base em dados do TCE-SP." },
  { path: "/indices", title: "Índices · Índice ABC", description: "Compilação de índices e pesquisas de outras instituições sobre as cidades do Grande ABC." },
  { path: "/radar", title: "Radar dos Diários · Índice ABC", description: "Contratos, aditamentos e dispensas de licitação publicados nos diários oficiais do Grande ABC." },
  { path: "/sobre", title: "Sobre · Índice ABC", description: "Conheça a missão, a metodologia e a natureza jurídica do Instituto Índice e Desenvolvimento do ABC." },
  { path: "/parceiros", title: "Parceiros · Índice ABC", description: "Empresas e comércios parceiros do programa de pontos do Índice ABC." },
  { path: "/pontos", title: "Meus pontos · Índice ABC", description: "Confira seu saldo de pontos ganhos ao responder as pesquisas do Índice ABC." },
  { path: "/privacidade", title: "Política de Privacidade · Índice ABC", description: "Como o Instituto Índice e Desenvolvimento do ABC trata os dados pessoais coletados em pesquisas e cadastros." },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function comMeta(html, { path: p, title, description }) {
  const url = `${SITE}${p === "/" ? "/" : p}`;
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*"/, `$1${esc(description)}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(title)}"`)
    .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(description)}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`)
    .replace("</head>", `  <link rel="canonical" href="${url}" />\n  </head>`);
}

function paginasEstaticas() {
  let outDir = "dist";
  return {
    name: "paginas-estaticas",
    apply: "build",
    configResolved(c) { outDir = c.build.outDir; },
    closeBundle() {
      const base = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
      // app.html: cópia sem endereço oficial, usada pelas páginas de cada pesquisa
      // (/pesquisa/… e /resultados/…), que definem o próprio endereço ao carregar.
      fs.writeFileSync(path.join(outDir, "app.html"), base);
      for (const pg of PAGINAS) {
        const destino = pg.path === "/" ? path.join(outDir, "index.html") : path.join(outDir, pg.path.slice(1), "index.html");
        fs.mkdirSync(path.dirname(destino), { recursive: true });
        fs.writeFileSync(destino, comMeta(base, pg));
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), paginasEstaticas()],
});
