import React from "react";
import { AbsoluteFill, Sequence, interpolateColors, spring, useCurrentFrame } from "remotion";
import dados from "../dados/abc.json";
import md from "../dados/desigualdade.json";
import { COR, FONTE } from "./tema.js";
import { Fundo, Cabecalho, Rodape, NumeroGrande, Mapa, Encerramento, FaixasDeAudio, Legendas, Cena, Transicoes, anima, caixaDaCidade, misturaCaixa } from "./componentes.jsx";
import { roteiroEp3, pastaEp3, umDecimal } from "./roteiros.js";
import { calcularTempos, porId } from "./tempo.js";

// Episódio 3 — desemprego no ABC (IBGE, Censo 2022, via Mapa da Desigualdade 2026).
export const calcularTemposEp3 = calcularTempos(pastaEp3, () => roteiroEp3(md));
export const DURACAO_MINIMA_EP3 = roteiroEp3(md).reduce((s, c) => s + c.minimo, 0);

const cidades = dados.cidades.map((c) => ({ ...c, ...md.cidades[c.nome] }));
const rp = cidades.find((c) => c.nome === "Ribeirão Pires");
const scs = cidades.find((c) => c.nome === "São Caetano do Sul");
const porDesemprego = [...cidades].sort((a, b) => a.desemprego - b.desemprego);
const MEDIA = md.desemprego.geral.media;
const maxJovens = Math.max(...cidades.map((c) => c.desempregoJovens));
const minJovens = Math.min(...cidades.map((c) => c.desempregoJovens));

const CAMERA_TODO = [0, 0, dados.mapa.largura, dados.mapa.altura];
const corDesemprego = (t) => interpolateColors(t, [0, 1], ["#1C3A5E", COR.vermelho]);
const pct = () => (v) => `${umDecimal(v)}%`;

// "1 em cada 6": seis bonecos, um em vermelho
function Pessoas() {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 34 }}>
      {Array.from({ length: 6 }).map((_, i) => {
        const s = spring({ frame: f - 6 - i * 5, fps: 30, config: { damping: 14 } });
        const vermelho = i === 5 && f > 50;
        const cor = vermelho ? COR.vermelho : COR.azulClaro;
        return (
          <svg key={i} width={120} height={230} viewBox="0 0 120 230" style={{ opacity: s, transform: `translateY(${(1 - s) * 50}px) scale(${vermelho ? 1 + 0.08 * anima(f, 50, 62) : 1})` }}>
            <circle cx="60" cy="40" r="34" fill={cor} />
            <path d="M10 230 V130 a50 50 0 0 1 100 0 V230 Z" fill={cor} />
          </svg>
        );
      })}
    </div>
  );
}

function RankingDesemprego() {
  const f = useCurrentFrame();
  const TETO = 10;
  return (
    <div style={{ position: "absolute", top: 400, left: 60, right: 140 }}>
      <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 64, color: "#fff", marginBottom: 12, opacity: anima(f, 0, 15) }}>Desemprego no ABC</div>
      <div style={{ fontFamily: FONTE.texto, fontSize: 28, color: COR.textoSuave, marginBottom: 40, opacity: anima(f, 5, 20) }}>Taxa de desocupação, 14 anos ou mais · Censo 2022</div>
      {porDesemprego.map((c, i) => {
        const p = anima(f, 12 + i * 8, 45 + i * 8);
        const cor = c === scs ? COR.dourado : c.desemprego >= 2 * scs.desemprego ? COR.vermelho : COR.azulClaro;
        return (
          <div key={c.nome} style={{ marginBottom: 18, opacity: anima(f, 8 + i * 8, 20 + i * 8) }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 34, color: "#fff", marginBottom: 8 }}>
              <span>{c.curto}</span>
              <span style={{ fontFamily: FONTE.numero }}>{umDecimal(c.desemprego * p)}%</span>
            </div>
            <div style={{ position: "relative", height: 30, background: "rgba(255,255,255,.07)" }}>
              <div style={{ height: "100%", width: `${(c.desemprego / TETO) * 100 * p}%`, background: cor }} />
              <div style={{ position: "absolute", top: -6, bottom: -6, left: `${(MEDIA / TETO) * 100}%`, borderLeft: "3px dashed rgba(255,255,255,.55)", opacity: anima(f, 60, 80) }} />
            </div>
          </div>
        );
      })}
      <div style={{ fontFamily: FONTE.numero, fontSize: 26, color: "rgba(255,255,255,.7)", marginLeft: `${(MEDIA / TETO) * 100}%`, transform: "translateX(-50%)", display: "inline-block", opacity: anima(f, 60, 80), whiteSpace: "nowrap" }}>
        média da Grande SP: {umDecimal(MEDIA)}%
      </div>
    </div>
  );
}

