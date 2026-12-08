import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import abc from "../dados/abc.json";
import eleicoes from "../dados/eleicoes-2026.json";
import { COR, FONTE } from "./tema.js";
import { Logo } from "./componentes.jsx";
import { calcularTempos } from "./tempo.js";
import { HISTORIAS } from "./historias-eleicoes.js";
import { TINTA, lin, mola, Topo, Legenda, Fonte } from "./Contagem.jsx";

// Vídeos-história das eleições (roteiro em historias-eleicoes.js). Visual claro, igual às contagens.
export const calcularTemposHistoria = calcularTempos((p) => HISTORIAS[p.nome].pasta, (p) => HISTORIAS[p.nome].roteiro);
export const duracaoMinimaHistoria = (nome) => HISTORIAS[nome].roteiro.reduce((s, c) => s + c.minimo, 0);

const DOURADO = COR.dourado;
const SUAVE = "rgba(10,33,64,.55)";
// cores dos destaques no mapa de pontos (sem cor de partido: só para diferenciar)
const PALETA = [DOURADO, "#3E7CB1", "#2E8B7A", "#8A6BB0", "#C77B4A", "#5C8F3A", "#B5577E", "#4A6FA5", "#9C8A3E"];
const mil = (n) => Math.round(n).toLocaleString("pt-BR");
const foto = (sq) => staticFile(`eleicoes/${sq}.jpeg`);
const pct = (v) => `${v.toFixed(1).replace(".", ",")}%`;

// ---------- peças

function Titulo({ linhas, inicio }) {
  const f = useCurrentFrame();
  const s = mola(f, inicio, 15);
  const maior = Math.max(...linhas.map(([t]) => t.length));
  const tam = Math.min(96, Math.floor(1750 / maior));
  return (
    <div style={{ position: "absolute", top: 330, left: 40, right: 40, textAlign: "center", transform: `translateY(${(1 - s) * 30}px)`, opacity: s }}>
      {linhas.map(([texto, cor], i) => (
        <div key={i} style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: tam, lineHeight: 1.04, letterSpacing: "-0.02em", color: cor === "dourado" ? DOURADO : TINTA }}>{texto}</div>
      ))}
    </div>
  );
}

function Selo({ texto, s = 1 }) {
  const cheio = texto.startsWith("ELEIT");
  return (
    <div style={{ display: "inline-block", marginTop: 12, padding: "6px 18px", borderRadius: 8, fontFamily: FONTE.texto, fontWeight: 700, fontSize: 24, letterSpacing: "0.12em",
      background: cheio ? TINTA : "transparent", color: cheio ? "#fff" : TINTA, border: `3px solid ${TINTA}`, transform: `scale(${0.6 + 0.4 * s})`, opacity: s }}>{texto}</div>
  );
}

