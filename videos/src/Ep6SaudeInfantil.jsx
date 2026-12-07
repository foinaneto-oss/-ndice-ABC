import React from "react";
import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import dados from "../dados/abc.json";
import md from "../dados/desigualdade.json";
import { COR, FONTE } from "./tema.js";
import { Fundo, Cabecalho, Rodape, NumeroGrande, Mapa, Encerramento, FaixasDeAudio, Legendas, Cena, Transicoes, anima, caixaDaCidade, misturaCaixa } from "./componentes.jsx";
import { roteiroEp6, pastaEp6, umDecimal } from "./roteiros.js";
import { calcularTempos, porId } from "./tempo.js";

// Episódio 6 — saúde das crianças (DataSUS 2023 e SISVAN 2024, via Mapa da Desigualdade 2026).
export const calcularTemposEp6 = calcularTempos(pastaEp6, () => roteiroEp6(md));
export const DURACAO_MINIMA_EP6 = roteiroEp6(md).reduce((s, c) => s + c.minimo, 0);

const cidades = dados.cidades.map((c) => ({ ...c, ...md.cidades[c.nome] }));
const scs = cidades.find((c) => c.nome === "São Caetano do Sul");
const maua = cidades.find((c) => c.nome === "Mauá");
const porMortalidade = [...cidades].sort((a, b) => a.mortInfantil - b.mortInfantil);
const porObesidade = [...cidades].sort((a, b) => b.obesidadeInfantil - a.obesidadeInfantil);
const MEDIA = md.saude.mortInfantil.media;
const MEDIA_OB = md.saude.obesidadeInfantil.media;
const maxM = Math.max(...cidades.map((c) => c.mortInfantil));
const minM = Math.min(...cidades.map((c) => c.mortInfantil));

const CAMERA_TODO = [0, 0, dados.mapa.largura, dados.mapa.altura];
const corMort = (t) => interpolateColors(t, [0, 1], ["#1C3A5E", COR.vermelho]);
const taxa = (v) => umDecimal(v);

// "3×": quantas vezes a mortalidade infantil de Mauá é a de São Caetano
function Vezes() {
  const f = useCurrentFrame();
  const razao = Math.floor(maua.mortInfantil / scs.mortInfantil);
  return (
    <>
      <NumeroGrande valor={razao} formato={(v) => `${Math.round(v)}×`} inicio={8} duracao={28} tamanho={330} topo={560} cor={COR.vermelho} />
      <div style={{ position: "absolute", top: 960, left: 60, right: 140, textAlign: "center", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 38, color: "#fff", opacity: anima(f, 30, 45) }}>
        mortalidade infantil em <span style={{ color: COR.vermelho }}>Mauá</span> × <span style={{ color: COR.douradoClaro }}>São Caetano</span>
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

export function Ep6SaudeInfantil({ cenas }) {
  const frame = useCurrentFrame();
  const C = porId(cenas);

  // Câmera: tudo → São Caetano (menor) → Mauá (maior)
  let camera = misturaCaixa(CAMERA_TODO, caixaDaCidade(scs, 0.9), anima(frame, C.topo.inicio + 10, C.topo.inicio + 45));
  camera = misturaCaixa(camera, caixaDaCidade(maua, 0.9), anima(frame, C.fim.inicio + 5, C.fim.inicio + 40));

  const mapaVisivel = anima(frame, C.topo.inicio - 15, C.topo.inicio + 5) * (1 - anima(frame, C.ranking.inicio, C.ranking.inicio + 20));
  const calor = anima(frame, C.topo.inicio, C.topo.inicio + 30);
  const foco = frame >= C.topo.inicio + 10 && frame < C.ranking.inicio ? (frame < C.fim.inicio + 5 ? scs : maua) : null;

  const estado = (original, i) => {
    const c = cidades.find((x) => x.nome === original.nome);
    const destaque = foco?.nome === c.nome;
    const t = (c.mortInfantil - minM) / (maxM - minM);
    return {
      desenho: anima(frame, C.topo.inicio - 15 + i * 4, C.topo.inicio + 5 + i * 4),
      preenchimento: corMort(t * calor),
      contorno: destaque ? (c === scs ? COR.douradoClaro : COR.vermelho) : "rgba(231,212,164,.8)",
      destaque,
      rotulo: foco && !destaque ? 0.35 : 1,
    };
  };

  return (
    <AbsoluteFill>
      <Fundo />
      <FaixasDeAudio cenas={cenas} extras={{ abertura: [["impacto", 10]], obesidade: [["barras", 12]] }} />

      <Cena c={C.abertura}><Vezes /></Cena>

      {mapaVisivel > 0 && <Mapa dados={dados} camera={camera} estado={estado} opacidade={mapaVisivel} topo={340} />}

      <Cena c={C.topo}>
        <NumeroGrande valor={scs.mortInfantil} formato={taxa} inicio={Math.max(20, C.topo.quadroDestaque - 6)} duracao={30} rotulo="mortes por mil nascidos vivos" cor={COR.douradoClaro} topo={1000} />
      </Cena>
      <Cena c={C.fim}>
        <NumeroGrande valor={maua.mortInfantil} formato={taxa} inicio={Math.max(20, C.fim.quadroDestaque - 6)} duracao={30} rotulo="mortes por mil nascidos vivos" topo={1000} />
      </Cena>
      <Cena c={C.ranking}>
        <Barras titulo="Mortalidade infantil" subtitulo="Bebês com menos de 1 ano, por mil nascidos vivos · 2023" lista={porMortalidade} campo="mortInfantil" teto={15} media={MEDIA} rotuloMedia="média da Grande SP" formato={taxa}
          corDe={(c) => (c === scs ? COR.dourado : c.mortInfantil > MEDIA ? COR.vermelho : COR.azulClaro)} />
      </Cena>
      <Cena c={C.obesidade}>
        <Barras titulo="Obesidade infantil" subtitulo="Crianças de 0 a 5 anos · 2024" lista={porObesidade} campo="obesidadeInfantil" teto={12} media={MEDIA_OB} rotuloMedia="média da Grande SP" formato={(v) => `${taxa(v)}%`}
          corDe={(c) => (c === maua ? COR.vermelho : c === scs ? COR.dourado : COR.azulClaro)} />
      </Cena>
      <Cena c={C.encerramento}>
        <Encerramento chamada="Qual tema você quer no próximo?" frameLocal={frame - C.encerramento.inicio} />
      </Cena>

      {frame < C.encerramento.inicio && <Cabecalho episodio="EP. 6" />}
      <Transicoes cenas={cenas} />
      <Legendas cenas={cenas} />

      <Rodape texto="Fonte: DataSUS, 2023 (mortalidade infantil) e SISVAN, 2024 (obesidade infantil) · via Mapa da Desigualdade 2026 (Rede Nossa São Paulo e Instituto Cidades Sustentáveis)" />
    </AbsoluteFill>
  );
}
