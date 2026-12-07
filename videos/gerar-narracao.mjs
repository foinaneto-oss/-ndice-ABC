// Gera a narração provisória de cada cena e o roteiro de gravação.
// Duas vozes possíveis:
//   - ElevenLabs (voz de IA realista) — usada quando ELEVENLABS_API_KEY está no .env.local
//   - Mac (voz do sistema, robótica) — só pra testar o ritmo, sem custo
// Uma gravação sua (.m4a ou .mp3 com o mesmo nome) sempre passa na frente das duas.
//
// Uso: npm run narracao                         → todas as falas
//      npm run narracao -- --so ep1             → só as pastas com "ep1" no nome (economiza créditos)
//      npm run narracao -- --listar-vozes       → mostra as vozes da sua conta ElevenLabs
//      npm run narracao -- --motor mac --voz Luciana
import { execFileSync } from "node:child_process";
import { montarContagens, VOZ_FEMININA } from "./src/contagens.js";
import { montarDuelos } from "./src/duelos.js";
import { HISTORIAS, VOZ_ELEICOES } from "./src/historias-eleicoes.js";
import fs from "node:fs";
import { roteiroEp1, roteiroEp2, pastaEp2, roteiroEp3, pastaEp3, roteiroEp4, pastaEp4, roteiroEp5, pastaEp5, roteiroEp6, pastaEp6, roteiroEp7, pastaEp7, roteiroEp8, pastaEp8, roteiroEp9, pastaEp9, roteiroCidade, pastaEp1, pastaCidade, nomeArquivoCena, EXTENSOES_AUDIO } from "./src/roteiros.js";

const dados = JSON.parse(fs.readFileSync(new URL("./dados/abc.json", import.meta.url), "utf8"));
const arg = (nome, padrao) => {
  const i = process.argv.indexOf(`--${nome}`);
  if (i === -1) return padrao;
  const valor = process.argv[i + 1];
  return valor && !valor.startsWith("--") ? valor : true;
};

// Chaves no mesmo .env.local do site (na pasta de cima) — esse arquivo não vai pro GitHub
const env = Object.fromEntries(
  fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split("\n")
    .filter((l) => l.includes("="))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")];
    })
);
const CHAVE = env.ELEVENLABS_API_KEY;
const motor = arg("motor", CHAVE ? "elevenlabs" : "mac");
const voz = arg("voz", motor === "elevenlabs" ? env.ELEVENLABS_VOICE_ID : "Luciana");
const filtro = arg("so", null);

async function elevenlabs(caminho, opcoes = {}) {
  const res = await fetch(`https://api.elevenlabs.io${caminho}`, {
    ...opcoes,
    headers: { "xi-api-key": CHAVE, "Content-Type": "application/json", ...opcoes.headers },
  });
  if (!res.ok) throw new Error(`ElevenLabs respondeu ${res.status}: ${await res.text()}`);
  return res;
}

if (arg("listar-vozes", false)) {
  if (!CHAVE) throw new Error("Coloque ELEVENLABS_API_KEY no arquivo .env.local primeiro.");
  const { voices } = await (await elevenlabs("/v1/voices")).json();
  for (const v of voices) {
    const sotaque = [v.labels?.accent, v.labels?.language].filter(Boolean).join(", ");
    console.log(`${v.voice_id}  ${v.name}${sotaque ? `  (${sotaque})` : ""}`);
  }
  console.log("\nCopie o código da voz escolhida para ELEVENLABS_VOICE_ID no .env.local.");
  process.exit(0);
}

if (motor === "elevenlabs" && !voz) {
  throw new Error("Falta ELEVENLABS_VOICE_ID no .env.local. Rode `npm run narracao -- --listar-vozes` para ver as opções.");
}

// A ElevenLabs devolve o áudio "cru" (PCM 16 bits, 24 kHz); aqui ele ganha o cabeçalho de arquivo WAV
function pcmParaWav(amostras, taxa = 24000) {
  const pcm = Buffer.from(amostras.buffer, amostras.byteOffset, amostras.byteLength);
  const cab = Buffer.alloc(44);
  cab.write("RIFF", 0);
  cab.writeUInt32LE(36 + pcm.length, 4);
  cab.write("WAVEfmt ", 8);
  cab.writeUInt32LE(16, 16);
  cab.writeUInt16LE(1, 20); // PCM
  cab.writeUInt16LE(1, 22); // mono
  cab.writeUInt32LE(taxa, 24);
  cab.writeUInt32LE(taxa * 2, 28);
  cab.writeUInt16LE(2, 32);
  cab.writeUInt16LE(16, 34);
  cab.write("data", 36);
  cab.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([cab, pcm]);
}

