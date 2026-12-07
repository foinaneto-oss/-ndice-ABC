// Renderiza as telas de story (src/stories.js) em saida/stories/<dia>/<n>-<tela>.png
// Uso: node renderizar-stories.mjs [filtro]
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { getCompositions, renderStill, openBrowser } from "@remotion/renderer";

const filtro = process.argv[2];
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.js") });
const browser = await openBrowser("chrome");
const comps = (await getCompositions(serveUrl, { puppeteerInstance: browser })).filter((c) => /^Story-\d\d-\d\d-/.test(c.id) && (!filtro || c.id.includes(filtro)));
for (const comp of comps) {
  const [, dia, arquivo] = comp.id.match(/^Story-(\d\d-\d\d)-(.+)$/);
  const pasta = path.resolve("saida", "stories", dia);
  fs.mkdirSync(pasta, { recursive: true });
  const saida = path.join(pasta, `${arquivo}.png`);
  await renderStill({ composition: comp, serveUrl, output: saida, puppeteerInstance: browser });
  console.log("✓", path.relative(process.cwd(), saida));
}
await browser.close({ silent: true });