function Card({ c, largura, votosS, mostrarVotos, selo, seloS, rotulo, ent, duasLinhas }) {
  const alt = Math.round(largura * 1.4);
  return (
    <div style={{ width: largura, textAlign: "center", opacity: ent, transform: `translateY(${(1 - ent) * 40}px)` }}>
      <div style={{ width: largura, height: alt, borderRadius: 18, overflow: "hidden", border: "5px solid #fff", boxShadow: "0 10px 30px rgba(10,33,64,.18)", margin: "0 auto", background: "#ddd" }}>
        <Img src={foto(c.sq)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {rotulo && <div style={{ marginTop: 14, fontFamily: FONTE.texto, fontWeight: 700, fontSize: largura > 200 ? 20 : 17, letterSpacing: "0.1em", color: DOURADO }}>{rotulo}</div>}
      <div style={{ marginTop: rotulo ? 4 : 14, fontFamily: FONTE.texto, fontWeight: 700, fontSize: largura > 200 ? 34 : 27, lineHeight: 1.1, color: TINTA, minHeight: duasLinhas ? (largura > 200 ? 75 : 60) : 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{c.nome}</div>
      <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: largura > 200 ? 26 : 22, color: SUAVE }}>{c.partido}</div>
      {mostrarVotos && (
        <div style={{ marginTop: 8, fontFamily: FONTE.numero, fontWeight: 600, fontSize: largura > 200 ? 46 : 38, color: TINTA, opacity: votosS > 0 ? 1 : 0 }}>
          {mil(c.votos * votosS)}
          <div style={{ fontFamily: FONTE.texto, fontSize: 20, fontWeight: 600, letterSpacing: "0.12em", color: SUAVE }}>VOTOS</div>
        </div>
      )}
      {selo && <Selo texto={selo} s={seloS} />}
    </div>
  );
}

// quando cada item novo aparece dentro da cena (espalhado pela fala)
function momentos(novos, quadrosFala) {
  return Object.fromEntries(novos.map((idx, k) => [idx, 6 + Math.round((k / Math.max(1, novos.length)) * quadrosFala * 0.8)]));
}

function TelaCards({ t, lf, cena, antes, continua }) {
  const n = t.itens.length;
  const largura = t.pequeno ? 160 : n >= 4 ? 220 : n === 3 ? 260 : n === 2 ? 300 : 330;
  const revelar = t.revelar || [];
  const jaVistos = antes?.tela.tipo === "cards" ? antes.tela.revelar || [] : [];
  const quando = momentos(revelar.filter((i) => !jaVistos.includes(i)), cena.quadrosFala);
  const seloEm = Math.round((t.seloDepois ?? 0.5) * cena.quadrosFala);
  const mostrarVotos = t.mostrarVotos !== false;
  const linhas = t.pequeno ? [t.itens.slice(0, 4), t.itens.slice(4)] : [t.itens];
  const topo = t.pequeno ? 600 : n >= 4 ? 640 : 610;
  let k = 0;
  return (
    <div style={{ position: "absolute", top: topo, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
      {linhas.map((linha, li) => (
        <div key={li} style={{ display: "flex", justifyContent: "center", gap: n >= 4 ? 22 : 50 }}>
          {linha.map((c) => {
            const i = k++;
            const ent = continua ? 1 : mola(lf, 4 + i * 5, 14);
            const visto = jaVistos.includes(i);
            const ini = quando[i];
            const votosS = visto ? 1 : ini === undefined ? 0 : lin(lf, ini, ini + 24);
            const selo = t.selos?.[i];
            const anterior = antes?.tela.selos?.[i] === selo && continua;
            return <Card key={i} c={c} largura={largura} ent={ent} votosS={votosS} mostrarVotos={mostrarVotos} rotulo={t.rotulos?.[i]} duasLinhas={n >= 3} selo={selo} seloS={anterior ? 1 : mola(lf, seloEm + i * 6, 12)} />;
          })}
        </div>
      ))}
    </div>
  );
}

function TelaFrase({ t, lf }) {
  return (
    <div style={{ position: "absolute", top: 700, left: 70, right: 70, textAlign: "center" }}>
      {t.frase.map(([texto], i) => {
        const s = mola(lf, 8 + i * 10, 14);
        return <div key={i} style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 76, lineHeight: 1.12, color: TINTA, opacity: s, transform: `translateY(${(1 - s) * 24}px)` }}>{texto}</div>;
      })}
      {t.nota && <div style={{ marginTop: 44, fontFamily: FONTE.texto, fontWeight: 500, fontSize: 34, lineHeight: 1.3, color: SUAVE, opacity: lin(lf, 40, 55) }}>{t.nota}</div>}
    </div>
  );
}

function TelaNumero({ t, lf }) {
  const s = lin(lf, 10, 45);
  return (
    <div style={{ position: "absolute", top: 720, left: 40, right: 40, textAlign: "center" }}>
      <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: t.valor < 100 ? 230 : 170, lineHeight: 1, color: TINTA, opacity: mola(lf, 6) }}>
        {mil(t.valor * s)}<span style={{ fontSize: 90, color: SUAVE }}>{t.depois || ""}</span>
      </div>
      <div style={{ marginTop: 26, fontFamily: FONTE.texto, fontWeight: 700, fontSize: 28, letterSpacing: "0.1em", color: DOURADO, opacity: lin(lf, 25, 40) }}>{t.rotulo}</div>
      {t.nota && <div style={{ marginTop: 26, fontFamily: FONTE.texto, fontWeight: 500, fontSize: 34, color: SUAVE, opacity: lin(lf, 40, 55) }}>{t.nota}</div>}
    </div>
  );
}

