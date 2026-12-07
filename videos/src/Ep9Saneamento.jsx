import React from "react";
import { AbsoluteFill, interpolateColors, spring, useCurrentFrame } from "remotion";
import dados from "../dados/abc.json";
import md from "../dados/desigualdade.json";
import { COR, FONTE } from "./tema.js";
import { Fundo, Cabecalho, Rodape, NumeroGrande, Mapa, Encerramento, FaixasDeAudio, Legendas, Cena, Transicoes, anima, caixaDaCidade, misturaCaixa } from "./componentes.jsx";
import { roteiroEp9, pastaEp9, umDecimal } from "./roteiros.js";
import { calcularTempos, porId } from "./tempo.js";

// Episódio 9 — saneamento (SINISA/Ministério das Cidades, via Mapa da Desigualdade 2026).
export const calcularTemposEp9 = calcularTempos(pastaEp9, () => roteiroEp9(md));
export const DURACAO_MINIMA_EP9 = roteiroEp9(md).reduce((s, c) => s + c.minimo, 0);

const cidades = dados.cidades.map((c) => ({ ...c, ...md.cidades[c.nome] }));
const sa = cidades.find((c) => c.nome === "Santo André");
const rgs = cidades.find((c) => c.nome === "Rio Grande da Serra");
const rp = cidades.find((c) => c.nome === "Ribeirão Pires");
const porEsgoto = [...cidades].sort((a, b) => b.esgoto - a.esgoto);
const porAgua = [...cidades].sort((a, b) => b.agua - a.agua);
const MEDIA = md.saneamento.esgoto.media;
const MEDIA_AGUA = md.saneamento.agua.media;
const maxM = Math.max(...cidades.map((c) => c.esgoto));
const minM = Math.min(...cidades.map((c) => c.esgoto));
const pct = (v) => (v >= 99.95 ? "100%" : `${umDecimal(v)}%`);

const CAMERA_TODO = [0, 0, dados.mapa.largura, dados.mapa.altura];
const corMort = (t) => interpolateColors(t, [0, 1], ["#1C3A5E", COR.vermelho]);
const taxa = (v) => umDecimal(v);

// "1 em cada 4": quatro bonecos, um em vermelho (sem esgoto)
function Pessoas() {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 540, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 44 }}>
      {Array.from({ length: 4 }).map((_, i) => {
        const s = spring({ frame: f - 6 - i * 6, fps: 30, config: { damping: 14 } });
        const vermelho = i === 3 && f > 50;
        const cor = vermelho ? COR.vermelho : COR.azulClaro;
        return (
          <svg key={i} width={150} height={280} viewBox="0 0 120 230" style={{ opacity: s, transform: `translateY(${(1 - s) * 50}px) scale(${vermelho ? 1 + 0.08 * anima(f, 50, 62) : 1})` }}>
            <circle cx="60" cy="40" r="34" fill={cor} />
            <path d="M10 230 V130 a50 50 0 0 1 100 0 V230 Z" fill={cor} />
          </svg>
        );
      })}
    </div>
  );
}

