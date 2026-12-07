// Peças da parceria Grande ABC News (src/Banners.jsx) → saida/parceria-grande-abc-news/
// Site: PNG 1x e 2x (+ JPG 1x se o PNG passar de 150 KB). Jornal: PNG em 300 dpi. Selo: PNG transparente.
import path from "node:path";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { getCompositions, renderStill, openBrowser } from "@remotion/renderer";

const pasta = path.resolve("saida", "parceria-grande-abc-news");
fs.mkdirSync(pasta, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.js") });
const browser = await openBrowser("chrome");
const comps = await getCompositions(serveUrl, { puppeteerInstance: browser });
for (const composition of comps.filter((c) => c.id.startsWith("Banner-"))) {
  const id = composition.id.slice(7);
  const dobro = id.includes("-site-");
  const out = path.join(pasta, `${id}.png`);
  await renderStill({ composition, serveUrl, output: out, puppeteerInstance: browser, imageFormat: "png" });
  if (dobro) {
    await renderStill({ composition, serveUrl, output: path.join(pasta, `${id}@2x.png`), puppeteerInstance: browser, imageFormat: "png", scale: 2 });
    if (fs.statSync(out).size > 150 * 1024) {
      execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", out, "-q:v", "3", out.replace(".png", ".jpg")]);
    }
  }
  console.log("✓", id, Math.round(fs.statSync(out).size / 1024), "KB");
}
await browser.close({ silent: true });