function falarMac(texto, destino) {
  execFileSync("say", ["-v", voz, "-r", String(arg("velocidade", "190")), "--file-format=WAVE", "--data-format=LEI16@24000", "-o", destino, texto]);
}

// Tira o silêncio do começo e do fim de um trecho de áudio (amostras de 16 bits), deixando uma folga curtinha
function aparar(amostras, taxa = 24000, limite = 400, folga = 0.04) {
  let ini = 0;
  let fim = amostras.length - 1;
  while (ini < fim && Math.abs(amostras[ini]) < limite) ini++;
  while (fim > ini && Math.abs(amostras[fim]) < limite) fim--;
  const margem = Math.round(folga * taxa);
  return amostras.subarray(Math.max(0, ini - margem), Math.min(amostras.length, fim + margem + 1));
}

// ElevenLabs: o episódio inteiro é narrado de uma vez só (entonação contínua, sem cara de frases soltas)
// e depois cortado em um arquivo por cena, usando o tempo de cada letra que a API devolve.
async function narrarEpisodioElevenLabs(falas, vozEp = voz) {
  const texto = falas.join(" ");
  const res = await elevenlabs(`/v1/text-to-speech/${vozEp}/with-timestamps?output_format=pcm_24000`, {
    method: "POST",
    body: JSON.stringify({
      text: texto,
      model_id: env.ELEVENLABS_MODEL || "eleven_multilingual_v2",
      language_code: "pt",
      voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true, speed: 1.05 },
    }),
  });
  const { audio_base64, alignment } = await res.json();
  if (alignment.characters.join("") !== texto) throw new Error("A ElevenLabs devolveu um alinhamento diferente do texto enviado.");

  const pcm = Buffer.from(audio_base64, "base64");
  const amostras = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.length / 2));
  const taxa = 24000;

  // onde começa e termina cada frase dentro do texto completo
  let pos = 0;
  const limites = falas.map((f) => {
    const ini = pos;
    pos += f.length + 1;
    return { inicio: alignment.character_start_times_seconds[ini], fim: alignment.character_end_times_seconds[ini + f.length - 1] };
  });
  // corta no meio do silêncio entre uma frase e a seguinte
  const cortes = [0, ...limites.slice(1).map((l, i) => (limites[i].fim + l.inicio) / 2), amostras.length / taxa];
  return falas.map((_, i) => aparar(amostras.subarray(Math.round(cortes[i] * taxa), Math.round(cortes[i + 1] * taxa)), taxa));
}

const episodios = [
  { titulo: "Episódio 1 — Receita por morador", pasta: pastaEp1(), roteiro: roteiroEp1(dados) },
  { titulo: "Episódio 3 — Desemprego", pasta: pastaEp3(), roteiro: roteiroEp3(JSON.parse(fs.readFileSync(new URL("./dados/desigualdade.json", import.meta.url), "utf8"))) },
  { titulo: "Episódio 4 — Segurança", pasta: pastaEp4(), roteiro: roteiroEp4(JSON.parse(fs.readFileSync(new URL("./dados/desigualdade.json", import.meta.url), "utf8"))) },
  { titulo: "Episódio 5 — Educação", pasta: pastaEp5(), roteiro: roteiroEp5(JSON.parse(fs.readFileSync(new URL("./dados/desigualdade.json", import.meta.url), "utf8"))) },
  { titulo: "Episódio 6 — Saúde das crianças", pasta: pastaEp6(), roteiro: roteiroEp6(JSON.parse(fs.readFileSync(new URL("./dados/desigualdade.json", import.meta.url), "utf8"))) },
  { titulo: "Episódio 7 — Gravidez na adolescência", pasta: pastaEp7(), roteiro: roteiroEp7(JSON.parse(fs.readFileSync(new URL("./dados/desigualdade.json", import.meta.url), "utf8"))) },
  { titulo: "Episódio 8 — PIB por habitante", pasta: pastaEp8(), roteiro: roteiroEp8(JSON.parse(fs.readFileSync(new URL("./dados/desigualdade.json", import.meta.url), "utf8"))) },
  { titulo: "Episódio 9 — Saneamento", pasta: pastaEp9(), roteiro: roteiroEp9(JSON.parse(fs.readFileSync(new URL("./dados/desigualdade.json", import.meta.url), "utf8"))) },
  { titulo: "Episódio 2 — Desigualdade", pasta: pastaEp2(), roteiro: roteiroEp2(JSON.parse(fs.readFileSync(new URL("./dados/desigualdade.json", import.meta.url), "utf8"))) },
  ...Object.entries(montarContagens(...["abc", "desigualdade", "desigualdade-extra"].map((n) => JSON.parse(fs.readFileSync(new URL(`./dados/${n}.json`, import.meta.url), "utf8"))))).map(([nome, c]) => ({ titulo: `Contagem — ${nome}`, pasta: c.pasta, roteiro: c.roteiro, voz: VOZ_FEMININA })),
  ...Object.entries(montarDuelos(...["abc", "desigualdade", "desigualdade-extra"].map((n) => JSON.parse(fs.readFileSync(new URL(`./dados/${n}.json`, import.meta.url), "utf8"))))).map(([nome, c]) => ({ titulo: `Duelo — ${nome}`, pasta: c.pasta, roteiro: c.roteiro, voz: VOZ_FEMININA })),
  ...Object.entries(HISTORIAS).map(([nome, h]) => ({ titulo: `História — ${nome}`, pasta: h.pasta, roteiro: h.roteiro, voz: VOZ_ELEICOES })),
  ...dados.cidades.map((c) => ({ titulo: `Cidade — ${c.nome}`, pasta: pastaCidade(c.nome), roteiro: roteiroCidade(dados, c.nome) })),
];

