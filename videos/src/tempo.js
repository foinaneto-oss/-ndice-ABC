import { getStaticFiles, staticFile } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { FPS } from "./tema.js";
import { EXTENSOES_AUDIO, nomeArquivoCena } from "./roteiros.js";

const FOLGA = 3; // respiro mínimo entre uma fala e outra (a pausa natural já vem no próprio áudio)

// Antes de renderizar, mede a narração de cada cena e calcula quando cada uma começa.
// Assim o vídeo se ajusta sozinho à voz — seja a provisória, seja a sua gravação.
export function calcularTempos(pastaDe, roteiroDe) {
  return async ({ props }) => {
    const pasta = pastaDe(props);
    const roteiro = roteiroDe(props);
    const arquivos = new Set(getStaticFiles().map((f) => f.name));

    const audios = await Promise.all(
      roteiro.map(async (cena, i) => {
        const base = `${pasta}/${nomeArquivoCena(i, cena)}`;
        const arquivo = EXTENSOES_AUDIO.map((ext) => `${base}.${ext}`).find((n) => arquivos.has(n));
        if (!arquivo) return null;
        return { arquivo, quadros: Math.ceil((await getAudioDurationInSeconds(staticFile(arquivo))) * FPS) };
      })
    );

    let inicio = 0;
    const cenas = roteiro.map((cena, i) => {
      const audio = audios[i];
      const duracao = audio ? Math.max(audio.quadros + FOLGA, cena.segurar || 0) : cena.minimo;
      const resultado = {
        ...cena,
        inicio,
        duracao,
        audio: audio?.arquivo || null,
        // a legenda avança no ritmo da fala (ou em 85% da cena, sem narração)
        quadrosFala: audio ? audio.quadros : Math.round(duracao * 0.85),
      };
      // quadro (dentro da cena) em que o número é dito — é quando ele aparece na tela
      resultado.quadroDestaque = Math.round((cena.destaque || 0) * resultado.quadrosFala);
      inicio += duracao;
      return resultado;
    });

    return { durationInFrames: inicio, props: { ...props, cenas } };
  };
}

export const porId = (cenas) => Object.fromEntries(cenas.map((c) => [c.id, c]));