function TelaFatia({ t, lf, continua }) {
  const R = 200, E = 64, circ = 2 * Math.PI * R;
  const s = continua ? 1 : lin(lf, 8, 40);
  const pct = t.pct;
  const mostrado = t.inverter ? 100 - pct : pct;
  return (
    <div style={{ position: "absolute", top: 610, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg width={520} height={520} viewBox="0 0 520 520">
        <circle cx={260} cy={260} r={R} fill="none" stroke="rgba(10,33,64,.10)" strokeWidth={E} />
        <circle cx={260} cy={260} r={R} fill="none" stroke={DOURADO} strokeWidth={E} strokeDasharray={`${(circ * pct * s) / 100} ${circ}`} transform="rotate(-90 260 260)" opacity={t.inverter ? 0.35 : 1} />
        {t.inverter && <circle cx={260} cy={260} r={R} fill="none" stroke={TINTA} strokeWidth={E} strokeDasharray={`${(circ * (100 - pct) * lin(lf, 8, 40)) / 100} ${circ}`} transform={`rotate(${-90 + (360 * pct) / 100} 260 260)`} />}
        <text x={260} y={290} textAnchor="middle" style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 104, fill: TINTA }}>{Math.round(mostrado * (t.inverter ? lin(lf, 8, 40) : s))}%</text>
      </svg>
      <div style={{ marginTop: 20, width: 860, textAlign: "center", fontFamily: FONTE.texto, fontWeight: 700, fontSize: 26, lineHeight: 1.35, letterSpacing: "0.08em", color: SUAVE, opacity: lin(lf, 20, 35) }}>{t.rotulo}</div>
    </div>
  );
}

function TelaBarras({ t, lf, cena, antes, continua }) {
  const max = Math.max(...t.linhas.map((l) => l.valor));
  const revelar = t.revelar || [];
  const jaVistos = antes?.tela.tipo === "barras" && antes.tela.linhas === t.linhas ? antes.tela.revelar || [] : [];
  const quando = momentos(revelar.filter((i) => !jaVistos.includes(i)), cena.quadrosFala);
  const alt = t.compacto ? 100 : t.semFoto ? 150 : 122;
  const foto_ = !t.semFoto;
  const W = foto_ ? 560 : 720;
  const fmt = t.formato === "pct" ? pct : t.formato === "reais" ? (v) => `R$ ${mil(v)}` : t.formato === "km" ? (v) => `${v.toFixed(1).replace(".", ",")} km` : mil;
  return (
    <div style={{ position: "absolute", top: t.compacto ? 590 : 620, left: 60, right: 60 }}>
      {t.linhas.map((l, i) => {
        const visto = jaVistos.includes(i);
        const ini = quando[i];
        const ativo = visto || ini !== undefined;
        const s = visto ? 1 : ini === undefined ? 0 : lin(lf, ini, ini + 22);
        const ent = continua ? 1 : mola(lf, 2 + i * 3, 16);
        return (
          <div key={i} style={{ height: alt, display: "flex", alignItems: "center", gap: 18, opacity: ent * (ativo ? 1 : 0.28) }}>
            {foto_ && (
              <div style={{ width: alt * 0.62, height: alt * 0.86, borderRadius: 10, overflow: "hidden", border: "3px solid #fff", boxShadow: "0 4px 12px rgba(10,33,64,.15)", flexShrink: 0 }}>
                <Img src={foto(l.sq)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            )}
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                <span style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: t.compacto ? 28 : 32, color: TINTA }}>{l.nome}</span>
                {l.partido && <span style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: t.compacto ? 22 : 24, color: SUAVE }}>{l.partido}</span>}
                {t.compacto && l.nota && <span style={{ fontFamily: FONTE.texto, fontWeight: 500, fontSize: 20, color: SUAVE, opacity: s }}>· {l.nota}</span>}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 6 }}>
                <div style={{ height: t.compacto ? 22 : 30, width: Math.max(6, (W * l.valor * s) / max), background: i === 0 && t.semFoto ? DOURADO : TINTA, borderRadius: 6 }} />
                <span style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: t.compacto ? 26 : 30, color: TINTA, opacity: s }}>{fmt(l.valor * s)}</span>
              </div>
              {!t.compacto && l.nota && <div style={{ marginTop: 4, fontFamily: FONTE.texto, fontWeight: 500, fontSize: t.compacto ? 19 : 22, color: SUAVE, opacity: s }}>{l.nota}</div>}
            </div>
          </div>
        );
      })}
      <div style={{ marginTop: 6, fontFamily: FONTE.texto, fontWeight: 600, fontSize: 22, letterSpacing: "0.1em", color: "rgba(10,33,64,.4)" }}>{t.unidade}</div>
    </div>
  );
}