// Lembra o que já foi gerado, pra não gastar créditos refazendo falas que não mudaram
const urlRegistro = new URL("./public/narracao/registro.json", import.meta.url);
const registro = fs.existsSync(urlRegistro) ? JSON.parse(fs.readFileSync(urlRegistro, "utf8")) : {};

const linhas = [
  "# Roteiro de gravação",
  "",
  "Grave cada frase num arquivo separado, com o nome indicado, e salve na pasta `public/` do projeto de vídeos",
  "(por exemplo `public/narracao/ep1/03-topo.m4a`). Pode ser .m4a (Gravador do iPhone) ou .mp3.",
  "Sua gravação passa na frente da voz provisória automaticamente. Depois é só renderizar de novo.",
  "",
  "Dicas: ambiente silencioso, celular a um palmo da boca, fale com energia e sem pausa no começo e no fim.",
  "",
];

let geradas = 0;
let iguais = 0;
let mantidas = 0;
const modelo = env.ELEVENLABS_MODEL || "eleven_multilingual_v2";
for (const ep of episodios) {
  const pasta = new URL(`./public/${ep.pasta}/`, import.meta.url);
  fs.mkdirSync(pasta, { recursive: true });
  linhas.push(`## ${ep.titulo}`, "");

  const cenas = ep.roteiro.map((cena, i) => {
    const base = nomeArquivoCena(i, cena);
    const propria = EXTENSOES_AUDIO.filter((e) => e !== "wav").some((e) => fs.existsSync(new URL(`${base}.${e}`, pasta)));
    linhas.push(`- \`${ep.pasta}/${base}\`${propria ? " ✅ gravado" : ""}: ${cena.texto}`);
    if (propria) mantidas++;
    return { base, fala: cena.fala || cena.texto, propria, destino: new URL(`${base}.wav`, pasta).pathname };
  });
  linhas.push("");

  const faltando = cenas.filter((c) => !c.propria);
  if (faltando.length === 0 || (filtro && !ep.pasta.includes(filtro))) continue;

  // Não gasta créditos se nada mudou desde a última vez
  const assinatura = `${motor}|${(motor === "elevenlabs" && ep.voz) || voz}|${modelo}|${cenas.map((c) => c.fala).join(" ")}`;
  if (registro[ep.pasta] === assinatura && faltando.every((c) => fs.existsSync(c.destino))) {
    iguais += faltando.length;
    continue;
  }

  process.stdout.write(`  ${ep.pasta}… `);
  if (motor === "elevenlabs") {
    const trechos = await narrarEpisodioElevenLabs(cenas.map((c) => c.fala), ep.voz || voz);
    cenas.forEach((c, i) => { if (!c.propria) fs.writeFileSync(c.destino, pcmParaWav(trechos[i])); });
  } else {
    faltando.forEach((c) => falarMac(c.fala, c.destino));
  }
  registro[ep.pasta] = assinatura;
  fs.writeFileSync(urlRegistro, JSON.stringify(registro, null, 1));
  console.log("ok");
  geradas += faltando.length;
}

fs.writeFileSync(new URL("./ROTEIRO-DE-GRAVACAO.md", import.meta.url), linhas.join("\n"));
const nomeMotor = motor === "elevenlabs" ? "ElevenLabs" : `voz ${voz} do Mac`;
console.log(`OK — ${geradas} falas geradas (${nomeMotor})${iguais ? `, ${iguais} já estavam prontas` : ""}${mantidas ? `, ${mantidas} gravações suas mantidas` : ""}.`);
console.log("Roteiro para gravar: ROTEIRO-DE-GRAVACAO.md");
