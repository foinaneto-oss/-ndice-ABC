import React from "react";
import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import dados from "../dados/abc.json";
import md from "../dados/desigualdade.json";
import { COR, FONTE } from "./tema.js";
import { Fundo, Cabecalho, Rodape, NumeroGrande, Mapa, Encerramento, FaixasDeAudio, Legendas, Cena, Transicoes, anima, caixaDaCidade, misturaCaixa } from "./componentes.jsx";
import { roteiroEp4, pastaEp4, umDecimal } from "./roteiros.js";
import { calcularTempos, porId } from "./tempo.js";

// Episódio 4 — segurança no ABC (DataSUS/SIM 2023, via Mapa da Desigualdade 2026).
export const calcularTemposEp4 = calcularTempos(pastaEp4, () => roteiroEp4(md));
export const DURACAO_MINIMA_EP4 = roteiroEp4(md).reduce((s, c) => s + c.minimo, 0);

const cidades = dados.cidades.map((c) => ({ ...c, ...md.cidades[c.nome] }));
const scs = cidades.find((c) => c.nome === "São Caetano do Sul");
const dia = cidades.find((c) => c.nome === "Diadema");
const porHomicidio = [...cidades].sort((a, b) => a.homicidios - b.homicidios);
const porMulheres = [...cidades].sort((a, b) => b.mulheresMortas - a.mulheresMortas || a.curto.localeCompare(b.curto));
const MEDIA = md.seguranca.homicidios.media;
const CAPITAL = md.seguranca.homicidios.capital;
const maxHom = Math.max(...cidades.map((c) => c.homicidios));
const minHom = Math.min(...cidades.map((c) => c.homicidios));

const CAMERA_TODO = [0, 0, dados.mapa.largura, dados.mapa.altura];
const corHomicidio = (t) => interpolateColors(t, [0, 1], ["#1C3A5E", COR.vermelho]);
const taxa = (v) => umDecimal(v);

// "5×": quantas vezes a taxa de Diadema é a de São Caetano
function Vezes() {
  const f = useCurrentFrame();
  const razao = Math.floor(dia.homicidios / scs.homicidios);
  return (
    <>
      <NumeroGrande valor={razao} formato={(v) => `${Math.round(v)}×`} inicio={8} duracao={28} tamanho={330} topo={560} cor={COR.vermelho} />
      <div style={{ position: "absolute", top: 960, left: 60, right: 140, textAlign: "center", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 38, color: "#fff", opacity: anima(f, 30, 45) }}>
        homicídios em <span style={{ color: COR.vermelho }}>Diadema</span> × <span style={{ color: COR.douradoClaro }}>São Caetano</span>
      </div>
    </>
  );
}

function Marcador({ valor, teto, texto, cor, tracejado, linha, aparece }) {
  return (
    <div style={{ position: "absolute", top: -6, bottom: -6, left: `${(valor / teto) * 100}%`, borderLeft: `3px ${tracejado ? "dashed" : "dotted"} ${cor}`, opacity: aparece }} />
  );
}

