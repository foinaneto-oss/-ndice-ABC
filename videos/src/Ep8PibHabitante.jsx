import React from "react";
import { AbsoluteFill, interpolateColors, spring, useCurrentFrame } from "remotion";
import dados from "../dados/abc.json";
import md from "../dados/desigualdade.json";
import { COR, FONTE } from "./tema.js";
import { Fundo, Cabecalho, Rodape, NumeroGrande, Mapa, Encerramento, FaixasDeAudio, Legendas, Cena, Transicoes, anima, caixaDaCidade, misturaCaixa } from "./componentes.jsx";
import { roteiroEp8, pastaEp8, umDecimal } from "./roteiros.js";
import { calcularTempos, porId } from "./tempo.js";

// Episódio 8 — PIB por habitante (IBGE, PIB dos Municípios 2023, via Mapa da Desigualdade 2026).
export const calcularTemposEp8 = calcularTempos(pastaEp8, () => roteiroEp8(md));
export const DURACAO_MINIMA_EP8 = roteiroEp8(md).reduce((s, c) => s + c.minimo, 0);

const cidades = dados.cidades.map((c) => ({ ...c, ...md.cidades[c.nome] }));
const scs = cidades.find((c) => c.nome === "São Caetano do Sul");
const rgs = cidades.find((c) => c.nome === "Rio Grande da Serra");
const porPib = [...cidades].sort((a, b) => b.pibHab - a.pibHab);
const MEDIA = md.economia.pibHab.media;
const maxM = Math.max(...cidades.map((c) => c.pibHab));
const minM = Math.min(...cidades.map((c) => c.pibHab));
const mil = (v) => `R$ ${Math.round(v / 1000)} mil`;

const CAMERA_TODO = [0, 0, dados.mapa.largura, dados.mapa.altura];
const corMort = (t) => interpolateColors(t, [0, 1], ["#1C3A5E", COR.dourado]);
const taxa = (v) => umDecimal(v);

// "5×": quantas vezes o PIB por habitante de São Caetano é o de Rio Grande da Serra
function Vezes() {
  const f = useCurrentFrame();
  const razao = Math.floor(scs.pibHab / rgs.pibHab);
  return (
    <>
      <NumeroGrande valor={razao} formato={(v) => `${Math.round(v)}×`} inicio={8} duracao={28} tamanho={330} topo={560} cor={COR.douradoClaro} />
      <div style={{ position: "absolute", top: 960, left: 60, right: 140, textAlign: "center", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 38, color: "#fff", opacity: anima(f, 30, 45) }}>
        PIB por habitante<br /><span style={{ color: COR.douradoClaro }}>São Caetano</span> × <span style={{ color: COR.azulClaro }}>Rio Grande da Serra</span>
      </div>
    </>
  );
}

function Barras({ titulo, subtitulo, lista, campo, teto, media, rotuloMedia, formato, corDe }) {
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
              <span style={{ fontFamily: FONTE.numero }}>{formato(c[campo] * p)}</span>
            </div>
            <div style={{ position: "relative", height: 30, background: "rgba(255,255,255,.07)" }}>
              <div style={{ height: "100%", width: `${(c[campo] / teto) * 100 * p}%`, background: corDe(c) }} />
              <div style={{ position: "absolute", top: -6, bottom: -6, left: `${(media / teto) * 100}%`, borderLeft: "3px dashed rgba(255,255,255,.55)", opacity: aparece }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// "PIB por habitante ≠ salário": fábrica + comércio ÷ moradores
function Explica() {
  const f = useCurrentFrame();
  const item = (atraso, children) => {
    const s = spring({ frame: f - atraso, fps: 30, config: { damping: 14 } });
    return <div style={{ opacity: s, transform: `translateY(${(1 - s) * 30}px)` }}>{children}</div>;
  };
  const caixa = (titulo, sub, cor) => (
    <div style={{ background: "rgba(255,255,255,.06)", borderTop: `8px solid ${cor}`, padding: "30px 28px" }}>
      <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 42, color: "#fff", lineHeight: 1.15 }}>{titulo}</div>
      <div style={{ fontFamily: FONTE.texto, fontSize: 28, color: COR.textoSuave, marginTop: 10, lineHeight: 1.3 }}>{sub}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 420, left: 60, right: 140 }}>
      {item(0, <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 64, color: "#fff", marginBottom: 36 }}>O que é PIB por habitante?</div>)}
      {item(12, caixa("Tudo o que a cidade produz", "indústria, comércio, serviços, impostos", COR.dourado))}
      {item(30, <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 90, color: COR.douradoClaro, textAlign: "center", lineHeight: 1.2 }}>÷</div>)}
      {item(40, caixa("Número de moradores", "toda a população da cidade", COR.azulClaro))}
      {item(85, <div style={{ marginTop: 34, display: "inline-flex", alignItems: "center", gap: 16, background: COR.vermelho, padding: "12px 22px", fontFamily: FONTE.texto, fontWeight: 700, fontSize: 34, color: "#fff" }}>≠ salário de quem mora lá</div>)}
    </div>
  );
}

