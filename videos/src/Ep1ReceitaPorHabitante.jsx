import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import dados from "../dados/abc.json";
import { COR, FONTE, reais, data, mes } from "./tema.js";
import { Fundo, Cabecalho, Rodape, NumeroGrande, Mapa, Encerramento, FaixasDeAudio, Legendas, Cena, Transicoes, anima, caixaDaCidade, misturaCaixa, corEscala } from "./componentes.jsx";
import { roteiroEp1, pastaEp1 } from "./roteiros.js";
import { calcularTempos, porId } from "./tempo.js";

// Episódio 1 — receita por morador nas 7 prefeituras.
// Os tempos de cada cena vêm de calcularTempos (esticam conforme a narração),
// por isso todas as animações abaixo são marcadas a partir do início da sua cena.
const ordenadas = [...dados.cidades].sort((a, b) => a.posicao - b.posicao);
const topo = ordenadas[0];
const fim = ordenadas[ordenadas.length - 1];
const mesFinal = mes(dados.atualizadoEm);

export const calcularTemposEp1 = calcularTempos(pastaEp1, () => roteiroEp1(dados));
export const DURACAO_MINIMA_EP1 = roteiroEp1(dados).reduce((s, c) => s + c.minimo, 0);

const CAMERA_TODO = [0, 0, dados.mapa.largura, dados.mapa.altura];
const min = fim.receitaHab;
const max = topo.receitaHab;

function Ranking() {
  const frameLocal = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 400, left: 60, right: 140 }}>
      <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 64, color: "#fff", marginBottom: 12, opacity: anima(frameLocal, 0, 15) }}>
        Receita por morador
      </div>
      <div style={{ fontFamily: FONTE.texto, fontSize: 28, color: COR.textoSuave, marginBottom: 40, opacity: anima(frameLocal, 5, 20) }}>
        Prefeituras do Grande ABC · jan. a {mesFinal} de {dados.atualizadoEm.slice(0, 4)}
      </div>
      {ordenadas.map((c, i) => {
        const p = anima(frameLocal, 12 + i * 8, 45 + i * 8);
        const largura = (c.receitaHab / max) * 100;
        const cor = c === topo ? COR.dourado : c === fim ? COR.vermelho : COR.azulClaro;
        return (
          <div key={c.nome} style={{ marginBottom: 18, opacity: anima(frameLocal, 8 + i * 8, 20 + i * 8) }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 34, color: "#fff", marginBottom: 8 }}>
              <span><span style={{ fontFamily: FONTE.numero, color: COR.douradoClaro, marginRight: 14 }}>{c.posicao}º</span>{c.curto}</span>
              <span style={{ fontFamily: FONTE.numero }}>{reais(c.receitaHab * p)}</span>
            </div>
            <div style={{ height: 30, background: "rgba(255,255,255,.07)" }}>
              <div style={{ height: "100%", width: `${largura * p}%`, background: cor }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function EncerramentoNaCena() {
  return <Encerramento chamada="Qual cidade você quer no próximo?" frameLocal={useCurrentFrame()} />;
}

export function Ep1ReceitaPorHabitante({ cenas }) {
  const frame = useCurrentFrame();
  const C = porId(cenas);

  // Câmera: tudo → cidade do topo → cidade do fim → tudo
  let camera = misturaCaixa(CAMERA_TODO, caixaDaCidade(topo, 0.9), anima(frame, C.topo.inicio + 10, C.topo.inicio + 45));
  camera = misturaCaixa(camera, caixaDaCidade(fim, 0.9), anima(frame, C.fim.inicio + 5, C.fim.inicio + 40));
  camera = misturaCaixa(camera, CAMERA_TODO, anima(frame, C.razao.inicio + 5, C.razao.inicio + 35));

  const calor = anima(frame, C.desigual.inicio + 10, C.desigual.inicio + 50); // mapa passa a ser colorido pela receita/hab
  const foco = frame >= C.topo.inicio + 10 && frame < C.razao.inicio + 5 ? (frame < C.fim.inicio + 5 ? topo : fim) : null;
  const mapaVisivel = 1 - anima(frame, C.ranking.inicio, C.ranking.inicio + 20);

  const estado = (c, i) => {
    const t = (c.receitaHab - min) / (max - min);
    const destaque = foco === c;
    return {
      desenho: anima(frame, C.abertura.inicio + 4 + i * 6, C.abertura.inicio + 26 + i * 6),
      preenchimento: calor > 0 ? corEscala(t * calor) : "#1C3A5E",
      contorno: destaque ? (c === fim ? COR.vermelho : COR.douradoClaro) : "rgba(231,212,164,.8)",
      destaque,
      rotulo: foco && !destaque ? 0.35 : 1,
    };
  };

  return (
    <AbsoluteFill>
      <Fundo />
      <FaixasDeAudio cenas={cenas} extras={{ razao: [["impacto", 0]] }} />

      {mapaVisivel > 0 && <Mapa dados={dados} camera={camera} estado={estado} opacidade={mapaVisivel} topo={340} />}

      <Cena c={C.topo}>
        <NumeroGrande valor={topo.receitaHab} formato={reais} inicio={Math.max(20, C.topo.quadroDestaque - 6)} duracao={35} rotulo="por morador" cor={COR.douradoClaro} topo={1000} />
      </Cena>
      <Cena c={C.fim}>
        <NumeroGrande valor={fim.receitaHab} formato={reais} inicio={Math.max(15, C.fim.quadroDestaque - 6)} duracao={35} rotulo="por morador" topo={1000} />
      </Cena>
      <Cena c={C.razao}>
        <NumeroGrande valor={topo.receitaHab / fim.receitaHab} formato={(v) => (Math.floor(v * 10) / 10).toFixed(1).replace(".", ",") + "×"} duracao={30} tamanho={260} cor={COR.dourado} topo={960} />
      </Cena>
      <Cena c={C.ranking}>
        <Ranking />
      </Cena>
      <Cena c={C.encerramento}>
        <EncerramentoNaCena />
      </Cena>

      {frame < C.encerramento.inicio && <Cabecalho episodio="EP. 1" />}
      <Transicoes cenas={cenas} />
      <Legendas cenas={cenas} topoDe={() => 1270} />

      <Rodape texto={`Fonte: TCE-SP, receita arrecadada de 01/01 a ${data(dados.atualizadoEm)} · População: IBGE, Censo 2022`} />
    </AbsoluteFill>
  );
}
