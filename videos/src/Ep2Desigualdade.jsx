import React from "react";
import { AbsoluteFill, Sequence, interpolateColors, useCurrentFrame } from "remotion";
import dados from "../dados/abc.json";
import md from "../dados/desigualdade.json";
import { COR, FONTE } from "./tema.js";
import { Fundo, Cabecalho, Rodape, NumeroGrande, Mapa, Encerramento, FaixasDeAudio, Legendas, Cena, Transicoes, anima, caixaDaCidade, misturaCaixa } from "./componentes.jsx";
import { roteiroEp2, pastaEp2 } from "./roteiros.js";
import { calcularTempos, porId } from "./tempo.js";

// Episódio 2 — desigualdade entre as 7 cidades (Mapa da Desigualdade 2026, Rede Nossa São Paulo / ICS).
export const calcularTemposEp2 = calcularTempos(pastaEp2, () => roteiroEp2(md));
export const DURACAO_MINIMA_EP2 = roteiroEp2(md).reduce((s, c) => s + c.minimo, 0);

const cidades = dados.cidades.map((c) => ({ ...c, ...md.cidades[c.nome] }));
const porIdade = [...cidades].sort((a, b) => b.idadeMorrer - a.idadeMorrer);
const topo = porIdade[0];
const fim = porIdade[porIdade.length - 1];
const maisFavela = [...cidades].sort((a, b) => b.favelas - a.favelas)[0];
const porGeral = [...cidades].sort((a, b) => a.rankingGeral - b.rankingGeral);
const maxFavela = maisFavela.favelas;

const CAMERA_TODO = [0, 0, dados.mapa.largura, dados.mapa.altura];
const um = (v) => v.toFixed(1).replace(".", ",");
// NumeroGrande conta de 0 até o valor; idade começa a contar dos 60 anos
const idadeDe60 = (alvo) => (v) => `${um(60 + (v / alvo) * (alvo - 60))} anos`;
const corFavela = (t) => interpolateColors(t, [0, 1], ["#1C3A5E", COR.vermelho]);

function Titulo({ texto, sub, frameLocal }) {
  return (
    <>
      <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 64, color: "#fff", marginBottom: 12, opacity: anima(frameLocal, 0, 15) }}>{texto}</div>
      <div style={{ fontFamily: FONTE.texto, fontSize: 28, color: COR.textoSuave, marginBottom: 40, opacity: anima(frameLocal, 5, 20) }}>{sub}</div>
    </>
  );
}

// Barras da idade média ao morrer. O eixo começa em 60 anos pra a diferença aparecer.
function RankingIdade() {
  const f = useCurrentFrame();
  const BASE = 60;
  const TETO = 78;
  return (
    <div style={{ position: "absolute", top: 400, left: 60, right: 140 }}>
      <Titulo texto="Idade média ao morrer" sub="Em anos · eixo começa em 60" frameLocal={f} />
      {porIdade.map((c, i) => {
        const p = anima(f, 12 + i * 8, 45 + i * 8);
        const largura = ((c.idadeMorrer - BASE) / (TETO - BASE)) * 100;
        const cor = c === topo ? COR.dourado : c === fim ? COR.vermelho : c.idadeMorrer >= 70 ? COR.douradoClaro : COR.azulClaro;
        return (
          <div key={c.nome} style={{ marginBottom: 18, opacity: anima(f, 8 + i * 8, 20 + i * 8) }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 34, color: "#fff", marginBottom: 8 }}>
              <span>{c.curto}</span>
              <span style={{ fontFamily: FONTE.numero }}>{um(BASE + (c.idadeMorrer - BASE) * p)}</span>
            </div>
            <div style={{ position: "relative", height: 30, background: "rgba(255,255,255,.07)" }}>
              <div style={{ height: "100%", width: `${largura * p}%`, background: cor }} />
              {/* linha dos 70 anos */}
              <div style={{ position: "absolute", top: -6, bottom: -6, left: `${((70 - BASE) / (TETO - BASE)) * 100}%`, borderLeft: "3px dashed rgba(255,255,255,.55)", opacity: anima(f, 60, 80) }} />
            </div>
          </div>
        );
      })}
      <div style={{ fontFamily: FONTE.numero, fontSize: 26, color: "rgba(255,255,255,.7)", marginLeft: `${((70 - BASE) / (TETO - BASE)) * 100}%`, transform: "translateX(-50%)", display: "inline-block", opacity: anima(f, 60, 80) }}>70 anos</div>
    </div>
  );
}

