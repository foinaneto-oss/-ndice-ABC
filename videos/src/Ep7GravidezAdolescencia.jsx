import React from "react";
import { AbsoluteFill, interpolateColors, spring, useCurrentFrame } from "remotion";
import dados from "../dados/abc.json";
import md from "../dados/desigualdade.json";
import { COR, FONTE } from "./tema.js";
import { Fundo, Cabecalho, Rodape, NumeroGrande, Mapa, Encerramento, FaixasDeAudio, Legendas, Cena, Transicoes, anima, caixaDaCidade, misturaCaixa } from "./componentes.jsx";
import { roteiroEp7, pastaEp7, umDecimal } from "./roteiros.js";
import { calcularTempos, porId } from "./tempo.js";

// Episódio 7 — gravidez na adolescência (DataSUS/SINASC 2023, via Mapa da Desigualdade 2026).
export const calcularTemposEp7 = calcularTempos(pastaEp7, () => roteiroEp7(md));
export const DURACAO_MINIMA_EP7 = roteiroEp7(md).reduce((s, c) => s + c.minimo, 0);

const cidades = dados.cidades.map((c) => ({ ...c, ...md.cidades[c.nome] }));
const scs = cidades.find((c) => c.nome === "São Caetano do Sul");
const rgs = cidades.find((c) => c.nome === "Rio Grande da Serra");
const porGravidez = [...cidades].sort((a, b) => a.gravidezAdol - b.gravidezAdol);
const MEDIA = md.saude.gravidezAdol.media;
const maxG = Math.max(...cidades.map((c) => c.gravidezAdol));
const minG = Math.min(...cidades.map((c) => c.gravidezAdol));

const CAMERA_TODO = [0, 0, dados.mapa.largura, dados.mapa.altura];
const corG = (t) => interpolateColors(t, [0, 1], ["#1C3A5E", COR.vermelho]);
const pct = (v) => `${umDecimal(v)}%`;
const MEDALHA = ["#E2B65A", "#C9D1DA", "#C08457"];

// Abertura: pódio com as 3 cidades do ABC (2º, 1º, 3º)
function Podio() {
  const f = useCurrentFrame();
  const degraus = [
    { c: porGravidez[1], pos: 2, altura: 300, atraso: 30 },
    { c: porGravidez[0], pos: 1, altura: 420, atraso: 50 },
    { c: porGravidez[2], pos: 3, altura: 220, atraso: 10 },
  ];
  return (
    <div style={{ position: "absolute", top: 440, left: 60, right: 140 }}>
      <div style={{ textAlign: "center", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 34, color: COR.textoSuave, opacity: anima(f, 0, 15) }}>
        Menos mães adolescentes · entre {md.municipios} cidades
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 16, height: 720 }}>
        {degraus.map(({ c, pos, altura, atraso }) => {
          const s = spring({ frame: f - atraso, fps: 30, config: { damping: 14 } });
          return (
            <div key={c.nome} style={{ width: 270, display: "flex", flexDirection: "column", alignItems: "center", opacity: s }}>
              <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 36, color: "#fff", marginBottom: 14, textAlign: "center", lineHeight: 1.1 }}>{c.curto}</div>
              <div style={{ fontFamily: FONTE.numero, fontSize: 30, color: COR.douradoClaro, marginBottom: 14 }}>{pct(c.gravidezAdol)}</div>
              <div style={{ width: "100%", height: altura * s, background: `linear-gradient(${MEDALHA[pos - 1]}, rgba(255,255,255,.08))`, display: "flex", justifyContent: "center", paddingTop: 20 }}>
                <span style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 110, color: COR.fundo, lineHeight: 1 }}>{pos}º</span>
              </div>
            </div>
          );
        })}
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

