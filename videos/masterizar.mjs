// Deixa o volume de todos os vídeos de saida/ no padrão do Instagram/Reels (-14 LUFS),
// sem mexer na imagem. Uso: npm run masterizar        → todos
//                         npm run masterizar -- ep2 → só os que tiverem "ep2" no nome
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";

const filtro = process.argv[2];
const pasta = new URL("./saida/", import.meta.url).pathname;
for (const nome of fs.readdirSync(pasta).filter((n) => n.endsWith(".mp4") && (!filtro || n.includes(filtro)))) {
  const arquivo = pasta + nome;
  const temp = pasta + ".tmp-" + nome;
  // 1ª passada mede, 2ª aplica (loudnorm em duas passadas fica mais preciso)
  const medicao = spawnSync("ffmpeg", ["-hide_banner", "-i", arquivo, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const m = JSON.parse(medicao.slice(medicao.lastIndexOf("{"), medicao.lastIndexOf("}") + 1));
  const filtroAudio = `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", arquivo, "-c:v", "copy", "-af", filtroAudio, "-ar", "48000", "-c:a", "aac", "-b:a", "192k", temp]);
  fs.renameSync(temp, arquivo);
  console.log(`  ${nome} (era ${m.input_i} LUFS) → -14 LUFS`);
}