function TelaLista({ t, lf, cena }) {
  const cad = t.cadeiras;
  const tamCad = cad > 6 ? 54 : 72;
  return (
    <div style={{ position: "absolute", top: 620, left: 70, right: 70 }}>
      <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
        {Array.from({ length: cad }, (_, i) => {
          const s = mola(lf, 6 + i * 3, 14);
          return <div key={i} style={{ width: tamCad, height: tamCad, borderRadius: tamCad / 2, background: TINTA, transform: `scale(${s})` }} />;
        })}
      </div>
      <div style={{ textAlign: "center", marginTop: 16, fontFamily: FONTE.texto, fontWeight: 700, fontSize: 30, letterSpacing: "0.1em", color: DOURADO, opacity: lin(lf, 10, 25) }}>
        {cad} {cad === 1 ? "CADEIRA" : "CADEIRAS"}
      </div>
      <div style={{ marginTop: 50 }}>
        {t.linhas.map((l, i) => {
          const eleito = l.pos <= cad;
          const s = mola(lf, Math.round(cena.quadrosFala * (0.3 + i * 0.3)), 14);
          return (
            <React.Fragment key={i}>
              {i === 1 && (
                <div style={{ display: "flex", alignItems: "center", gap: 14, margin: "18px 0", opacity: s }}>
                  <div style={{ flex: 1, borderTop: `4px dashed ${DOURADO}` }} />
                  <span style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 22, letterSpacing: "0.12em", color: DOURADO }}>LINHA DE CORTE</span>
                  <div style={{ flex: 1, borderTop: `4px dashed ${DOURADO}` }} />
                </div>
              )}
              {i === 1 && l.pos - t.linhas[0].pos > 1 && <div style={{ textAlign: "center", fontSize: 30, color: SUAVE, marginBottom: 10, opacity: s }}>⋮</div>}
              <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "22px 28px", borderRadius: 16, background: "#fff", boxShadow: "0 6px 20px rgba(10,33,64,.10)", opacity: s, transform: `translateX(${(1 - s) * 60}px)` }}>
                <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 48, color: SUAVE, width: 90 }}>{l.pos}º</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 36, color: TINTA }}>{l.nome}</div>
                  <div style={{ fontFamily: FONTE.numero, fontWeight: 500, fontSize: 30, color: SUAVE }}>{mil(l.votos)} votos</div>
                </div>
                <Selo texto={eleito ? "ELEITO" : "SUPLENTE"} />
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

function Mapa({ largura, children, destaque = [], numeros = {}, lf, continua }) {
  const esc = largura / abc.mapa.largura;
  const nomeCurto = (n) => abc.cidades.find((c) => c.nome === n)?.curto;
  const ROTULO = { "Ribeirão Pires": [645, 195], "Rio Grande da Serra": [720, 425], "Mauá": [560, 235] };
  const pos = (c) => ROTULO[c.nome] || c.centro;
  return (
    <div style={{ position: "relative", width: largura, height: abc.mapa.altura * esc, margin: "0 auto" }}>
      <svg width={largura} height={abc.mapa.altura * esc} viewBox={`0 0 ${abc.mapa.largura} ${abc.mapa.altura}`} style={{ position: "absolute", inset: 0 }}>
        {abc.cidades.map((c) => {
          const d = destaque.includes(c.nome);
          return <path key={c.nome} d={c.desenho} fill={d ? `rgba(199,154,69,${0.45 * (continua ? 1 : lin(lf, 15, 35))})` : "rgba(15,46,82,.05)"} stroke={TINTA} strokeOpacity={0.5} strokeWidth={3} strokeLinejoin="round" />;
        })}
        {children}
      </svg>
      {abc.cidades.filter((c) => destaque.includes(c.nome)).map((c) => (
        <div key={c.nome} style={{ position: "absolute", left: pos(c)[0] * esc - 160, top: pos(c)[1] * esc - 30, width: 320, textAlign: "center", opacity: lin(lf, 25, 40), textShadow: "0 0 8px #F5F2EA, 0 0 8px #F5F2EA" }}>
          <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 26, color: TINTA }}>{nomeCurto(c.nome)}</div>
          {numeros[c.nome] && <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 34, color: TINTA }}>{numeros[c.nome]}</div>}
        </div>
      ))}
    </div>
  );
}

