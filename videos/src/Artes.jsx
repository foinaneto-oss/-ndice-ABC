import React from "react";
import { AbsoluteFill } from "remotion";
import { COR, FONTE } from "./tema.js";
import { Fundo, Logo } from "./componentes.jsx";

// Artes estáticas de chamada para as pesquisas (story 1080×1920 e feed 1080×1350).
// As pesquisas abertas ficam listadas aqui; troque quando abrir ou fechar alguma.
const PESQUISAS = [
  { titulo: "Segurança", sub: "e sensação de segurança", icone: "escudo" },
  { titulo: "Mobilidade", sub: "e transporte", icone: "onibus" },
  { titulo: "Trabalho", sub: "renda e custo de vida", icone: "moeda" },
  { titulo: "Redes sociais", sub: "e informação", icone: "celular" },
];

function Icone({ tipo, tamanho = 64, cor = COR.douradoClaro }) {
  const p = { fill: "none", stroke: cor, strokeWidth: 6, strokeLinecap: "round", strokeLinejoin: "round" };
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 64 64">
      {tipo === "escudo" && (<><path d="M32 6 L54 14 V30 C54 44 44 54 32 58 C20 54 10 44 10 30 V14 Z" {...p} /><path d="M22 32 L29 39 L43 25" {...p} /></>)}
      {tipo === "onibus" && (<><rect x="12" y="8" width="40" height="40" rx="7" {...p} /><path d="M12 30 H52" {...p} /><path d="M20 48 V56 M44 48 V56" {...p} /><circle cx="21" cy="39" r="2.5" fill={cor} /><circle cx="43" cy="39" r="2.5" fill={cor} /></>)}
      {tipo === "moeda" && (<><circle cx="32" cy="32" r="24" {...p} /><path d="M39 22 C36 19 25 19 25 26 C25 33 39 30 39 38 C39 45 27 45 24 41 M32 14 V19 M32 45 V50" {...p} /></>)}
      {tipo === "celular" && (<><rect x="18" y="6" width="28" height="52" rx="6" {...p} /><path d="M28 50 H36" {...p} /><path d="M25 22 h14 M25 30 h10" {...p} /></>)}
    </svg>
  );
}

function Marca({ tamanho = 64 }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <Logo tamanho={tamanho} />
      <div style={{ lineHeight: 1.05 }}>
        <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: tamanho * 0.5, color: "#fff" }}>Índice ABC</div>
        <div style={{ fontFamily: FONTE.texto, fontSize: tamanho * 0.2, letterSpacing: "0.08em", color: COR.textoSuave, textTransform: "uppercase" }}>Instituto Índice e Desenvolvimento do ABC</div>
      </div>
    </div>
  );
}

function Etiqueta({ children }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 14, background: COR.dourado, color: COR.fundo, fontFamily: FONTE.texto, fontWeight: 700, fontSize: 30, letterSpacing: "0.08em", padding: "10px 22px", textTransform: "uppercase" }}>
      <span style={{ width: 14, height: 14, borderRadius: "50%", background: COR.fundo }} />
      {children}
    </div>
  );
}

function Cartao({ p, grande, coluna }) {
  return (
    <div style={{ display: "flex", flexDirection: coluna ? "column" : "row", alignItems: coluna ? "flex-start" : "center", gap: coluna ? 18 : 26, background: "rgba(255,255,255,.06)", borderLeft: `6px solid ${COR.dourado}`, padding: coluna ? "30px 30px" : grande ? "22px 30px" : "26px 28px" }}>
      <Icone tipo={p.icone} tamanho={coluna ? 66 : grande ? 62 : 60} />
      <div>
        <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: grande ? 40 : 38, color: "#fff", lineHeight: 1.1 }}>{p.titulo}</div>
        <div style={{ fontFamily: FONTE.texto, fontSize: grande ? 28 : 26, color: COR.textoSuave, marginTop: 4 }}>{p.sub}</div>
      </div>
    </div>
  );
}

// Story: deixa ~280px no topo e ~420px embaixo livres pra interface do Instagram e o adesivo de link
export function StoryPesquisas() {
  return (
    <AbsoluteFill>
      <Fundo />
      <div style={{ position: "absolute", top: 230, left: 80, right: 80 }}>
        <Marca tamanho={64} />
        <div style={{ marginTop: 50 }}><Etiqueta>Pesquisas abertas</Etiqueta></div>
        <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 100, color: "#fff", lineHeight: 1.0, marginTop: 28, letterSpacing: "-0.01em" }}>
          Sua opinião <span style={{ color: COR.douradoClaro }}>vira dado.</span>
        </div>
        <div style={{ fontFamily: FONTE.texto, fontSize: 34, color: COR.textoSuave, marginTop: 22, lineHeight: 1.35 }}>
          Responda as pesquisas do Índice ABC e ajude a mostrar como é viver no Grande ABC.
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 36 }}>
          {PESQUISAS.map((p) => <Cartao key={p.titulo} p={p} grande />)}
        </div>
        <div style={{ fontFamily: FONTE.numero, fontSize: 27, color: COR.douradoClaro, marginTop: 26 }}>★ Cada pesquisa respondida soma pontos no seu saldo</div>
      </div>
      <div style={{ position: "absolute", bottom: 310, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 40, color: "#fff" }}>Toque no link e responda</div>
        <svg width="60" height="60" viewBox="0 0 60 60" style={{ marginTop: 10 }}>
          <path d="M30 8 V48 M14 34 L30 50 L46 34" fill="none" stroke={COR.douradoClaro} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </AbsoluteFill>
  );
}

// Feed 4:5
export function FeedPesquisas() {
  return (
    <AbsoluteFill>
      <Fundo />
      <div style={{ position: "absolute", top: 80, left: 80, right: 80 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Marca tamanho={60} />
        </div>
        <div style={{ marginTop: 64 }}><Etiqueta>4 pesquisas abertas</Etiqueta></div>
        <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 96, color: "#fff", lineHeight: 1.02, marginTop: 30, letterSpacing: "-0.01em" }}>
          Como você vive <span style={{ color: COR.douradoClaro }}>o Grande ABC?</span>
        </div>
        <div style={{ fontFamily: FONTE.texto, fontSize: 34, color: COR.textoSuave, marginTop: 24, lineHeight: 1.35 }}>
          Sua resposta vira dado público sobre as 7 cidades.
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 52 }}>
          {PESQUISAS.map((p) => <Cartao key={p.titulo} p={p} coluna />)}
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 70, left: 80, right: 80, display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderTop: `2px solid rgba(231,212,164,.35)`, paddingTop: 30 }}>
        <div>
          <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 36, color: "#fff" }}>Responda em indiceabc.com.br</div>
          <div style={{ fontFamily: FONTE.numero, fontSize: 26, color: COR.douradoClaro, marginTop: 8 }}>★ Cada pesquisa soma pontos no seu saldo</div>
        </div>
        <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: 26, color: COR.textoSuave, textAlign: "right" }}>link na bio</div>
      </div>
    </AbsoluteFill>
  );
}
