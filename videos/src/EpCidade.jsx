import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, spring } from "remotion";
import dados from "../dados/abc.json";
import { COR, FONTE, reais, inteiro, data } from "./tema.js";
import { Fundo, Cabecalho, Rodape, NumeroGrande, Mapa, Encerramento, FaixasDeAudio, Legendas, Cena, Transicoes, anima, caixaDaCidade, misturaCaixa } from "./componentes.jsx";
import { roteiroCidade, pastaCidade } from "./roteiros.js";
import { calcularTempos, porId } from "./tempo.js";

// Episódio de uma cidade só: onde fica, quantos moram, quanto a prefeitura arrecada por morador
// e como isso se compara com a média do Grande ABC. Um vídeo por cidade, mesmo modelo.
export const calcularTemposCidade = calcularTempos((p) => pastaCidade(p.cidade), (p) => roteiroCidade(dados, p.cidade));
export const duracaoMinimaCidade = (nome) => roteiroCidade(dados, nome).reduce((s, c) => s + c.minimo, 0);

const CAMERA_TODO = [0, 0, dados.mapa.largura, dados.mapa.altura];

function Comparacao({ cidade }) {
  const frameLocal = useCurrentFrame();
  const media = dados.receitaHabMedia;
  const max = Math.max(media, cidade.receitaHab) * 1.1;
  const linhas = [
    { rotulo: cidade.curto, valor: cidade.receitaHab, cor: cidade.receitaHab >= media ? COR.dourado : COR.vermelho },
    { rotulo: "Média do Grande ABC", valor: media, cor: COR.azulClaro },
  ];
  return (
    <div style={{ position: "absolute", top: 990, left: 60, right: 140 }}>
      {linhas.map((l, i) => {
        const p = anima(frameLocal, 10 + i * 12, 45 + i * 12);
        return (
          <div key={l.rotulo} style={{ marginBottom: 30 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 36, color: "#fff", marginBottom: 10 }}>
              <span>{l.rotulo}</span>
              <span style={{ fontFamily: FONTE.numero }}>{reais(l.valor * p)}</span>
            </div>
            <div style={{ height: 40, background: "rgba(255,255,255,.07)" }}>
              <div style={{ height: "100%", width: `${(l.valor / max) * 100 * p}%`, background: l.cor }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Titulo({ cidade }) {
  const frameLocal = useCurrentFrame();
  const s = spring({ frame: frameLocal - 20, fps: 30, config: { damping: 15 } });
  return (
    <div style={{ position: "absolute", top: 1010, left: 60, right: 140, textAlign: "center", opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
      <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: cidade.nome.length > 16 ? 96 : 120, color: "#fff", lineHeight: 1.02, textShadow: "0 6px 30px rgba(0,0,0,.6)" }}>
        {cidade.nome}
      </div>
    </div>
  );
}

function EncerramentoNaCena() {
  return <Encerramento chamada="Siga pra ver as outras cidades" frameLocal={useCurrentFrame()} />;
}

export function EpCidade({ cidade: nome, cenas }) {
  const frame = useCurrentFrame();
  const cidade = dados.cidades.find((c) => c.nome === nome);
  const C = porId(cenas);

  const camera = misturaCaixa(CAMERA_TODO, caixaDaCidade(cidade, 0.8), anima(frame, C.populacao.inicio + 5, C.populacao.inicio + 45));
  const mapaVisivel = 1 - anima(frame, C.encerramento.inicio - 10, C.encerramento.inicio + 10);

  const estado = (c, i) => {
    const destaque = c === cidade;
    return {
      desenho: anima(frame, 5 + i * 6, 30 + i * 6),
      preenchimento: destaque ? COR.dourado : "#1C3A5E",
      contorno: destaque ? COR.douradoClaro : "rgba(231,212,164,.55)",
      destaque,
      rotulo: destaque ? 1 : 0.45,
    };
  };

  return (
    <AbsoluteFill>
      <Fundo />
      <FaixasDeAudio cenas={cenas} />

      {mapaVisivel > 0 && (
        <Mapa dados={dados} camera={camera} estado={estado} opacidade={mapaVisivel} topo={340} rotulos={1 - anima(frame, C.receita.inicio, C.receita.inicio + 20) * 0.6} />
      )}

      <Cena c={C.abertura}>
        <Titulo cidade={cidade} />
      </Cena>
      <Cena c={C.populacao}>
        <NumeroGrande valor={cidade.pop} formato={inteiro} inicio={Math.max(10, C.populacao.quadroDestaque - 6)} duracao={35} rotulo="moradores" topo={1000} />
      </Cena>
      <Cena c={C.receita}>
        <NumeroGrande valor={cidade.receitaHab} formato={reais} inicio={Math.max(15, C.receita.quadroDestaque - 6)} duracao={35} rotulo="por morador" cor={COR.douradoClaro} topo={1000} />
      </Cena>
      <Cena c={C.media}>
        <Comparacao cidade={cidade} />
      </Cena>
      <Cena c={C.encerramento}>
        <EncerramentoNaCena />
      </Cena>

      {frame < C.encerramento.inicio && <Cabecalho episodio={cidade.curto.toUpperCase()} />}
      <Transicoes cenas={cenas} />
      <Legendas cenas={cenas} />

      <Rodape texto={`Fonte: TCE-SP, receita arrecadada de 01/01 a ${data(dados.atualizadoEm)} · População: IBGE, Censo 2022`} />
    </AbsoluteFill>
  );
}