function Barras({ titulo, subtitulo, lista, campo, base = 0, teto, media, rotuloMedia, formato, corDe }) {
  const larg = (v) => Math.max(0, (v - base) / (teto - base)) * 100;
  const f = useCurrentFrame();
  const aparece = anima(f, 60, 80);
  return (
    <div style={{ position: "absolute", top: 400, left: 60, right: 140 }}>
      <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 64, color: "#fff", marginBottom: 12, opacity: anima(f, 0, 15) }}>{titulo}</div>
      <div style={{ fontFamily: FONTE.texto, fontSize: 28, color: COR.textoSuave, marginBottom: 18, opacity: anima(f, 5, 20) }}>{subtitulo}</div>
      <div style={{ marginBottom: 26, fontFamily: FONTE.numero, fontSize: 26, color: "rgba(255,255,255,.75)", opacity: aparece }}>
        <span style={{ borderLeft: "3px dashed rgba(255,255,255,.6)", marginRight: 12 }} />
        {rotuloMedia}: {formato(media)}
      </div>
      {lista.map((c, i) => {
        const p = anima(f, 12 + i * 8, 45 + i * 8);
        return (
          <div key={c.nome} style={{ marginBottom: 12, opacity: anima(f, 8 + i * 8, 20 + i * 8) }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 34, color: "#fff", marginBottom: 8 }}>
              <span>{c.curto}</span>
              <span style={{ fontFamily: FONTE.numero }}>{formato(base + (c[campo] - base) * p)}</span>
            </div>
            <div style={{ position: "relative", height: 30, background: "rgba(255,255,255,.07)" }}>
              <div style={{ height: "100%", width: `${larg(c[campo]) * p}%`, background: corDe(c) }} />
              <div style={{ position: "absolute", top: -6, bottom: -6, left: `${larg(media)}%`, borderLeft: "3px dashed rgba(255,255,255,.55)", opacity: aparece }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Ep9Saneamento({ cenas }) {
  const frame = useCurrentFrame();
  const C = porId(cenas);

  // Câmera: tudo → Santo André (100%) → Rio Grande da Serra (menor cobertura)
  let camera = misturaCaixa(CAMERA_TODO, caixaDaCidade(sa, 0.9), anima(frame, C.topo.inicio + 10, C.topo.inicio + 45));
  camera = misturaCaixa(camera, caixaDaCidade(rgs, 0.9), anima(frame, C.fim.inicio + 5, C.fim.inicio + 40));

  const mapaVisivel = anima(frame, C.topo.inicio - 15, C.topo.inicio + 5) * (1 - anima(frame, C.ranking.inicio, C.ranking.inicio + 20));
  const calor = anima(frame, C.topo.inicio, C.topo.inicio + 30);
  const foco = frame >= C.topo.inicio + 10 && frame < C.ranking.inicio ? (frame < C.fim.inicio + 5 ? sa : rgs) : null;

  const estado = (original, i) => {
    const c = cidades.find((x) => x.nome === original.nome);
    const destaque = foco?.nome === c.nome;
    const t = (maxM - c.esgoto) / (maxM - minM);
    return {
      desenho: anima(frame, C.topo.inicio - 15 + i * 4, C.topo.inicio + 5 + i * 4),
      preenchimento: destaque && c.nome === sa.nome ? COR.dourado : corMort(t * calor),
      contorno: destaque ? (c === sa ? COR.douradoClaro : COR.vermelho) : "rgba(231,212,164,.8)",
      destaque,
      rotulo: foco && !destaque ? 0.35 : 1,
    };
  };

  return (
    <AbsoluteFill>
      <Fundo />
      <FaixasDeAudio cenas={cenas} extras={{ abertura: [["pop", 50]], agua: [["barras", 12]] }} />

      <Cena c={C.abertura}><Pessoas /></Cena>

      {mapaVisivel > 0 && <Mapa dados={dados} camera={camera} estado={estado} opacidade={mapaVisivel} topo={340} />}

      <Cena c={C.topo}>
        <NumeroGrande valor={sa.esgoto} formato={pct} inicio={Math.max(20, C.topo.quadroDestaque - 6)} duracao={30} rotulo="da população com coleta de esgoto" cor={COR.douradoClaro} topo={1000} />
      </Cena>
      <Cena c={C.fim}>
        <NumeroGrande valor={rgs.esgoto} formato={pct} inicio={Math.max(20, C.fim.quadroDestaque - 6)} duracao={30} rotulo="da população com coleta de esgoto" topo={1000} />
      </Cena>
      <Cena c={C.ranking}>
        <Barras titulo="Coleta de esgoto" subtitulo="% da população atendida · 2023 · escala a partir de 50%" lista={porEsgoto} campo="esgoto" base={50} teto={100} media={MEDIA} rotuloMedia="média da Grande SP" formato={pct}
          corDe={(c) => (c.esgoto >= 100 ? COR.dourado : c.esgoto < MEDIA ? COR.vermelho : COR.azulClaro)} />
      </Cena>
      <Cena c={C.agua}>
        <Barras titulo="Água encanada" subtitulo="% da população atendida · 2024 · escala a partir de 80%" lista={porAgua} campo="agua" base={80} teto={100} media={MEDIA_AGUA} rotuloMedia="média da Grande SP" formato={pct}
          corDe={(c) => (c.agua >= 100 ? COR.dourado : c.agua < MEDIA_AGUA ? COR.vermelho : COR.azulClaro)} />
      </Cena>
      <Cena c={C.encerramento}>
        <Encerramento chamada="Qual tema você quer no próximo?" frameLocal={frame - C.encerramento.inicio} />
      </Cena>

      {frame < C.encerramento.inicio && <Cabecalho episodio="EP. 9" />}
      <Transicoes cenas={cenas} />
      <Legendas cenas={cenas} />

      <Rodape texto="Fonte: SINISA/Ministério das Cidades, 2023 (esgoto) e 2024 (água) · via Mapa da Desigualdade 2026 (Rede Nossa São Paulo e Instituto Cidades Sustentáveis)" />
    </AbsoluteFill>
  );
}
