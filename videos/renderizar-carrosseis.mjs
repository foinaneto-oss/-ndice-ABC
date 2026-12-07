// Renderiza os slides de cada carrossel (src/Carrossel.jsx) em saida/carrossel-<nome>/NN.png.
// Uso: npm run render:carrosseis              → todos
//      npm run render:carrosseis -- ranking   → só os que tiverem "ranking" no nome
// Faz o bundle uma vez só e renderiza cada slide com o mesmo navegador.
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { getCompositions, renderStill, openBrowser } from "@remotion/renderer";

const filtro = process.argv[2];
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.js") });
const browser = await openBrowser("chrome");
const comps = (await getCompositions(serveUrl, { puppeteerInstance: browser })).filter(
  (c) => c.id.startsWith("Carrossel-") && (!filtro || c.id.includes(filtro))
);

for (const comp of comps) {
  const [, nome, n] = comp.id.match(/^Carrossel-(.+)-(\d+)$/);
  const pasta = path.resolve("saida", `carrossel-${nome}`);
  fs.mkdirSync(pasta, { recursive: true });
  const saida = path.join(pasta, `${n}.png`);
  await renderStill({ composition: comp, serveUrl, output: saida, puppeteerInstance: browser });
  console.log("✓", path.relative(process.cwd(), saida));
}
await browser.close({ silent: true });
