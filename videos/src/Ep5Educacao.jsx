import React from "react";
import { AbsoluteFill, interpolateColors, spring, useCurrentFrame } from "remotion";
import dados from "../dados/abc.json";
import md from "../dados/desigualdade.json";
import { COR, FONTE } from "./tema.js";
import { Fundo, Cabecalho, Rodape, NumeroGrande, Mapa, Encerramento, FaixasDeAudio, Legendas, Cena, Transicoes, anima, caixaDaCidade, misturaCaixa } from "./componentes.jsx";
import { roteiroEp5, pastaEp5, umDecimal } from "./roteiros.js";
import { calcularTempos, porId } from "./tempo.js";

// Episódio 5 — educação (IBGE Censo 2022 e INEP Censo Escolar 2024, via Mapa da Desigualdade 2026).
export const calcularTemposEp5 = calcularTempos(pastaEp5, () => roteiroEp5(md));
export const DURACAO_MINIMA_EP5 = roteiroEp5(md).reduce((s, c) => s + c.minimo, 0);

const cidades = dados.cidades.map((c) => ({ ...c, ...md.cidades[c.nome] }));
const scs = cidades.find((c) => c.nome === "São Caetano do Sul");
const porAnalfabetismo = [...cidades].sort((a, b) => a.analfabetismo - b.analfabetismo);
const porInternet = [...cidades].sort((a, b) => b.internetEscolas - a.internetEscolas);
const MEDIA_ANALF = md.educacao.analfabetismo.media;
const MEDIA_NET = md.educacao.internetEscolas.media;
const maxAnalf = Math.max(...cidades.map((c) => c.analfabetismo));
const minAnalf = Math.min(...cidades.map((c) => c.analfabetismo));

const CAMERA_TODO = [0, 0, dados.mapa.largura, dados.mapa.altura];
const corAnalf = (t) => interpolateColors(t, [0, 1], ["#1C3A5E", COR.vermelho]);
const pct = (v) => `${umDecimal(v)}%`;
const MEDALHA = ["#E2B65A", "#C9D1DA", "#C08457"];

// Abertura: 1º em alfabetização × último em internet nas escolas
function Contraste() {
  const f = useCurrentFrame();
  const bloco = (atraso, grande, tamanho, titulo, cor) => {
    const s = spring({ frame: f - atraso, fps: 30, config: { damping: 15 } });
    return (
      <div style={{ flex: 1, background: "rgba(255,255,255,.05)", borderTop: `8px solid ${cor}`, padding: "40px 30px", opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
        <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: tamanho, color: cor, lineHeight: 1, height: 170, display: "flex", alignItems: "flex-end" }}>{grande}</div>
        <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: 34, color: "#fff", marginTop: 20, lineHeight: 1.25 }}>{titulo}</div>
        <div style={{ fontFamily: FONTE.texto, fontSize: 26, color: COR.textoSuave, marginTop: 10 }}>entre {md.municipios} cidades</div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", top: 400, left: 60, right: 140 }}>
      <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 72, color: "#fff", marginBottom: 50, opacity: anima(f, 0, 15) }}>São Caetano</div>
      <div style={{ display: "flex", gap: 30 }}>
        {bloco(10, "1º", 170, "em alfabetização", COR.dourado)}
        {bloco(70, "último", 104, "em internet nas escolas públicas", COR.vermelho)}
      </div>
    </div>
  );
}

function Medalha({ i, aparece }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 44, height: 44, borderRadius: "50%", background: MEDALHA[i], color: COR.fundo, fontFamily: FONTE.numero, fontWeight: 600, fontSize: 26, marginRight: 14, transform: `scale(${aparece})` }}>
      {i + 1}
    </span>
  );
}

