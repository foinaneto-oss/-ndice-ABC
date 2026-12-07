import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import dados from "../dados/abc.json";
import md from "../dados/desigualdade.json";
import extra from "../dados/desigualdade-extra.json";
import { COR, FONTE } from "./tema.js";
import { calcularTempos, porId } from "./tempo.js";
import { montarDuelos } from "./duelos.js";
import { Topo, Titulo, Legenda, Fonte, TINTA, lin, mola } from "./Contagem.jsx";

// Vídeos de duelo entre duas cidades (mesmo visual claro das contagens). Configuração em duelos.js.
export const DUELOS = montarDuelos(dados, md, extra);
export const calcularTemposDuelo = calcularTempos((p) => DUELOS[p.nome].pasta, (p) => DUELOS[p.nome].roteiro);
export const duracaoMinimaDuelo = (nome) => DUELOS[nome].roteiro.reduce((s, c) => s + c.minimo, 0);

const COR_A = TINTA;
const COR_B = COR.dourado;
const CINZA = "rgba(10,33,64,.42)";

// Silhueta da cidade, encaixada num quadrado
function Silhueta({ cidade, cor, tamanho }) {
  const [x0, y0, x1, y1] = cidade.caixa;
  const lado = Math.max(x1 - x0, y1 - y0) * 1.1;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  return (
    <svg width={tamanho} height={tamanho} viewBox={`${cx - lado / 2} ${cy - lado / 2} ${lado} ${lado}`}>
      <path d={cidade.desenho} fill={cor} stroke="#fff" strokeWidth={lado / 90} strokeLinejoin="round" />
    </svg>
  );
}

// Dois painéis frente a frente; com placar, vira a tela de resultado
function Frente({ A, B, inicio, embaixo, topo = 560 }) {
  const f = useCurrentFrame();
  const painel = (cidade, cor, lado, i) => {
    const s = mola(f, inicio + i * 6, 15);
    return (
      <div style={{ width: 430, textAlign: "center", transform: `translateX(${(1 - s) * (lado === "esq" ? -260 : 260)}px)`, opacity: s }}>
        <Silhueta cidade={cidade} cor={cor} tamanho={380} />
        <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 50, color: TINTA, marginTop: 22, lineHeight: 1.05 }}>{cidade.curto}</div>
        {embaixo && <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 130, lineHeight: 1.15, color: lado === "esq" ? COR_A : COR_B, opacity: lin(f, inicio + 18, inicio + 34) }}>{embaixo[lado === "esq" ? 0 : 1]}</div>}
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", top: topo, left: 40, right: 40, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      {painel(A, COR_A, "esq", 0)}
      <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 70, color: COR.vermelho, marginTop: 150, transform: `scale(${mola(f, inicio + 16, 10)})` }}>×</div>
      {painel(B, COR_B, "dir", 1)}
    </div>
  );
}

function Placar({ A, B, a, b }) {
  const lado = (c, n, cor, alinha) => (
    <div style={{ width: 380, display: "flex", flexDirection: alinha === "left" ? "row" : "row-reverse", alignItems: "center", gap: 22 }}>
      <div style={{ width: 118, height: 100, background: cor, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTE.numero, fontWeight: 600, fontSize: 64, borderRadius: 12 }}>{n}</div>
      <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 38, lineHeight: 1.05, color: TINTA, textAlign: alinha }}>{c.curto}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 455, left: 60, right: 60, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      {lado(A, a, COR_A, "left")}
      <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 44, color: COR.vermelho }}>×</div>
      {lado(B, b, COR_B, "right")}
    </div>
  );
}

const quandoLinha = (c, i, n) => c.inicio + 12 + Math.round((i * (c.duracao * 0.72)) / n);

