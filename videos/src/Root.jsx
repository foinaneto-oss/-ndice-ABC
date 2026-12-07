import React from "react";
import { Composition, Still } from "remotion";
import { PECAS } from "./Banners.jsx";
import { Contagem, CONTAGENS, calcularTemposContagem, duracaoMinimaContagem } from "./Contagem.jsx";
import { Duelo, DUELOS, calcularTemposDuelo, duracaoMinimaDuelo } from "./Duelo.jsx";
import { StoryTela, STORIES } from "./Stories.jsx";
import { Historia, calcularTemposHistoria, duracaoMinimaHistoria } from "./Historia.jsx";
import { HISTORIAS } from "./historias-eleicoes.js";
import dados from "../dados/abc.json";
import { LARGURA, ALTURA, FPS, slug } from "./tema.js";
import { Ep1ReceitaPorHabitante, calcularTemposEp1, DURACAO_MINIMA_EP1 } from "./Ep1ReceitaPorHabitante.jsx";
import { Ep2Desigualdade, calcularTemposEp2, DURACAO_MINIMA_EP2 } from "./Ep2Desigualdade.jsx";
import { Ep3Desemprego, calcularTemposEp3, DURACAO_MINIMA_EP3 } from "./Ep3Desemprego.jsx";
import { Ep4Seguranca, calcularTemposEp4, DURACAO_MINIMA_EP4 } from "./Ep4Seguranca.jsx";
import { StoryPesquisas, FeedPesquisas } from "./Artes.jsx";
import { SlideCarrossel, CARROSSEIS, LARGURA_CARROSSEL, ALTURA_CARROSSEL } from "./Carrossel.jsx";
import { Ep6SaudeInfantil, calcularTemposEp6, DURACAO_MINIMA_EP6 } from "./Ep6SaudeInfantil.jsx";
import { Ep7GravidezAdolescencia, calcularTemposEp7, DURACAO_MINIMA_EP7 } from "./Ep7GravidezAdolescencia.jsx";
import { Ep8PibHabitante, calcularTemposEp8, DURACAO_MINIMA_EP8 } from "./Ep8PibHabitante.jsx";
import { Ep9Saneamento, calcularTemposEp9, DURACAO_MINIMA_EP9 } from "./Ep9Saneamento.jsx";
import { Ep5Educacao, calcularTemposEp5, DURACAO_MINIMA_EP5 } from "./Ep5Educacao.jsx";
import { EpCidade, calcularTemposCidade, duracaoMinimaCidade } from "./EpCidade.jsx";