function TelaMapa({ t, lf, continua }) {
  return (
    <div style={{ position: "absolute", top: 560, left: 0, right: 0, opacity: continua ? 1 : lin(lf, 0, 15) }}>
      <Mapa largura={700} destaque={t.destaque} numeros={t.numeros} lf={lf} continua={continua && !t.numeros} />
    </div>
  );
}

const PONTOS = Object.fromEntries(Object.entries(eleicoes.locais).map(([cargo, l]) => [cargo, l.filter((p) => p.x > 0 && p.x < 960 && p.y > 0 && p.y < 1000)]));
// os líderes mais frequentes de cada cargo, para o modo "todos"
const LIDERES = Object.fromEntries(Object.entries(PONTOS).map(([cargo, l]) => {
  const n = {};
  l.forEach((p) => (n[p.sq] = (n[p.sq] || 0) + 1));
  return [cargo, Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([sq]) => sq)];
}));

function TelaPontos({ t, lf, continua, antes }) {
  const pontos = PONTOS[t.cargo];
  const destaques = t.destaques || [];
  const mesmoCargo = antes?.tela.tipo === "pontos" && antes.tela.cargo === t.cargo;
  const corDe = (p) => {
    if (destaques.length) {
      const i = destaques.findIndex((d) => d.sq === p.sq && (!d.cidade || d.cidade === p.cidade));
      return i >= 0 ? PALETA[i] : null;
    }
    if (t.modo === "todos") {
      const i = LIDERES[t.cargo].indexOf(p.sq);
      return i >= 0 ? PALETA[i] : "#9AA6B5";
    }
    return null;
  };
  const largura = 760;
  return (
    <div style={{ position: "absolute", top: 545, left: 0, right: 0, opacity: continua || mesmoCargo ? 1 : lin(lf, 0, 15) }}>
      <Mapa largura={largura} lf={lf} continua>
        {pontos.map((p, i) => {
          const cor = corDe(p);
          const atraso = mesmoCargo ? 0 : (i % 60) * 0.6;
          const s = lin(lf, 6 + atraso, 20 + atraso);
          const sc = cor ? lin(lf, 8, 22) : 1;
          return <circle key={i} cx={p.x} cy={p.y} r={cor ? 7 + 2 * sc : 6} fill={cor || "rgba(10,33,64,.28)"} stroke={cor ? "#fff" : "none"} strokeWidth={1.5} opacity={s} />;
        })}
      </Mapa>
      {destaques.length > 0 && (
        <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "12px 16px", marginTop: 6, padding: "0 30px" }}>
          {destaques.map((d, i) => {
            const s = mola(lf, 10 + i * 8, 14);
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, background: "#fff", borderRadius: 40, padding: "8px 20px 8px 10px", boxShadow: "0 4px 14px rgba(10,33,64,.12)", opacity: s, transform: `scale(${0.8 + 0.2 * s})` }}>
                <div style={{ width: 26, height: 26, borderRadius: 13, background: PALETA[i] }} />
                <span style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 26, color: TINTA }}>{d.nome}</span>
                <span style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: 22, color: SUAVE }}>{d.partido}</span>
                <span style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 26, color: TINTA }}>{d.n}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TelaContagem({ t, lf }) {
  return (
    <div style={{ position: "absolute", top: 640, left: 140, right: 140 }}>
      {t.grupos.map(([nome, n], i) => {
        const s = mola(lf, 8 + i * 10, 14);
        return (
          <div key={nome} style={{ display: "flex", alignItems: "center", gap: 26, height: 118, opacity: s, transform: `translateX(${(1 - s) * 50}px)` }}>
            <div style={{ width: 220, fontFamily: FONTE.texto, fontWeight: 700, fontSize: 52, color: TINTA }}>{nome}</div>
            <div style={{ display: "flex", gap: 14 }}>
              {Array.from({ length: n }, (_, k) => <div key={k} style={{ width: 70, height: 70, borderRadius: 35, background: TINTA }} />)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function TelaFim({ lf, historia }) {
  const s = mola(lf, 10, 14);
  return (
    <div style={{ position: "absolute", top: 720, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, opacity: s, transform: `scale(${0.9 + 0.1 * s})` }}>
      <Logo tamanho={230} cor={TINTA} />
      <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 40, letterSpacing: "0.16em", color: TINTA }}>ÍNDICE ABC</div>
      <div style={{ fontFamily: FONTE.texto, fontWeight: 500, fontSize: 30, color: SUAVE }}>{historia?.assinatura || "Dados oficiais do TSE"}</div>
    </div>
  );
}

// 10 moedas, "de" delas em destaque (ex.: R$ 3 de cada R$ 10)
function TelaMoedas({ t, lf, cena }) {
  const D = 132;
  const destaqueEm = Math.round(cena.quadrosFala * 0.35);
  return (
    <div style={{ position: "absolute", top: 640, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(5, ${D}px)`, gap: 30 }}>
        {Array.from({ length: t.total }, (_, i) => {
          const ent = mola(lf, 4 + i * 2, 14);
          const ouro = i < t.de ? mola(lf, destaqueEm + i * 5, 12) : 0;
          return (
            <div key={i} style={{ width: D, height: D, borderRadius: D / 2, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${(0.5 + 0.5 * ent) * (1 + 0.08 * ouro)})`, opacity: ent * (i < t.de ? 1 : 1 - 0.55 * lin(lf, destaqueEm, destaqueEm + 15)),
              background: ouro > 0 ? `rgba(199,154,69,${ouro})` : "transparent", border: `6px solid ${ouro > 0.5 ? DOURADO : TINTA}`, boxShadow: ouro > 0 ? "0 8px 22px rgba(10,33,64,.18)" : "none" }}>
              <span style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 46, color: ouro > 0.5 ? "#fff" : TINTA }}>R$</span>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 56, fontFamily: FONTE.numero, fontWeight: 600, fontSize: 104, lineHeight: 1, color: TINTA, opacity: lin(lf, destaqueEm, destaqueEm + 15) }}>
        R$ {t.de} <span style={{ fontSize: 60, color: SUAVE }}>de cada</span> R$ {t.total}
      </div>
      <div style={{ marginTop: 22, fontFamily: FONTE.texto, fontWeight: 700, fontSize: 28, letterSpacing: "0.1em", color: DOURADO, opacity: lin(lf, destaqueEm + 10, destaqueEm + 25) }}>{t.rotulo}</div>
    </div>
  );
}

// caixas com nome grande (ex.: impostos) e, opcional, seta para uma caixa-resultado
function Caixa({ item, cheia, s, largura }) {
  return (
    <div style={{ width: largura, padding: "30px 22px", borderRadius: 24, textAlign: "center", background: cheia ? DOURADO : "#fff", border: `5px solid ${cheia ? DOURADO : TINTA}`, boxShadow: "0 10px 30px rgba(10,33,64,.12)", opacity: s, transform: `translateY(${(1 - s) * 30}px)` }}>
      <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 96, lineHeight: 1, color: cheia ? "#fff" : TINTA }}>{item.nome}</div>
      <div style={{ marginTop: 14, fontFamily: FONTE.texto, fontWeight: 600, fontSize: 27, lineHeight: 1.25, color: cheia ? "#fff" : SUAVE }}>{item.sub}</div>
    </div>
  );
}