export function Ep8PibHabitante({ cenas }) {
  const frame = useCurrentFrame();
  const C = porId(cenas);

  // Câmera: tudo → São Caetano (maior) → Rio Grande da Serra (menor)
  let camera = misturaCaixa(CAMERA_TODO, caixaDaCidade(scs, 0.9), anima(frame, C.topo.inicio + 10, C.topo.inicio + 45));
  camera = misturaCaixa(camera, caixaDaCidade(rgs, 0.9), anima(frame, C.fim.inicio + 5, C.fim.inicio + 40));

  const mapaVisivel = anima(frame, C.topo.inicio - 15, C.topo.inicio + 5) * (1 - anima(frame, C.ranking.inicio, C.ranking.inicio + 20));
  const calor = anima(frame, C.topo.inicio, C.topo.inicio + 30);
  const foco = frame >= C.topo.inicio + 10 && frame < C.ranking.inicio ? (frame < C.fim.inicio + 5 ? scs : rgs) : null;

  const estado = (original, i) => {
    const c = cidades.find((x) => x.nome === original.nome);
    const destaque = foco?.nome === c.nome;
    const t = (c.pibHab - minM) / (maxM - minM);
    return {
      desenho: anima(frame, C.topo.inicio - 15 + i * 4, C.topo.inicio + 5 + i * 4),
      preenchimento: corMort(t * calor),
      contorno: destaque ? (c === scs ? "#fff" : COR.azulClaro) : "rgba(231,212,164,.8)",
      destaque,
      rotulo: foco && !destaque ? 0.35 : 1,
    };
  };

  return (
    <AbsoluteFill>
      <Fundo />
      <FaixasDeAudio cenas={cenas} extras={{ abertura: [["impacto", 10]], explica: [["pop", 15], ["pop", 45]] }} />

      <Cena c={C.abertura}><Vezes /></Cena>

      {mapaVisivel > 0 && <Mapa dados={dados} camera={camera} estado={estado} opacidade={mapaVisivel} topo={340} />}

      <Cena c={C.topo}>
        <NumeroGrande valor={scs.pibHab} formato={mil} inicio={Math.max(20, C.topo.quadroDestaque - 6)} duracao={30} rotulo="PIB por habitante · 2023" cor={COR.douradoClaro} topo={1000} />
      </Cena>
      <Cena c={C.fim}>
        <NumeroGrande valor={rgs.pibHab} formato={mil} inicio={Math.max(20, C.fim.quadroDestaque - 6)} duracao={30} rotulo="PIB por habitante · 2023" topo={1000} />
      </Cena>
      <Cena c={C.ranking}>
        <Barras titulo="PIB por habitante" subtitulo="Riqueza produzida na cidade ÷ população · 2023" lista={porPib} campo="pibHab" teto={150000} media={MEDIA} rotuloMedia="média da Grande SP" formato={mil}
          corDe={(c) => (c.pibHab > MEDIA ? COR.dourado : c === rgs ? COR.vermelho : COR.azulClaro)} />
      </Cena>
      <Cena c={C.explica}><Explica /></Cena>
      <Cena c={C.encerramento}>
        <Encerramento chamada="Qual tema você quer no próximo?" frameLocal={frame - C.encerramento.inicio} />
      </Cena>

      {frame < C.encerramento.inicio && <Cabecalho episodio="EP. 8" />}
      <Transicoes cenas={cenas} />
      <Legendas cenas={cenas} />

      <Rodape texto="Fonte: IBGE, PIB dos Municípios 2023 · via Mapa da Desigualdade 2026 (Rede Nossa São Paulo e Instituto Cidades Sustentáveis)" />
    </AbsoluteFill>
  );
}