// Duas posições de Ribeirão Pires: no ranking geral e no desemprego
function Contraste() {
  const f = useCurrentFrame();
  const bloco = (atraso, pos, titulo, cor) => {
    const s = spring({ frame: f - atraso, fps: 30, config: { damping: 15 } });
    return (
      <div style={{ flex: 1, background: "rgba(255,255,255,.05)", borderTop: `8px solid ${cor}`, padding: "40px 30px", opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
        <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 170, color: cor, lineHeight: 1 }}>{pos}º</div>
        <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: 34, color: "#fff", marginTop: 20, lineHeight: 1.25 }}>{titulo}</div>
        <div style={{ fontFamily: FONTE.texto, fontSize: 26, color: COR.textoSuave, marginTop: 10 }}>entre {md.municipios} cidades</div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", top: 420, left: 60, right: 140 }}>
      <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 72, color: "#fff", marginBottom: 50, opacity: anima(f, 0, 15) }}>Ribeirão Pires</div>
      <div style={{ display: "flex", gap: 30 }}>
        {bloco(10, rp.rankingGeral, "no ranking geral da desigualdade", COR.dourado)}
        {bloco(55, rp.desempregoPos, "no desemprego", COR.vermelho)}
      </div>
    </div>
  );
}

export function Ep3Desemprego({ cenas }) {
  const frame = useCurrentFrame();
  const C = porId(cenas);

  // Câmera: tudo → Ribeirão Pires (jovens) → São Caetano (menor desemprego)
  let camera = misturaCaixa(CAMERA_TODO, caixaDaCidade(rp, 0.6), anima(frame, C.jovens.inicio + 10, C.jovens.inicio + 45));
  camera = misturaCaixa(camera, caixaDaCidade(scs, 0.9), anima(frame, C.topo.inicio + 5, C.topo.inicio + 40));

  const mapaVisivel = anima(frame, C.jovens.inicio - 15, C.jovens.inicio + 5) * (1 - anima(frame, C.ranking.inicio, C.ranking.inicio + 20));
  const calor = anima(frame, C.jovens.inicio + 10, C.jovens.inicio + 40) * (1 - anima(frame, C.topo.inicio, C.topo.inicio + 20));
  const foco = frame >= C.jovens.inicio + 10 && frame < C.ranking.inicio ? (frame < C.topo.inicio + 5 ? rp : scs) : null;

  const estado = (original, i) => {
    const c = cidades.find((x) => x.nome === original.nome);
    const destaque = foco?.nome === c.nome;
    const t = (c.desempregoJovens - minJovens) / (maxJovens - minJovens);
    return {
      desenho: anima(frame, C.jovens.inicio - 15 + i * 4, C.jovens.inicio + 5 + i * 4),
      preenchimento: calor > 0.01 ? corDesemprego(t * calor) : destaque ? (c.nome === scs.nome ? "#5B4A26" : "#4A2420") : "#1C3A5E",
      contorno: destaque ? (c.nome === scs.nome ? COR.douradoClaro : COR.vermelho) : "rgba(231,212,164,.8)",
      destaque,
      rotulo: foco && !destaque ? 0.35 : 1,
    };
  };

  return (
    <AbsoluteFill>
      <Fundo />
      <FaixasDeAudio cenas={cenas} extras={{ abertura: [["pop", 50]], contraste: [["pop", 10], ["impacto", 55]] }} />

      <Cena c={C.abertura}>
        <Pessoas />
      </Cena>

      {mapaVisivel > 0 && <Mapa dados={dados} camera={camera} estado={estado} opacidade={mapaVisivel} topo={340} />}

      <Cena c={C.jovens}>
        <NumeroGrande valor={rp.desempregoJovens} formato={pct()} inicio={Math.max(20, C.jovens.quadroDestaque - 6)} duracao={30} rotulo="desemprego de 14 a 29 anos" topo={1000} />
      </Cena>
      <Cena c={C.topo}>
        <NumeroGrande valor={scs.desemprego} formato={pct()} inicio={Math.max(20, C.topo.quadroDestaque - 6)} duracao={30} rotulo="desemprego geral" cor={COR.douradoClaro} topo={1000} />
      </Cena>
      <Cena c={C.ranking}>
        <RankingDesemprego />
      </Cena>
      <Cena c={C.contraste}>
        <Contraste />
      </Cena>
      <Cena c={C.encerramento}>
        <Encerramento chamada="Qual tema você quer no próximo?" frameLocal={frame - C.encerramento.inicio} />
      </Cena>

      {frame < C.encerramento.inicio && <Cabecalho episodio="EP. 3" />}
      <Transicoes cenas={cenas} />
      <Legendas cenas={cenas} topoDe={(c) => (c.id === "abertura" ? 900 : 1270)} />

      <Rodape texto="Fonte: IBGE, Censo 2022 (taxa de desocupação) · via Mapa da Desigualdade 2026 da RMSP (Rede Nossa São Paulo e Instituto Cidades Sustentáveis)" />
    </AbsoluteFill>
  );
}