function TelaCaixas({ t, lf, continua }) {
  const r = t.resultado ? mola(lf, 14, 14) : 0;
  return (
    <div style={{ position: "absolute", top: 610, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ display: "flex", gap: 40, alignItems: "stretch", opacity: 1 - 0.35 * r }}>
        {t.itens.map((it, i) => <Caixa key={i} item={it} largura={420} s={continua ? 1 : mola(lf, 6 + i * 12, 14)} />)}
      </div>
      {t.resultado && (
        <>
          <svg width={120} height={110} viewBox="0 0 120 110" style={{ opacity: r, marginTop: 18 }}>
            <path d="M60 8 V82 M28 56 L60 92 L92 56" stroke={TINTA} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ marginTop: 10 }}><Caixa item={t.resultado} cheia largura={620} s={mola(lf, 22, 14)} /></div>
        </>
      )}
    </div>
  );
}

// linha do tempo em colunas (valor 0 = fim) e, opcional, uma faixa explicativa embaixo
function TelaLinha({ t, lf, cena, continua }) {
  const H = 380, W = 104;
  const passo = Math.max(4, Math.round((cena.quadrosFala * 0.75) / t.anos.length));
  return (
    <div style={{ position: "absolute", top: 600, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ display: "flex", gap: 14, alignItems: "flex-end", height: H + 60 }}>
        {t.anos.map(([ano, v], i) => {
          const s = continua ? 1 : lin(lf, 6 + i * passo, 6 + i * passo + 14);
          const fim = v === 0;
          return (
            <div key={ano} style={{ width: W, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: H + 60 }}>
              <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: fim ? 34 : 32, color: fim ? DOURADO : TINTA, opacity: s, marginBottom: 8 }}>{fim ? "FIM" : `${v}%`}</div>
              {fim
                ? <div style={{ width: W, height: 10, borderRadius: 5, background: DOURADO, opacity: s }} />
                : <div style={{ width: W, height: (H * v * s) / 100, borderRadius: "10px 10px 0 0", background: v < 100 ? TINTA : "rgba(10,33,64,.45)" }} />}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 14, marginTop: 12 }}>
        {t.anos.map(([ano], i) => <div key={ano} style={{ width: W, textAlign: "center", fontFamily: FONTE.texto, fontWeight: 700, fontSize: 28, color: TINTA, opacity: continua ? 1 : lin(lf, 6 + i * passo, 6 + i * passo + 10) }}>{ano}</div>)}
      </div>
      <div style={{ marginTop: 14, width: 900, textAlign: "center", lineHeight: 1.4, fontFamily: FONTE.texto, fontWeight: 700, fontSize: 22, letterSpacing: "0.1em", color: "rgba(10,33,64,.45)" }}>{t.rotulo}</div>
      {t.faixa && (
        <div style={{ marginTop: 34, width: 900, padding: "22px 30px", borderRadius: 18, background: "rgba(199,154,69,.16)", border: `3px solid ${DOURADO}`, textAlign: "center", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 32, lineHeight: 1.3, color: TINTA, opacity: mola(lf, 10, 14) }}>{t.faixa}</div>
      )}
    </div>
  );
}