function RankingHomicidios() {
  const f = useCurrentFrame();
  const TETO = 8;
  const aparece = anima(f, 60, 80);
  return (
    <div style={{ position: "absolute", top: 400, left: 60, right: 140 }}>
      <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 64, color: "#fff", marginBottom: 12, opacity: anima(f, 0, 15) }}>Homicídios no ABC</div>
      <div style={{ fontFamily: FONTE.texto, fontSize: 28, color: COR.textoSuave, marginBottom: 18, opacity: anima(f, 5, 20) }}>Mortes por 100 mil habitantes · 2023</div>
      <div style={{ display: "flex", gap: 40, marginBottom: 26, fontFamily: FONTE.numero, fontSize: 26, opacity: aparece }}>
        <span style={{ color: COR.douradoClaro }}><span style={{ borderLeft: `3px dotted ${COR.douradoClaro}`, marginRight: 12 }} />capital: {taxa(CAPITAL)}</span>
        <span style={{ color: "rgba(255,255,255,.75)" }}><span style={{ borderLeft: "3px dashed rgba(255,255,255,.6)", marginRight: 12 }} />média da Grande SP: {taxa(MEDIA)}</span>
      </div>
      {porHomicidio.map((c, i) => {
        const p = anima(f, 12 + i * 8, 45 + i * 8);
        const cor = c.homicidios < CAPITAL ? COR.dourado : c.homicidios > MEDIA ? COR.vermelho : COR.azulClaro;
        return (
          <div key={c.nome} style={{ marginBottom: 12, opacity: anima(f, 8 + i * 8, 20 + i * 8) }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 34, color: "#fff", marginBottom: 8 }}>
              <span>{c.curto}</span>
              <span style={{ fontFamily: FONTE.numero }}>{taxa(c.homicidios * p)}</span>
            </div>
            <div style={{ position: "relative", height: 30, background: "rgba(255,255,255,.07)" }}>
              <div style={{ height: "100%", width: `${(c.homicidios / TETO) * 100 * p}%`, background: cor }} />
              <Marcador valor={MEDIA} teto={TETO} cor="rgba(255,255,255,.55)" tracejado aparece={aparece} />
              <Marcador valor={CAPITAL} teto={TETO} cor={COR.douradoClaro} aparece={aparece} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Mulheres assassinadas por 100 mil mulheres: três cidades sem registro, Santo André no topo
function Mulheres() {
  const f = useCurrentFrame();
  const TETO = 2;
  return (
    <div style={{ position: "absolute", top: 400, left: 60, right: 140 }}>
      <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 64, color: "#fff", marginBottom: 12, opacity: anima(f, 0, 15) }}>Mulheres assassinadas</div>
      <div style={{ fontFamily: FONTE.texto, fontSize: 28, color: COR.textoSuave, marginBottom: 40, opacity: anima(f, 5, 20) }}>Por 100 mil mulheres · 2023</div>
      {porMulheres.map((c, i) => {
        const p = anima(f, 12 + i * 7, 40 + i * 7);
        const zero = c.mulheresMortas === 0;
        const cor = i === 0 ? COR.vermelho : COR.azulClaro;
        return (
          <div key={c.nome} style={{ marginBottom: 18, opacity: anima(f, 8 + i * 7, 20 + i * 7) }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 34, color: "#fff", marginBottom: 8 }}>
              <span>{c.curto}</span>
              <span style={{ fontFamily: FONTE.numero, color: zero ? COR.douradoClaro : "#fff" }}>{zero ? "sem registro" : taxa(c.mulheresMortas * p)}</span>
            </div>
            <div style={{ height: 30, background: zero ? "transparent" : "rgba(255,255,255,.07)", borderBottom: zero ? `3px solid ${COR.dourado}` : "none" }}>
              {!zero && <div style={{ height: "100%", width: `${(c.mulheresMortas / TETO) * 100 * p}%`, background: cor }} />}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Ep4Seguranca({ cenas }) {
  const frame = useCurrentFrame();
  const C = porId(cenas);

  // Câmera: tudo → São Caetano (menor) → Diadema (maior)
  let camera = misturaCaixa(CAMERA_TODO, caixaDaCidade(scs, 0.9), anima(frame, C.topo.inicio + 10, C.topo.inicio + 45));
  camera = misturaCaixa(camera, caixaDaCidade(dia, 0.9), anima(frame, C.fim.inicio + 5, C.fim.inicio + 40));

  const mapaVisivel = anima(frame, C.topo.inicio - 15, C.topo.inicio + 5) * (1 - anima(frame, C.ranking.inicio, C.ranking.inicio + 20));
  const calor = anima(frame, C.topo.inicio, C.topo.inicio + 30);
  const foco = frame >= C.topo.inicio + 10 && frame < C.ranking.inicio ? (frame < C.fim.inicio + 5 ? scs : dia) : null;

  const estado = (original, i) => {
    const c = cidades.find((x) => x.nome === original.nome);
    const destaque = foco?.nome === c.nome;
    const t = (c.homicidios - minHom) / (maxHom - minHom);
    return {
      desenho: anima(frame, C.topo.inicio - 15 + i * 4, C.topo.inicio + 5 + i * 4),
      preenchimento: corHomicidio(t * calor),
      contorno: destaque ? (c === scs ? COR.douradoClaro : COR.vermelho) : "rgba(231,212,164,.8)",
      destaque,
      rotulo: foco && !destaque ? 0.35 : 1,
    };
  };

  return (
    <AbsoluteFill>
      <Fundo />
      <FaixasDeAudio cenas={cenas} extras={{ abertura: [["impacto", 10]], mulheres: [["barras", 12]] }} />

      <Cena c={C.abertura}><Vezes /></Cena>

      {mapaVisivel > 0 && <Mapa dados={dados} camera={camera} estado={estado} opacidade={mapaVisivel} topo={340} />}

      <Cena c={C.topo}>
        <NumeroGrande valor={scs.homicidios} formato={taxa} inicio={Math.max(20, C.topo.quadroDestaque - 6)} duracao={30} rotulo="homicídios por 100 mil hab." cor={COR.douradoClaro} topo={1000} />
      </Cena>
      <Cena c={C.fim}>
        <NumeroGrande valor={dia.homicidios} formato={taxa} inicio={Math.max(20, C.fim.quadroDestaque - 6)} duracao={30} rotulo="homicídios por 100 mil hab." topo={1000} />
      </Cena>
      <Cena c={C.ranking}><RankingHomicidios /></Cena>
      <Cena c={C.mulheres}><Mulheres /></Cena>
      <Cena c={C.encerramento}>
        <Encerramento chamada="Qual tema você quer no próximo?" frameLocal={frame - C.encerramento.inicio} />
      </Cena>

      {frame < C.encerramento.inicio && <Cabecalho episodio="EP. 4" />}
      <Transicoes cenas={cenas} />
      <Legendas cenas={cenas} />

      <Rodape texto="Fonte: DataSUS/SIM, 2023 (óbitos por homicídio e mortes de mulheres por agressão) · via Mapa da Desigualdade 2026 da RMSP (Rede Nossa São Paulo e Instituto Cidades Sustentáveis)" />
    </AbsoluteFill>
  );
}