function Ranking() {
  const f = useCurrentFrame();
  const TETO = 12;
  const aparece = anima(f, 60, 80);
  return (
    <div style={{ position: "absolute", top: 400, left: 60, right: 140 }}>
      <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 64, color: "#fff", marginBottom: 12, opacity: anima(f, 0, 15) }}>Mães adolescentes</div>
      <div style={{ fontFamily: FONTE.texto, fontSize: 28, color: COR.textoSuave, marginBottom: 18, opacity: anima(f, 5, 20) }}>% dos nascidos com mãe de até 19 anos · 2023</div>
      <div style={{ marginBottom: 26, fontFamily: FONTE.numero, fontSize: 26, color: "rgba(255,255,255,.75)", opacity: aparece }}>
        <span style={{ borderLeft: "3px dashed rgba(255,255,255,.6)", marginRight: 12 }} />
        média da Grande SP: {pct(MEDIA)}
      </div>
      {porGravidez.map((c, i) => {
        const p = anima(f, 12 + i * 8, 45 + i * 8);
        const cor = i < 3 ? COR.dourado : c.gravidezAdol > MEDIA ? COR.vermelho : COR.azulClaro;
        return (
          <div key={c.nome} style={{ marginBottom: 12, opacity: anima(f, 8 + i * 8, 20 + i * 8) }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 34, color: "#fff", marginBottom: 8, height: 44 }}>
              <span style={{ display: "flex", alignItems: "center" }}>
                {i < 3 && <Medalha i={i} aparece={spring({ frame: f - 50 - i * 6, fps: 30, config: { damping: 12 } })} />}
                {c.curto}
              </span>
              <span style={{ fontFamily: FONTE.numero }}>{pct(c.gravidezAdol * p)}</span>
            </div>
            <div style={{ position: "relative", height: 30, background: "rgba(255,255,255,.07)" }}>
              <div style={{ height: "100%", width: `${(c.gravidezAdol / TETO) * 100 * p}%`, background: cor }} />
              <div style={{ position: "absolute", top: -6, bottom: -6, left: `${(MEDIA / TETO) * 100}%`, borderLeft: "3px dashed rgba(255,255,255,.55)", opacity: aparece }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Ep7GravidezAdolescencia({ cenas }) {
  const frame = useCurrentFrame();
  const C = porId(cenas);

  // Mapa aparece em São Caetano (topo), some no ranking e volta em Rio Grande da Serra (fim)
  const camera = frame < C.fim.inicio
    ? misturaCaixa(CAMERA_TODO, caixaDaCidade(scs, 0.9), anima(frame, C.topo.inicio + 10, C.topo.inicio + 45))
    : misturaCaixa(CAMERA_TODO, caixaDaCidade(rgs, 0.9), anima(frame, C.fim.inicio, C.fim.inicio + 35));
  const mapaVisivel =
    anima(frame, C.topo.inicio - 15, C.topo.inicio + 5) * (1 - anima(frame, C.ranking.inicio, C.ranking.inicio + 20)) +
    anima(frame, C.fim.inicio - 10, C.fim.inicio + 10) * (1 - anima(frame, C.encerramento.inicio - 10, C.encerramento.inicio + 10));
  const calor = anima(frame, C.topo.inicio, C.topo.inicio + 30);
  const foco = frame >= C.topo.inicio + 10 && frame < C.ranking.inicio ? scs : frame >= C.fim.inicio && frame < C.encerramento.inicio ? rgs : null;
  const naFim = frame >= C.fim.inicio;

  const estado = (original, i) => {
    const c = cidades.find((x) => x.nome === original.nome);
    const destaque = foco?.nome === c.nome;
    const t = (c.gravidezAdol - minG) / (maxG - minG);
    return {
      desenho: naFim ? 1 : anima(frame, C.topo.inicio - 15 + i * 4, C.topo.inicio + 5 + i * 4),
      preenchimento: corG(t * calor),
      contorno: destaque ? (c.nome === scs.nome ? COR.douradoClaro : COR.vermelho) : "rgba(231,212,164,.8)",
      destaque,
      rotulo: foco && !destaque ? 0.35 : 1,
    };
  };

  return (
    <AbsoluteFill>
      <Fundo />
      <FaixasDeAudio cenas={cenas} extras={{ abertura: [["pop", 12], ["pop", 32], ["impacto", 52]], fim: [["impacto", 8]] }} />

      <Cena c={C.abertura}><Podio /></Cena>

      {mapaVisivel > 0 && <Mapa dados={dados} camera={camera} estado={estado} opacidade={mapaVisivel} topo={340} />}

      <Cena c={C.topo}>
        <NumeroGrande valor={scs.gravidezAdol} formato={pct} inicio={Math.max(20, C.topo.quadroDestaque - 6)} duracao={30} rotulo="dos bebês com mãe de até 19 anos" cor={COR.douradoClaro} topo={1000} />
      </Cena>
      <Cena c={C.ranking}><Ranking /></Cena>
      <Cena c={C.fim}>
        <NumeroGrande valor={rgs.gravidezAdol} formato={pct} inicio={Math.max(20, C.fim.quadroDestaque - 6)} duracao={30} rotulo="dos bebês com mãe de até 19 anos" topo={1000} />
      </Cena>
      <Cena c={C.encerramento}>
        <Encerramento chamada="Qual tema você quer no próximo?" frameLocal={frame - C.encerramento.inicio} />
      </Cena>

      {frame < C.encerramento.inicio && <Cabecalho episodio="EP. 7" />}
      <Transicoes cenas={cenas} />
      <Legendas cenas={cenas} />

      <Rodape texto="Fonte: DataSUS/SINASC, 2023 (nascidos vivos de mães com 19 anos ou menos) · via Mapa da Desigualdade 2026 (Rede Nossa São Paulo e Instituto Cidades Sustentáveis)" />
    </AbsoluteFill>
  );
}