function Rodada({ linhas, c }) {
  const f = useCurrentFrame();
  const alt = Math.min(94, 800 / linhas.length);
  return (
    <div style={{ position: "absolute", top: 610, left: 50, right: 50 }}>
      {linhas.map((l, i) => {
        const q = quandoLinha(c, i, linhas.length);
        const p = lin(f, q, q + 12);
        const valor = (v, quem, cor) => {
          const ganhou = l.vence === quem;
          return (
            <div style={{ width: 240, height: alt - 14, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 10, background: ganhou ? cor : "rgba(10,33,64,.06)", color: ganhou ? "#fff" : CINZA, fontFamily: FONTE.numero, fontWeight: 600, fontSize: 38, whiteSpace: "nowrap", transform: `scale(${ganhou ? 0.92 + 0.08 * mola(f, q + 6, 11) : 1})` }}>{v}</div>
          );
        };
        return (
          <div key={l.id} style={{ height: alt, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
            {valor(l.va, "A", COR_A)}
            <div style={{ flex: 1, textAlign: "center", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 31, lineHeight: 1.1, color: TINTA, padding: "0 12px" }}>
              {l.nome}
              {l.vence === "=" && <div style={{ fontSize: 22, color: COR.vermelho, letterSpacing: "0.1em" }}>EMPATE</div>}
            </div>
            {valor(l.vb, "B", COR_B)}
          </div>
        );
      })}
    </div>
  );
}

export function Duelo({ nome, cenas }) {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const cfg = DUELOS[nome];
  if (!cfg || !cenas?.length) return null;
  const { A, B, rodadas } = cfg;
  const C = porId(cenas);
  const atual = [...cenas].reverse().find((c) => f >= c.inicio) ?? cenas[0];

  // pontos já revelados (acumula as duas rodadas)
  const pontos = (quem) =>
    rodadas.reduce((s, r, k) => s + r.filter((l, i) => l.vence === quem && f >= quandoLinha(C[`rodada${k + 1}`], i, r.length) + 6).length, 0);

  const titulos = {
    abertura: [["QUEM FICA"], ["NA FRENTE?", "dourado"]],
    regra: [["18 INDICADORES"], ["1 PONTO CADA", "dourado"]],
    rodada1: [["SAÚDE E EDUCAÇÃO"]],
    rodada2: [["TRABALHO E CIDADE"]],
    resultado: cfg.resultado,
    virada: cfg.virada.titulo,
    fim: [["CONCORDA COM"], ["O PLACAR?", "dourado"]],
  };
  const emRodada = atual.id === "rodada1" || atual.id === "rodada2";
  const legendas = cenas.filter((c) => cfg.legendas[c.id]).map((c) => ({ de: c.inicio + 6, ate: c.inicio + c.duracao, l: cfg.legendas[c.id] }));
  const volume = (q) => interpolate(q, [0, 15, durationInFrames - 40, durationInFrames], [0, 0.13, 0.13, 0], { extrapolateRight: "clamp" });
  const sons = [
    ["impacto", C.abertura.inicio + 16],
    ["whoosh", C.rodada1.inicio],
    ["whoosh", C.rodada2.inicio],
    ...rodadas.flatMap((r, k) => r.map((_, i) => ["pop", quandoLinha(C[`rodada${k + 1}`], i, r.length)])),
    ["impacto", C.resultado.inicio + 18],
    ["transicao", C.virada.inicio],
    ["final", C.fim.inicio],
  ];

  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 30%, #FFFFFF 0%, ${COR.papel} 55%, #ECE7DA 100%)` }}>
      <Audio src={staticFile("trilha.mp3")} volume={volume} />
      {cenas.filter((c) => c.audio).map((c) => (
        <Sequence key={c.id} from={c.inicio} durationInFrames={c.duracao}>
          <Audio src={staticFile(c.audio)} volume={1} />
        </Sequence>
      ))}
      {sons.map(([som, q], i) => (
        <Sequence key={i} from={q} durationInFrames={50}>
          <Audio src={staticFile(`sfx/${som}.mp3`)} volume={som === "impacto" ? 0.4 : som === "pop" ? 0.16 : 0.25} />
        </Sequence>
      ))}

      <Topo />
      <Titulo key={`titulo-${atual.id}`} linhas={titulos[atual.id]} inicio={atual.inicio} />

      {(atual.id === "abertura" || atual.id === "regra") && <Frente A={A} B={B} inicio={0} topo={640} />}
      {emRodada && <Placar A={A} B={B} a={pontos("A")} b={pontos("B")} />}
      {emRodada && <Rodada key={`rodada-${atual.id}`} linhas={rodadas[atual.id === "rodada1" ? 0 : 1]} c={C[atual.id]} />}
      {atual.id === "resultado" && <Frente key="r" A={A} B={B} inicio={atual.inicio} embaixo={[pontos("A"), pontos("B")]} topo={580} />}
      {atual.id === "virada" && <Frente key="v" A={A} B={B} inicio={atual.inicio} embaixo={[`${A.rankingGeral}º`, `${B.rankingGeral}º`]} topo={580} />}
      {atual.id === "fim" && <Frente key="f" A={A} B={B} inicio={atual.inicio} topo={640} />}

      {!emRodada && <Legenda legendas={legendas} topo={1340} />}
      <Fonte texto={cfg.fonte} topo={1525} />
    </AbsoluteFill>
  );
}
