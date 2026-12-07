// Renderiza os vídeos de contagem e de duelo (src/contagens.js e src/duelos.js) em saida/<saida>.mp4 + capa .png e masteriza o áudio.
// Uso: npm run render:contagens                    → todos
//      npm run render:contagens -- transito        → só os que tiverem "transito" no nome
//      npm run render:contagens -- transito --previa <pasta>  → só imagens de cada fase (pra conferir)
import path from "node:path";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { getCompositions, renderStill, renderMedia, openBrowser } from "@remotion/renderer";
import { montarContagens } from "./src/contagens.js";
import { montarDuelos } from "./src/duelos.js";
import { HISTORIAS } from "./src/historias-eleicoes.js";

const args = process.argv.slice(2);
const iPrevia = args.indexOf("--previa");
const previa = iPrevia >= 0 ? path.resolve(args[iPrevia + 1]) : null;
const filtro = args.find((a, i) => !a.startsWith("--") && (iPrevia < 0 || i !== iPrevia + 1));
const ler = (n) => JSON.parse(fs.readFileSync(`dados/${n}.json`, "utf8"));
const bases = [ler("abc"), ler("desigualdade"), ler("desigualdade-extra")];
const CONFIGS = { Contagem: montarContagens(...bases), Duelo: montarDuelos(...bases), Historia: HISTORIAS };

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.js") });
const browser = await openBrowser("chrome");
const comps = (await getCompositions(serveUrl, { puppeteerInstance: browser })).filter((c) => /^(Contagem|Duelo|Historia)-/.test(c.id) && (!filtro || c.id.includes(filtro)));

for (const comp of comps) {
  const [, tipo, nome] = comp.id.match(/^(Contagem|Duelo|Historia)-(.+)$/);
  const cfg = CONFIGS[tipo][nome];
  const C = Object.fromEntries(comp.props.cenas.map((c) => [c.id, c]));
  const capa = C.abertura.inicio + Math.round(C.abertura.duracao * 0.8);
  if (previa) {
    fs.mkdirSync(previa, { recursive: true });
    // um quadro perto do fim de cada cena
    const quadros = Object.fromEntries(comp.props.cenas.map((c, i) => [`${String(i).padStart(2, "0")}-${c.id}`, c.inicio + Math.round(c.duracao * 0.9)]));
    for (const [k, q] of Object.entries(quadros)) await renderStill({ composition: comp, serveUrl, frame: q, output: path.join(previa, `${nome}-${k}.png`), puppeteerInstance: browser });
    console.log("✓ prévia", nome, `${(comp.durationInFrames / 30).toFixed(1)}s`);
    continue;
  }
  const mp4 = path.resolve("saida", `${cfg.saida}.mp4`);
  await renderMedia({ composition: comp, serveUrl, codec: "h264", outputLocation: mp4, puppeteerInstance: browser });
  await renderStill({ composition: comp, serveUrl, frame: capa, output: path.resolve("saida", `capa-${cfg.saida}.png`), puppeteerInstance: browser });
  execFileSync("node", ["masterizar.mjs", cfg.saida], { stdio: "inherit" });
  console.log("✓", path.relative(process.cwd(), mp4), `${(comp.durationInFrames / 30).toFixed(1)}s`);
}
await browser.close({ silent: true });