// duas barras por linha (ex.: % dos moradores x % do ICMS)
function TelaPares({ t, lf, continua }) {
  const max = Math.max(...t.linhas.flatMap((l) => [l.a, l.b]));
  const W = 640;
  const fmt1 = (v) => `${v.toFixed(1).replace(".", ",")}%`;
  return (
    <div style={{ position: "absolute", top: 555, left: 60, right: 60 }}>
      <div style={{ display: "flex", gap: 30, marginBottom: 10, fontFamily: FONTE.texto, fontWeight: 700, fontSize: 21, letterSpacing: "0.08em" }}>
        <span style={{ color: SUAVE }}>■ {t.rotuloA}</span><span style={{ color: DOURADO }}>■ {t.rotuloB}</span>
      </div>
      {t.linhas.map((l, i) => {
        const s = continua ? 1 : lin(lf, 6 + i * 5, 26 + i * 5);
        const real = !t.destaque || t.destaque.includes(i) ? 1 : 0.4;
        const op = 1 - (1 - real) * lin(lf, 60, 75);
        return (
          <div key={i} style={{ height: 108, opacity: op }}>
            <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 26, color: TINTA }}>{l.nome}</div>
            {[["a", "rgba(10,33,64,.45)"], ["b", DOURADO]].map(([k, cor]) => (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 3, height: 28 }}>
                <div style={{ height: 18, width: Math.max(4, (W * l[k] * s) / max), background: cor, borderRadius: 5 }} />
                <span style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 24, color: k === "b" ? DOURADO : SUAVE, opacity: s }}>{fmt1(l[k] * s)}</span>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

// grade de palavras (ex.: itens da cesta básica); "revelar" = quantos aparecem
function TelaItens({ t, lf, cena, antes }) {
  const ja = antes?.tela.tipo === "itens" ? antes.tela.revelar : 0;
  const novos = t.revelar - ja;
  return (
    <div style={{ position: "absolute", top: 640, left: 70, right: 70, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 20 }}>
      {t.itens.map((it, i) => {
        const visto = i < ja;
        const k = i - ja;
        const ini = 4 + Math.round((k / Math.max(1, novos)) * cena.quadrosFala * 0.8);
        const s = visto ? 1 : i < t.revelar ? mola(lf, ini, 12) : 0;
        return (
          <div key={i} style={{ padding: "16px 30px", borderRadius: 40, background: i < 4 ? DOURADO : "#fff", border: `4px solid ${i < 4 ? DOURADO : TINTA}`, fontFamily: FONTE.texto, fontWeight: 700, fontSize: 40, color: i < 4 ? "#fff" : TINTA,
            opacity: i < t.revelar ? s : 0.12, transform: `scale(${0.7 + 0.3 * (i < t.revelar ? s : 1)})` }}>{it}</div>
        );
      })}
    </div>
  );
}

const TELAS = { pares: TelaPares, itens: TelaItens, moedas: TelaMoedas, caixas: TelaCaixas, linha: TelaLinha, cards: TelaCards, titulo: TelaFrase, numero: TelaNumero, fatia: TelaFatia, barras: TelaBarras, lista: TelaLista, mapa: TelaMapa, pontos: TelaPontos, contagem: TelaContagem, fim: TelaFim };

export function Historia({ nome, cenas }) {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const h = HISTORIAS[nome];
  if (!h || !cenas?.length) return null;
  const idx = Math.max(0, cenas.findIndex((c) => f >= c.inicio && f < c.inicio + c.duracao));
  const i = f >= durationInFrames - 1 ? cenas.length - 1 : idx;
  const cena = cenas[i];
  const antes = cenas[i - 1];
  const lf = f - cena.inicio;
  const chaveTitulo = (c) => c && c.tela.titulo.map((l) => l[0]).join("|");
  const mesmoTitulo = chaveTitulo(cena) === chaveTitulo(antes);
  // a mesma tela continuando (mesmo tipo e título): sem animação de entrada
  const continua = mesmoTitulo && antes?.tela.tipo === cena.tela.tipo;
  // início do título atual (para não reanimar quando ele não muda)
  let inicioTitulo = cena.inicio;
  for (let k = i; k > 0 && chaveTitulo(cenas[k]) === chaveTitulo(cenas[k - 1]); k--) inicioTitulo = cenas[k - 1].inicio;
  const Tela = TELAS[cena.tela.tipo];
  const legendas = cenas.filter((c) => c.legenda && c.tela.tipo !== "pontos").map((c) => ({ de: c.inicio + 4, ate: c.inicio + c.duracao, l: c.legenda }));
  const volume = (q) => interpolate(q, [0, 15, durationInFrames - 40, durationInFrames], [0, 0.12, 0.12, 0], { extrapolateRight: "clamp" });
  const sons = cenas.slice(1).map((c, k) => {
    const ant = cenas[k];
    const cont = chaveTitulo(c) === chaveTitulo(ant) && ant.tela.tipo === c.tela.tipo;
    return [c.tela.tipo === "fim" ? "final" : cont ? "pop" : "whoosh", c.inicio];
  });
  const topoLegenda = cena.tela.tipo === "pares" ? 1375 : cena.tela.tipo === "barras" && cena.tela.compacto ? 1380 : 1360;

  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 30%, #FFFFFF 0%, ${COR.papel} 55%, #ECE7DA 100%)` }}>
      <Audio src={staticFile("trilha.mp3")} volume={volume} />
      {cenas.filter((c) => c.audio).map((c) => (
        <Sequence key={c.id} from={c.inicio} durationInFrames={c.duracao}>
          <Audio src={staticFile(c.audio)} volume={1} />
        </Sequence>
      ))}
      {sons.map(([som, q], k) => (
        <Sequence key={k} from={q} durationInFrames={50}>
          <Audio src={staticFile(`sfx/${som}.mp3`)} volume={0.2} />
        </Sequence>
      ))}
      <Topo />
      <Titulo key={inicioTitulo} linhas={cena.tela.titulo} inicio={inicioTitulo} />
      <Tela key={cena.id} t={cena.tela} lf={lf} cena={cena} antes={antes} continua={continua} historia={h} />
      {cena.tela.tipo !== "pontos" && cena.tela.tipo !== "fim" && <Legenda legendas={legendas} topo={topoLegenda} />}
      <Fonte texto={h.fonte} topo={1530} />
    </AbsoluteFill>
  );
}
