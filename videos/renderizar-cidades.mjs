// Renderiza o vídeo e a capa (imagem) de cada uma das 7 cidades em saida/.
// Uso: npm run render:cidades            → todas
//      npm run render:cidades -- diadema → só as que tiverem "diadema" no nome
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const dados = JSON.parse(fs.readFileSync(new URL("./dados/abc.json", import.meta.url), "utf8"));
const slug = (nome) => nome.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-");
const filtro = process.argv[2];

for (const c of dados.cidades) {
  const s = slug(c.nome);
  if (filtro && !s.includes(filtro)) continue;
  console.log(`\n▶ ${c.nome}`);
  execFileSync("npx", ["remotion", "render", "src/index.js", `Cidade-${s}`, `saida/cidade-${s}.mp4`], { stdio: "inherit" });
  // capa: quadro em que o nome da cidade já apareceu sobre o mapa
  execFileSync("npx", ["remotion", "still", "src/index.js", `Cidade-${s}`, `saida/capa-${s}.png`, "--frame=75"], { stdio: "inherit" });
}