// Lista de vídeos que aparecem no estúdio (npm run estudio) e que podem ser renderizados.
// A duração final de cada um é calculada pela narração (ver src/tempo.js).
export function Root() {
  return (
    <>
      <Composition
        id="Ep1-ReceitaPorHabitante"
        component={Ep1ReceitaPorHabitante}
        calculateMetadata={calcularTemposEp1}
        defaultProps={{ cenas: [] }}
        durationInFrames={DURACAO_MINIMA_EP1}
        fps={FPS}
        width={LARGURA}
        height={ALTURA}
      />
      <Composition
        id="Ep2-Desigualdade"
        component={Ep2Desigualdade}
        calculateMetadata={calcularTemposEp2}
        defaultProps={{ cenas: [] }}
        durationInFrames={DURACAO_MINIMA_EP2}
        fps={FPS}
        width={LARGURA}
        height={ALTURA}
      />
      <Composition
        id="Ep3-Desemprego"
        component={Ep3Desemprego}
        calculateMetadata={calcularTemposEp3}
        defaultProps={{ cenas: [] }}
        durationInFrames={DURACAO_MINIMA_EP3}
        fps={FPS}
        width={LARGURA}
        height={ALTURA}
      />
      <Composition
        id="Ep4-Seguranca"
        component={Ep4Seguranca}
        calculateMetadata={calcularTemposEp4}
        defaultProps={{ cenas: [] }}
        durationInFrames={DURACAO_MINIMA_EP4}
        fps={FPS}
        width={LARGURA}
        height={ALTURA}
      />
      {PECAS.map(([id, C, w, h, props]) => <Still key={id} id={`Banner-${id}`} component={C} defaultProps={props} width={w} height={h} />)}
      <Still id="Story-Pesquisas" component={StoryPesquisas} width={1080} height={1920} />
      <Still id="Feed-Pesquisas" component={FeedPesquisas} width={1080} height={1350} />
      {Object.entries(CARROSSEIS).flatMap(([nome, c]) =>
        c.slides.map((_, i) => (
          <Still
            key={`${nome}-${i}`}
            id={`Carrossel-${nome}-${String(i + 1).padStart(2, "0")}`}
            component={SlideCarrossel}
            defaultProps={{ carrossel: nome, indice: i }}
            width={LARGURA_CARROSSEL}
            height={ALTURA_CARROSSEL}
          />
        ))
      )}
      <Composition
        id="Ep5-Educacao"
        component={Ep5Educacao}
        calculateMetadata={calcularTemposEp5}
        defaultProps={{ cenas: [] }}
        durationInFrames={DURACAO_MINIMA_EP5}
        fps={FPS}
        width={LARGURA}
        height={ALTURA}
      />
      <Composition
        id="Ep6-SaudeInfantil"
        component={Ep6SaudeInfantil}
        calculateMetadata={calcularTemposEp6}
        defaultProps={{ cenas: [] }}
        durationInFrames={DURACAO_MINIMA_EP6}
        fps={FPS}
        width={LARGURA}
        height={ALTURA}
      />
      <Composition
        id="Ep7-GravidezAdolescencia"
        component={Ep7GravidezAdolescencia}
        calculateMetadata={calcularTemposEp7}
        defaultProps={{ cenas: [] }}
        durationInFrames={DURACAO_MINIMA_EP7}
        fps={FPS}
        width={LARGURA}
        height={ALTURA}
      />
      <Composition
        id="Ep8-PibHabitante"
        component={Ep8PibHabitante}
        calculateMetadata={calcularTemposEp8}
        defaultProps={{ cenas: [] }}
        durationInFrames={DURACAO_MINIMA_EP8}
        fps={FPS}
        width={LARGURA}
        height={ALTURA}
      />
      <Composition
        id="Ep9-Saneamento"
        component={Ep9Saneamento}
        calculateMetadata={calcularTemposEp9}
        defaultProps={{ cenas: [] }}
        durationInFrames={DURACAO_MINIMA_EP9}
        fps={FPS}
        width={LARGURA}
        height={ALTURA}
      />
      {STORIES.flatMap((d) => ["quiz", "resposta", "chamada"].map((tela, i) => (
        <Still key={`${d.id}-${tela}`} id={`Story-${d.id}-${i + 1}-${tela}`} component={StoryTela} defaultProps={{ dia: d.id, tela }} width={LARGURA} height={ALTURA} />
      )))}
      {Object.keys(DUELOS).map((nome) => (
        <Composition key={nome} id={`Duelo-${nome}`} component={Duelo} calculateMetadata={calcularTemposDuelo} defaultProps={{ nome, cenas: [] }} durationInFrames={duracaoMinimaDuelo(nome)} fps={FPS} width={LARGURA} height={ALTURA} />
      ))}
      {Object.keys(HISTORIAS).map((nome) => (
        <Composition key={nome} id={`Historia-${nome}`} component={Historia} calculateMetadata={calcularTemposHistoria} defaultProps={{ nome, cenas: [] }} durationInFrames={duracaoMinimaHistoria(nome)} fps={FPS} width={LARGURA} height={ALTURA} />
      ))}
      {Object.keys(CONTAGENS).map((nome) => (
        <Composition key={nome} id={`Contagem-${nome}`} component={Contagem} calculateMetadata={calcularTemposContagem} defaultProps={{ nome, cenas: [] }} durationInFrames={duracaoMinimaContagem(nome)} fps={FPS} width={LARGURA} height={ALTURA} />
      ))}
      {dados.cidades.map((c) => (
        <Composition
          key={c.nome}
          id={`Cidade-${slug(c.nome)}`}
          component={EpCidade}
          calculateMetadata={calcularTemposCidade}
          defaultProps={{ cidade: c.nome, cenas: [] }}
          durationInFrames={duracaoMinimaCidade(c.nome)}
          fps={FPS}
          width={LARGURA}
          height={ALTURA}
        />
      ))}
    </>
  );
}
