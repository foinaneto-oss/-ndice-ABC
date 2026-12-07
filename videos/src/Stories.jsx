import React from "react";
import { AbsoluteFill } from "remotion";
import dados from "../dados/abc.json";
import md from "../dados/desigualdade.json";
import extra from "../dados/desigualdade-extra.json";
import popEstimada from "../dados/populacao-estimada.json";
import { COR, FONTE } from "./tema.js";
import { Topo, TINTA } from "./Contagem.jsx";
import { montarStories } from "./stories.js";

// Telas de story (1080×1920), mesmo visual claro das contagens. Zona segura: topo 250 px e base 340 px livres.
export const STORIES = montarStories(dados, md, extra, popEstimada);
const LETRAS = ["A", "B", "C", "D"];
const fundo = { background: `radial-gradient(120% 80% at 50% 30%, #FFFFFF 0%, ${COR.papel} 55%, #ECE7DA 100%)` };

function Etiqueta({ children, cor = COR.dourado }) {
  return <div style={{ display: "inline-block", background: cor, color: "#fff", fontFamily: FONTE.texto, fontWeight: 700, fontSize: 34, letterSpacing: "0.12em", padding: "10px 24px", borderRadius: 10 }}>{children}</div>;
}

function Quiz({ d }) {
  const q = d.quiz;
  return (
    <>
      <div style={{ position: "absolute", top: 380, left: 80, right: 80, textAlign: "center" }}>
        <Etiqueta>QUIZ DO ÍNDICE</Etiqueta>
        <div style={{ marginTop: 50 }}>
          {q.pergunta.map((l, i) => (
            <div key={i} style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 68, lineHeight: 1.12, color: TINTA, letterSpacing: "-0.01em" }}>{l}</div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", top: 870, left: 90, right: 90 }}>
        {q.opcoes.map((o, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, background: "#fff", border: `4px solid ${TINTA}`, borderRadius: 22, padding: "22px 28px", marginBottom: 26, boxShadow: "0 6px 0 rgba(10,33,64,.18)" }}>
            <div style={{ width: 70, height: 70, borderRadius: "50%", background: TINTA, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTE.texto, fontWeight: 700, fontSize: 38, flexShrink: 0 }}>{LETRAS[i]}</div>
            <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: o.length > 22 ? 40 : 46, color: TINTA }}>{o}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", top: 1480, left: 0, right: 0, textAlign: "center", fontFamily: FONTE.texto, fontWeight: 700, fontSize: 40, color: COR.vermelho }}>Pensou? A resposta está no próximo story ➜</div>
    </>
  );
}

function Resposta({ d }) {
  const r = d.resposta;
  const certa = d.quiz.opcoes[d.quiz.certa];
  const base = r.base ?? 0;
  const max = Math.max(...r.lista.map((x) => x.v));
  const larg = (v) => `${Math.max(3, ((v - base) / (max - base)) * 100)}%`;
  return (
    <>
      <div style={{ position: "absolute", top: 340, left: 80, right: 80, textAlign: "center" }}>
        <Etiqueta cor={TINTA}>RESPOSTA: {LETRAS[d.quiz.certa]}) {certa.toUpperCase()}</Etiqueta>
        <div style={{ marginTop: 34 }}>
          {r.titulo.map((l, i) => (
            <div key={i} style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 92, lineHeight: 1.02, color: COR.dourado, letterSpacing: "-0.02em" }}>{l}</div>
          ))}
        </div>
        <div style={{ fontFamily: FONTE.texto, fontWeight: 500, fontSize: 38, lineHeight: 1.3, color: TINTA, marginTop: 26 }}>{r.texto}</div>
      </div>
      <div style={{ position: "absolute", top: 930, left: 80, right: 80 }}>
        {r.lista.map((x) => {
          const bom = r.destaque.includes(x.nome);
          const mau = (r.ruim || []).includes(x.nome);
          const cor = bom ? COR.dourado : mau ? COR.vermelho : TINTA;
          return (
            <div key={x.nome} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONTE.texto, fontWeight: 700, fontSize: 30, color: bom || mau ? cor : TINTA }}>
                <span>{x.nome}</span>
                <span style={{ fontFamily: FONTE.numero }}>{r.formato(x.v)}</span>
              </div>
              <div style={{ height: 22, background: "rgba(10,33,64,.08)", marginTop: 6 }}>
                <div style={{ height: "100%", width: larg(x.v), background: cor, opacity: bom || mau ? 1 : 0.85 }} />
              </div>
            </div>
          );
        })}
        <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: 22, letterSpacing: "0.08em", color: "rgba(10,33,64,.5)", marginTop: 8 }}>{r.unidade}</div>
      </div>
      <div style={{ position: "absolute", top: 1545, left: 90, right: 90, textAlign: "center", fontFamily: FONTE.texto, fontSize: 24, color: "rgba(10,33,64,.55)" }}>Fonte: {r.fonte}</div>
    </>
  );
}

function Chamada({ d }) {
  return (
    <>
      <div style={{ position: "absolute", top: 400, left: 80, right: 80, textAlign: "center" }}>
        <Etiqueta>HOJE NO ÍNDICE ABC</Etiqueta>
        <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 64, color: TINTA, marginTop: 30 }}>{d.data}</div>
      </div>
      <div style={{ position: "absolute", top: 700, left: 90, right: 90 }}>
        {d.chamada.map(([hora, titulo, tipo]) => (
          <div key={hora} style={{ background: "#fff", borderLeft: `14px solid ${COR.dourado}`, borderRadius: 18, padding: "34px 36px", marginBottom: 40, boxShadow: "0 8px 24px rgba(10,33,64,.10)" }}>
            <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 56, color: COR.dourado }}>{hora}</div>
            <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: titulo.length > 28 ? 46 : 54, lineHeight: 1.1, color: TINTA, marginTop: 8 }}>{titulo}</div>
            <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: 30, color: "rgba(10,33,64,.55)", marginTop: 10, textTransform: "uppercase", letterSpacing: "0.08em" }}>{tipo}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", top: 1460, left: 0, right: 0, textAlign: "center", fontFamily: FONTE.texto, fontWeight: 700, fontSize: 40, color: TINTA }}>Ativa as notificações do perfil 🔔</div>
    </>
  );
}

const TELAS = { quiz: Quiz, resposta: Resposta, chamada: Chamada };
export function StoryTela({ dia, tela }) {
  const d = STORIES.find((x) => x.id === dia);
  const C = TELAS[tela];
  return (
    <AbsoluteFill style={fundo}>
      <Topo />
      <C d={d} />
    </AbsoluteFill>
  );
}