function Barras({ titulo, subtitulo, lista, campo, teto, media, rotuloMedia, corDe, medalhas }) {
  const f = useCurrentFrame();
  const aparece = anima(f, 60, 80);
  return (
    <div style={{ position: "absolute", top: 400, left: 60, right: 140 }}>
      <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 64, color: "#fff", marginBottom: 12, opacity: anima(f, 0, 15) }}>{titulo}</div>
      <div style={{ fontFamily: FONTE.texto, fontSize: 28, color: COR.textoSuave, marginBottom: 18, opacity: anima(f, 5, 20) }}>{subtitulo}</div>
      <div style={{ marginBottom: 26, fontFamily: FONTE.numero, fontSize: 26, color: "rgba(255,255,255,.75)", opacity: aparece }}>
        <span style={{ borderLeft: "3px dashed rgba(255,255,255,.6)", marginRight: 12 }} />
        {rotuloMedia}: {pct(media)}
      </div>
      {lista.map((c, i) => {
        const p = anima(f, 12 + i * 8, 45 + i * 8);
        const medalha = medalhas && i < 3;
        return (
          <div key={c.nome} style={{ marginBottom: 12, opacity: anima(f, 8 + i * 8, 20 + i * 8) }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 34, color: "#fff", marginBottom: 8, height: 44 }}>
              <span style={{ display: "flex", alignItems: "center" }}>
                {medalha && <Medalha i={i} aparece={spring({ frame: f - 50 - i * 6, fps: 30, config: { damping: 12 } })} />}
                {c.curto}
              </span>
              <span style={{ fontFamily: FONTE.numero }}>{pct(c[campo] * p)}</span>
            </div>
            <div style={{ position: "relative", height: 30, background: "rgba(255,255,255,.07)" }}>
              <div style={{ height: "100%", width: `${(c[campo] / teto) * 100 * p}%`, background: corDe(c, i) }} />
              <div style={{ position: "absolute", top: -6, bottom: -6, left: `${(media / teto) * 100}%`, borderLeft: "3px dashed rgba(255,255,255,.55)", opacity: aparece }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// 10 escolas: só 4 com sinal de internet (40,8%)
function Escolas() {
  const f = useCurrentFrame();
  const comNet = Math.round(scs.internetEscolas / 10);
  return (
    <div style={{ position: "absolute", top: 440, left: 60, right: 140, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", rowGap: 40, justifyItems: "center" }}>
      {Array.from({ length: 10 }).map((_, i) => {
        const s = spring({ frame: f - 4 - i * 3, fps: 30, config: { damping: 14 } });
        const ligada = i < comNet && f > 40 + i * 6;
        const cor = ligada ? COR.dourado : "rgba(255,255,255,.18)";
        return (
          <svg key={i} width={150} height={170} viewBox="0 0 150 170" style={{ opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
            {/* sinal de wi-fi */}
            <g fill="none" stroke={ligada ? COR.douradoClaro : "rgba(255,255,255,.12)"} strokeWidth="7" strokeLinecap="round">
              <path d="M52 30 a32 32 0 0 1 46 0" />
              <path d="M62 42 a17 17 0 0 1 26 0" />
            </g>
            <circle cx="75" cy="53" r="5" fill={ligada ? COR.douradoClaro : "rgba(255,255,255,.12)"} />
            {/* escola */}
            <path d="M75 66 L135 100 H15 Z" fill={cor} />
            <rect x="25" y="100" width="100" height="62" fill={cor} />
            <rect x="64" y="122" width="22" height="40" fill={COR.fundo} />
            <rect x="36" y="112" width="18" height="16" fill={COR.fundo} />
            <rect x="96" y="112" width="18" height="16" fill={COR.fundo} />
          </svg>
        );
      })}
    </div>
  );
}

export function Ep5Educacao({ cenas }) {
  const frame = useCurrentFrame();
  const C = porId(cenas);

  const camera = misturaCaixa(CAMERA_TODO, caixaDaCidade(scs, 0.9), anima(frame, C.topo.inicio + 10, C.topo.inicio + 45));
  const mapaVisivel = anima(frame, C.topo.inicio - 15, C.topo.inicio + 5) * (1 - anima(frame, C.ranking.inicio, C.ranking.inicio + 20));
  const calor = anima(frame, C.topo.inicio, C.topo.inicio + 30);
  const foco = frame >= C.topo.inicio + 10 && frame < C.ranking.inicio ? scs : null;

  const estado = (original, i) => {
    const c = cidades.find((x) => x.nome === original.nome);
    const destaque = foco?.nome === c.nome;
    const t = (c.analfabetismo - minAnalf) / (maxAnalf - minAnalf);
    return {
      desenho: anima(frame, C.topo.inicio - 15 + i * 4, C.topo.inicio + 5 + i * 4),
      preenchimento: corAnalf(t * calor),
      contorno: destaque ? COR.douradoClaro : "rgba(231,212,164,.8)",
      destaque,
      rotulo: foco && !destaque ? 0.35 : 1,
    };
  };

  return (
    <AbsoluteFill>
      <Fundo />
      <FaixasDeAudio cenas={cenas} extras={{ abertura: [["pop", 10], ["impacto", 70]], internet: [["pop", 40]], rankingInternet: [["barras", 12]] }} />

      <Cena c={C.abertura}><Contraste /></Cena>

      {mapaVisivel > 0 && <Mapa dados={dados} camera={camera} estado={estado} opacidade={mapaVisivel} topo={340} />}

      <Cena c={C.topo}>
        <NumeroGrande valor={scs.analfabetismo} formato={pct} inicio={Math.max(20, C.topo.quadroDestaque - 6)} duracao={30} rotulo="não sabem ler e escrever" cor={COR.douradoClaro} topo={1000} />
      </Cena>
      <Cena c={C.ranking}>
        <Barras titulo="Analfabetismo no ABC" subtitulo="15 anos ou mais · Censo 2022" lista={porAnalfabetismo} campo="analfabetismo" teto={5} media={MEDIA_ANALF} rotuloMedia="média da Grande SP" medalhas
          corDe={(c, i) => (i < 3 ? COR.dourado : c.analfabetismo > MEDIA_ANALF ? COR.vermelho : COR.azulClaro)} />
      </Cena>
      <Cena c={C.internet}>
        <Escolas />
        <NumeroGrande valor={scs.internetEscolas} formato={pct} inicio={Math.max(20, C.internet.quadroDestaque - 6)} duracao={30} rotulo="das escolas públicas com internet" topo={940} />
      </Cena>
      <Cena c={C.rankingInternet}>
        <Barras titulo="Internet nas escolas" subtitulo="Escolas públicas com acesso · Censo Escolar 2024" lista={porInternet} campo="internetEscolas" teto={100} media={MEDIA_NET} rotuloMedia="média da Grande SP"
          corDe={(c, i) => (i === 0 ? COR.dourado : c === scs ? COR.vermelho : COR.azulClaro)} />
      </Cena>
      <Cena c={C.encerramento}>
        <Encerramento chamada="Qual tema você quer no próximo?" frameLocal={frame - C.encerramento.inicio} />
      </Cena>

      {frame < C.encerramento.inicio && <Cabecalho episodio="EP. 5" />}
      <Transicoes cenas={cenas} />
      <Legendas cenas={cenas} />

      <Rodape texto="Fonte: IBGE, Censo 2022 (analfabetismo) e INEP, Censo Escolar 2024 (internet nas escolas) · via Mapa da Desigualdade 2026 (Rede Nossa São Paulo e Instituto Cidades Sustentáveis)" />
    </AbsoluteFill>
  );
}