// Posição de cada cidade entre os 39 municípios da Grande SP
function RankingGeral() {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 400, left: 60, right: 140 }}>
      <Titulo texto="Ranking da desigualdade" sub={`Posição entre os ${md.municipios} municípios da Grande SP · 1º é o melhor`} frameLocal={f} />
      {porGeral.map((c, i) => {
        const p = anima(f, 12 + i * 8, 40 + i * 8);
        const bom = c.rankingGeral <= 12;
        return (
          <div key={c.nome} style={{ display: "flex", alignItems: "center", gap: 28, marginBottom: 12, opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
            <div style={{ width: 150, fontFamily: FONTE.numero, fontWeight: 600, fontSize: 58, color: c.rankingGeral === 1 ? COR.dourado : bom ? COR.douradoClaro : COR.vermelho, textAlign: "right" }}>{c.rankingGeral}º</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: 36, color: "#fff" }}>{c.curto}</div>
              {/* trilha de 1 a 39 com a posição da cidade */}
              <div style={{ position: "relative", height: 8, marginTop: 10, background: "rgba(255,255,255,.1)" }}>
                <div style={{ position: "absolute", top: -7, width: 22, height: 22, borderRadius: 11, background: bom ? COR.douradoClaro : COR.vermelho, left: `calc(${((c.rankingGeral - 1) / (md.municipios - 1)) * 100 * p}% - 11px)` }} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Ep2Desigualdade({ cenas }) {
  const frame = useCurrentFrame();
  const C = porId(cenas);

  // Câmera: tudo → cidade com maior idade → menor idade → tudo (ranking) → Mauá (favelas)
  let camera = misturaCaixa(CAMERA_TODO, caixaDaCidade(topo, 0.9), anima(frame, C.topo.inicio + 5, C.topo.inicio + 40));
  camera = misturaCaixa(camera, caixaDaCidade(fim, 0.9), anima(frame, C.fim.inicio + 5, C.fim.inicio + 40));
  camera = misturaCaixa(camera, CAMERA_TODO, anima(frame, C.favela.inicio, C.favela.inicio + 25));
  camera = misturaCaixa(camera, caixaDaCidade(maisFavela, 0.7), anima(frame, C.favela.quadroDestaque + C.favela.inicio - 20, C.favela.quadroDestaque + C.favela.inicio + 20));

  const sairMapa1 = anima(frame, C.ranking.inicio, C.ranking.inicio + 20);
  const voltarMapa = anima(frame, C.favela.inicio, C.favela.inicio + 20);
  const sairMapa2 = anima(frame, C.geral.inicio, C.geral.inicio + 20);
  const mapaVisivel = frame < C.favela.inicio ? 1 - sairMapa1 : voltarMapa * (1 - sairMapa2);
  const calor = anima(frame, C.favela.inicio + 10, C.favela.inicio + 45); // mapa colorido pela % em favelas

  const foco = frame >= C.topo.inicio + 5 && frame < C.ranking.inicio ? (frame < C.fim.inicio + 5 ? topo : fim)
    : frame >= C.favela.inicio + C.favela.quadroDestaque - 20 && frame < C.geral.inicio ? maisFavela : null;

  const estado = (original, i) => {
    // o Mapa passa as cidades de abc.json; aqui pegamos a versão com os indicadores
    const c = cidades.find((x) => x.nome === original.nome);
    const destaque = foco?.nome === c.nome;
    const base = "#1C3A5E";
    return {
      desenho: anima(frame, 4 + i * 6, 26 + i * 6),
      preenchimento: calor > 0 ? corFavela((c.favelas / maxFavela) * calor) : destaque ? (c.nome === topo.nome ? "#5B4A26" : "#4A2420") : base,
      contorno: destaque ? (c.nome === topo.nome ? COR.douradoClaro : COR.vermelho) : "rgba(231,212,164,.8)",
      destaque,
      rotulo: foco && !destaque ? 0.35 : 1,
    };
  };

  return (
    <AbsoluteFill>
      <Fundo />
      <FaixasDeAudio cenas={cenas} extras={{ abertura: [["impacto", 8]] }} />

      {mapaVisivel > 0 && <Mapa dados={dados} camera={camera} estado={estado} opacidade={mapaVisivel} topo={340} />}

      <Cena c={C.abertura}>
        <NumeroGrande valor={Math.round(topo.idadeMorrer - fim.idadeMorrer)} formato={(v) => `${Math.round(v)} anos`} inicio={8} duracao={30} tamanho={190} cor={COR.dourado} topo={980} />
      </Cena>
      <Cena c={C.topo}>
        <NumeroGrande valor={topo.idadeMorrer} formato={idadeDe60(topo.idadeMorrer)} inicio={Math.max(20, C.topo.quadroDestaque - 6)} duracao={30} rotulo="idade média ao morrer" cor={COR.douradoClaro} topo={1000} />
      </Cena>
      <Cena c={C.fim}>
        <NumeroGrande valor={fim.idadeMorrer} formato={idadeDe60(fim.idadeMorrer)} inicio={Math.max(15, C.fim.quadroDestaque - 6)} duracao={30} rotulo="idade média ao morrer" topo={1000} />
      </Cena>
      <Cena c={C.ranking}>
        <RankingIdade />
      </Cena>
      <Cena c={C.favela}>
        <NumeroGrande valor={maisFavela.favelas} formato={(v) => `${um(v)}%`} inicio={Math.max(20, C.favela.quadroDestaque - 6)} duracao={30} rotulo="moram em favelas" cor="#fff" topo={1000} />
      </Cena>
      <Cena c={C.geral}>
        <RankingGeral />
      </Cena>
      <Cena c={C.encerramento}>
        <Encerramento chamada="O que você quer comparar no próximo?" frameLocal={frame - C.encerramento.inicio} />
      </Cena>

      {frame < C.encerramento.inicio && <Cabecalho episodio="EP. 2" />}
      <Transicoes cenas={cenas} />
      <Legendas cenas={cenas} topoDe={() => 1270} />

      <Rodape texto="Fonte: Mapa da Desigualdade 2026 da Região Metropolitana de SP · Rede Nossa São Paulo e Instituto Cidades Sustentáveis" />
    </AbsoluteFill>
  );
}
