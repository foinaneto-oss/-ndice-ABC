import React from "react";
import { AbsoluteFill } from "remotion";
import dados from "../dados/abc.json";
import md from "../dados/desigualdade.json";
import { COR, FONTE, slug, vezes } from "./tema.js";
import { Fundo, Logo } from "./componentes.jsx";
import extra from "../dados/desigualdade-extra.json";
import { umDecimal } from "./roteiros.js";
import { INDICADORES, montarCidades, medias, destaques, nomeTexto } from "./indicadores.js";
import ipse from "../dados/ipse-2019.json";

// Carrosséis de feed (1080×1350, 4:5). Cada carrossel é uma lista de slides;
// cada slide vira uma imagem (Still) registrada no Root e renderizada por renderizar-carrosseis.mjs.
export const LARGURA_CARROSSEL = 1080;
export const ALTURA_CARROSSEL = 1350;

const cidades = montarCidades(dados, md, extra);
const MEDIA = medias(extra);
const cid = (nome) => cidades.find((c) => c.nome === nome);
const pct = (v) => `${umDecimal(v)}%`;
const milReais = (v) => `R$ ${Math.round(v / 1000)} mil`;
const MEDALHA = ["#E2B65A", "#C9D1DA", "#C08457"];
const N = md.municipios;
const VIA = "via Mapa da Desigualdade 2026 (Rede Nossa São Paulo e Instituto Cidades Sustentáveis)";

// ---------- peças visuais ----------

function Topo({ pagina, total }) {
  return (
    <div style={{ position: "absolute", top: 64, left: 72, right: 72, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <Logo tamanho={52} />
        <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: 24, letterSpacing: "0.14em", color: COR.textoSuave }}>ÍNDICE ABC</div>
      </div>
      {pagina && (
        <div style={{ fontFamily: FONTE.numero, fontSize: 24, color: COR.textoSuave }}>
          {pagina}/{total}
        </div>
      )}
    </div>
  );
}

function Etiqueta({ children, cor = COR.dourado }) {
  return (
    <div style={{ display: "inline-block", background: cor, color: COR.fundo, fontFamily: FONTE.texto, fontWeight: 700, fontSize: 24, letterSpacing: "0.12em", padding: "8px 18px", textTransform: "uppercase" }}>
      {children}
    </div>
  );
}

function Arrasta({ texto = "arrasta" }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONTE.texto, fontWeight: 600, fontSize: 26, color: COR.douradoClaro }}>
      {texto}
      <svg width="46" height="24" viewBox="0 0 46 24">
        <path d="M2 12 H40 M30 3 L42 12 L30 21" fill="none" stroke={COR.douradoClaro} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function Rodape({ fonte, ultimo }) {
  return (
    <div style={{ position: "absolute", bottom: 56, left: 72, right: 72, display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 40, borderTop: "2px solid rgba(231,212,164,.25)", paddingTop: 22 }}>
      <div style={{ fontFamily: FONTE.texto, fontSize: 19, lineHeight: 1.35, color: "rgba(183,198,216,.75)", maxWidth: 720 }}>{fonte}</div>
      {!ultimo && <Arrasta />}
    </div>
  );
}

// ---------- tipos de slide ----------

function SlideCapa({ s }) {
  return (
    <>
      <div style={{ position: "absolute", top: 230, left: 72, right: 72 }}>
        <Etiqueta>{s.etiqueta}</Etiqueta>
        <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 100, lineHeight: 1.0, color: "#fff", marginTop: 36, letterSpacing: "-0.015em" }}>
          {s.titulo[0]}
          <br />
          <span style={{ color: COR.douradoClaro }}>{s.titulo[1]}</span>
        </div>
        <div style={{ fontFamily: FONTE.texto, fontSize: 36, color: COR.textoSuave, marginTop: 36, lineHeight: 1.35, maxWidth: 860 }}>{s.subtitulo}</div>
      </div>
      {/* faixa de "medalhas" e "alertas" como prévia */}
      <div style={{ position: "absolute", left: 72, right: 72, bottom: 250, display: "flex", gap: 18 }}>
        {s.previa.map((p, i) => (
          <div key={i} style={{ flex: 1, background: "rgba(255,255,255,.06)", borderTop: `6px solid ${p.ruim ? COR.vermelho : COR.dourado}`, padding: "22px 22px 24px" }}>
            <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 52, color: p.ruim ? "#E88A82" : COR.douradoClaro, lineHeight: 1 }}>{p.pos}</div>
            <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: 22, color: "#fff", marginTop: 12, lineHeight: 1.25 }}>{p.texto}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", bottom: 64, left: 72, right: 72, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: FONTE.texto, fontSize: 22, color: "rgba(183,198,216,.75)" }}>{s.rodapeCapa ?? `Dados oficiais · ${N} cidades da Grande SP`}</div>
        <Arrasta texto="arrasta pro lado" />
      </div>
    </>
  );
}

function Medalha({ i }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: "50%", background: MEDALHA[i], color: COR.fundo, fontFamily: FONTE.numero, fontWeight: 600, fontSize: 22, marginRight: 12, flexShrink: 0 }}>
      {i + 1}
    </span>
  );
}

// Ranking das 7 cidades com a posição de cada uma entre as 39 da Grande SP
function SlideRanking({ s }) {
  const lista = [...cidades].sort((a, b) => (s.maiorMelhor ? b[s.campo] - a[s.campo] : a[s.campo] - b[s.campo]));
  const teto = s.teto ?? Math.max(...lista.map((c) => c[s.campo])) * 1.04;
  const base = s.base ?? 0;
  const larg = (v) => `${Math.max(1.5, ((v - base) / (teto - base)) * 100)}%`;
  return (
    <>
      <div style={{ position: "absolute", top: 160, left: 72, right: 72 }}>
        <Etiqueta cor={s.ruim ? COR.vermelho : COR.dourado}>{s.etiqueta}</Etiqueta>
        <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: s.tamanhoTitulo ?? 64, lineHeight: 1.05, color: "#fff", marginTop: 24, letterSpacing: "-0.01em" }}>
          {s.titulo.map((t, i) => (
            <span key={i} style={{ color: i % 2 ? COR.douradoClaro : "#fff" }}>{t}</span>
          ))}
        </div>
        <div style={{ fontFamily: FONTE.texto, fontSize: 25, color: COR.textoSuave, marginTop: 18 }}>{s.indicador}</div>
      </div>

      <div style={{ position: "absolute", top: s.topoBarras ?? 500, left: 72, right: 72 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontFamily: FONTE.numero, fontSize: 22, color: "rgba(255,255,255,.75)" }}>
            {s.media != null && (<><span style={{ borderLeft: "3px dashed rgba(255,255,255,.6)", marginRight: 10 }} />média da Grande SP: {s.formato(s.media)}</>)}
          </div>
          <div style={{ fontFamily: FONTE.texto, fontSize: 19, color: "rgba(183,198,216,.7)", letterSpacing: "0.06em" }}>POSIÇÃO ENTRE {N}</div>
        </div>
        {lista.map((c, i) => {
          const destaque = s.destaques.includes(c.nome);
          const cor = s.corDe ? s.corDe(c, i) : destaque ? COR.dourado : COR.azulSuave;
          return (
            <div key={c.nome} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 16, opacity: destaque || !s.destaques.length ? 1 : 0.62 }}>
              <div style={{ width: 310, display: "flex", alignItems: "center", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 29, color: "#fff", whiteSpace: "nowrap" }}>
                {s.medalhas && c[`${s.campo}Pos`] <= 3 ? <Medalha i={c[`${s.campo}Pos`] - 1} /> : <span style={{ width: 52 }} />}
                {c.curto}
              </div>
              <div style={{ flex: 1, position: "relative", height: 46, background: "rgba(255,255,255,.06)" }}>
                <div style={{ height: "100%", width: larg(c[s.campo]), background: cor }} />
                {s.media != null && (
                  <div style={{ position: "absolute", top: -6, bottom: -6, left: larg(s.media), borderLeft: "3px dashed rgba(255,255,255,.55)" }} />
                )}
              </div>
              <div style={{ width: 172, textAlign: "right", fontFamily: FONTE.numero, fontWeight: 600, fontSize: 28, color: "#fff", whiteSpace: "nowrap" }}>
                {s.formato(c[s.campo])}
              </div>
              <div style={{ width: 76, textAlign: "right", fontFamily: FONTE.numero, fontWeight: 600, fontSize: 30, color: c[`${s.campo}Pos`] <= 3 ? COR.douradoClaro : c[`${s.campo}Pos`] >= N - 9 ? "#E88A82" : "#fff" }}>
                {`${c[`${s.campo}Pos`]}º`}
              </div>
            </div>
          );
        })}
      </div>

      {s.nota && (
        <div style={{ position: "absolute", left: 72, right: 72, bottom: 190, background: "rgba(255,255,255,.05)", borderLeft: `6px solid ${s.ruim ? COR.vermelho : COR.dourado}`, padding: "20px 26px", fontFamily: FONTE.texto, fontSize: 27, lineHeight: 1.4, color: "#fff" }}>
          {s.nota}
        </div>
      )}
    </>
  );
}

function SlideFim({ s }) {
  return (
    <>
      <div style={{ position: "absolute", top: 230, left: 72, right: 72 }}>
        <Etiqueta>{s.etiqueta}</Etiqueta>
        <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 92, lineHeight: 1.02, color: "#fff", marginTop: 32, letterSpacing: "-0.01em" }}>
          {s.titulo[0]} <span style={{ color: COR.douradoClaro }}>{s.titulo[1]}</span>
        </div>
        <div style={{ marginTop: 56, display: "flex", flexDirection: "column", gap: 20 }}>
          {s.chamadas.map((c, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, background: "rgba(255,255,255,.06)", padding: "24px 28px" }}>
              <div style={{ fontSize: 46, width: 56, textAlign: "center" }}>{c.icone}</div>
              <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: 34, color: "#fff", lineHeight: 1.25 }}>{c.texto}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 64, left: 72, right: 72, display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "2px solid rgba(231,212,164,.25)", paddingTop: 24 }}>
        <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 32, color: "#fff" }}>indiceabc.com.br</div>
        <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: 24, color: COR.textoSuave }}>@indiceabc</div>
      </div>
    </>
  );
}


// ---------- Raio-X da cidade ----------

const corPos = (pos) => (pos <= 10 ? COR.dourado : pos >= N - 9 ? COR.vermelho : COR.azulClaro);

function MapaABC({ destaque, largura }) {
  return (
    <svg width={largura} height={(largura * dados.mapa.altura) / dados.mapa.largura} viewBox={`0 0 ${dados.mapa.largura} ${dados.mapa.altura}`}>
      {dados.cidades.map((c) => (
        <path key={c.nome} d={c.desenho} fill={c.nome === destaque ? COR.dourado : "rgba(143,184,222,.14)"} stroke={c.nome === destaque ? COR.douradoClaro : "rgba(231,212,164,.45)"} strokeWidth={c.nome === destaque ? 5 : 2.5} strokeLinejoin="round" />
      ))}
    </svg>
  );
}

function SlideCapaCidade({ s }) {
  const c = s.cidade;
  const nome = nomeTexto(c);
  return (
    <>
      <div style={{ position: "absolute", top: 210, left: 72, right: 72 }}>
        <Etiqueta>Raio-X da cidade</Etiqueta>
        <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: nome.length > 16 ? 104 : 120, lineHeight: 1.0, color: "#fff", marginTop: 32, letterSpacing: "-0.015em" }}>{nome}</div>
        <div style={{ fontFamily: FONTE.texto, fontSize: 34, color: COR.textoSuave, marginTop: 28, lineHeight: 1.35, maxWidth: 900 }}>
          Como a cidade se sai em {INDICADORES.length} indicadores, comparada às {N} cidades da Grande SP.
        </div>
      </div>
      <div style={{ position: "absolute", right: 40, bottom: 130 }}>
        <MapaABC destaque={c.nome} largura={440} />
      </div>
      <div style={{ position: "absolute", left: 72, bottom: 190, width: 520 }}>
        <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 210, lineHeight: 0.9, color: corPos(c.rankingGeral) === COR.azulClaro ? "#fff" : corPos(c.rankingGeral) === COR.vermelho ? "#E88A82" : COR.douradoClaro }}>
          {c.rankingGeral}º
        </div>
        <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: 30, color: "#fff", marginTop: 18, lineHeight: 1.3 }}>
          no ranking geral das {N} cidades do Mapa da Desigualdade 2026
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 64, left: 72, right: 72, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: FONTE.texto, fontSize: 22, color: "rgba(183,198,216,.75)" }}>1º = melhor situação</div>
        <Arrasta texto="arrasta pro lado" />
      </div>
    </>
  );
}

function SlideDestaques({ s }) {
  const c = s.cidade;
  const nome = nomeTexto(c);
  const lista = destaques(c, 4, s.pior);
  return (
    <>
      <div style={{ position: "absolute", top: 160, left: 72, right: 72 }}>
        <Etiqueta cor={s.pior ? COR.vermelho : COR.dourado}>Raio-X · {nome}</Etiqueta>
        <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: nome.length > 16 ? 62 : 66, lineHeight: 1.05, color: "#fff", marginTop: 24, letterSpacing: "-0.01em" }}>
          Onde {nome} <span style={{ color: s.pior ? "#E88A82" : COR.douradoClaro }}>{s.pior ? "fica pra trás" : "vai bem"}</span>
        </div>
        <div style={{ fontFamily: FONTE.texto, fontSize: 26, color: COR.textoSuave, marginTop: 16 }}>
          As 4 {s.pior ? "piores" : "melhores"} posições da cidade entre as {N} da Grande SP
        </div>
      </div>
      <div style={{ position: "absolute", top: 500, left: 72, right: 72, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
        {lista.map((i) => (
          <div key={i.id} style={{ background: "rgba(255,255,255,.06)", borderTop: `6px solid ${corPos(i.pos)}`, padding: "26px 28px 28px", height: 268, boxSizing: "border-box" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <span style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 92, lineHeight: 1, color: i.pos >= N - 9 ? "#E88A82" : i.pos <= 10 ? COR.douradoClaro : "#fff" }}>{i.pos}º</span>
              <span style={{ fontFamily: FONTE.texto, fontSize: 22, color: COR.textoSuave }}>de {N}</span>
            </div>
            <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 32, color: "#fff", marginTop: 16, lineHeight: 1.15 }}>{i.nome}</div>
            <div style={{ fontFamily: FONTE.texto, fontSize: 22, color: COR.textoSuave, marginTop: 8, lineHeight: 1.3 }}>
              <span style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 26, color: "#fff" }}>{i.formato(i.valor)}</span> · {i.unidade} ({i.ano})
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function SlideTabela({ s }) {
  const c = s.cidade;
  const nome = nomeTexto(c);
  const lista = INDICADORES.filter((i) => i.grupo === s.grupo);
  const altura = lista.length > 9 ? 66 : 80;
  return (
    <>
      <div style={{ position: "absolute", top: 160, left: 72, right: 72 }}>
        <Etiqueta>Raio-X · {nome}</Etiqueta>
        <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 64, lineHeight: 1.05, color: "#fff", marginTop: 22 }}>{s.titulo}</div>
      </div>
      <div style={{ position: "absolute", top: 340, left: 72, right: 72 }}>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 6 }}>
          <div style={{ width: 380, display: "flex", justifyContent: "space-between", fontFamily: FONTE.texto, fontSize: 19, letterSpacing: "0.06em", color: "rgba(183,198,216,.75)" }}>
            <span>1º MELHOR</span><span>{N}º PIOR</span>
          </div>
        </div>
        {lista.map((i) => {
          const pos = c[`${i.id}Pos`];
          const x = ((pos - 1) / (N - 1)) * 100;
          return (
            <div key={i.id} style={{ display: "flex", alignItems: "center", height: altura, borderBottom: "1px solid rgba(255,255,255,.07)" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: 27, color: "#fff", lineHeight: 1.1 }}>{i.nome}</div>
                <div style={{ fontFamily: FONTE.texto, fontSize: 18, color: "rgba(183,198,216,.75)", marginTop: 3 }}>{i.unidade} · {i.ano}</div>
              </div>
              <div style={{ width: 150, textAlign: "right", paddingRight: 30, fontFamily: FONTE.numero, fontWeight: 600, fontSize: 25, color: "#fff", whiteSpace: "nowrap" }}>{i.formato(c[i.id])}</div>
              <div style={{ width: 380, position: "relative", height: 50 }}>
                <div style={{ position: "absolute", left: 25, right: 25, top: 23, height: 4, background: `linear-gradient(90deg, ${COR.dourado}66, ${COR.azulSuave}88, ${COR.vermelho}66)` }} />
                <div style={{ position: "absolute", left: `calc(25px + (100% - 50px) * ${x / 100} - 25px)`, top: 0, width: 50, height: 50, borderRadius: "50%", background: corPos(pos), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTE.numero, fontWeight: 600, fontSize: 19, color: COR.fundo }}>
                  {pos}º
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ---------- Ranking externo (lista) e distâncias (barras com valores próprios) ----------

// Lista de posições de um ranking de outra instituição (ex.: top 5 da Forbes + cidades do ABC)
function SlideLista({ s }) {
  return (
    <>
      <div style={{ position: "absolute", top: 160, left: 72, right: 72 }}>
        <Etiqueta>{s.etiqueta}</Etiqueta>
        <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 64, lineHeight: 1.05, color: "#fff", marginTop: 24, letterSpacing: "-0.01em" }}>
          {s.titulo.map((t, i) => (<span key={i} style={{ color: i % 2 ? COR.douradoClaro : "#fff" }}>{t}</span>))}
        </div>
        <div style={{ fontFamily: FONTE.texto, fontSize: 25, color: COR.textoSuave, marginTop: 18 }}>{s.indicador}</div>
      </div>
      <div style={{ position: "absolute", top: 500, left: 72, right: 72 }}>
        {s.itens.map((it, i) => it.separador ? (
          <div key={i} style={{ fontFamily: FONTE.numero, fontSize: 30, color: "rgba(255,255,255,.45)", textAlign: "center", margin: "4px 0 10px" }}>· · ·</div>
        ) : (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, height: 74, marginBottom: 10, padding: "0 24px", background: it.abc ? "rgba(199,154,69,.18)" : "rgba(255,255,255,.05)", borderLeft: `6px solid ${it.abc ? COR.dourado : "transparent"}` }}>
            <div style={{ width: 90, fontFamily: FONTE.numero, fontWeight: 600, fontSize: 36, color: it.abc ? COR.douradoClaro : "#fff" }}>{it.pos}º</div>
            <div style={{ flex: 1, fontFamily: FONTE.texto, fontWeight: it.abc ? 700 : 500, fontSize: 31, color: it.abc ? "#fff" : "rgba(255,255,255,.8)" }}>{it.nome}</div>
            <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 28, color: it.abc ? "#fff" : "rgba(255,255,255,.7)" }}>{it.valor}</div>
          </div>
        ))}
      </div>
      {s.nota && (
        <div style={{ position: "absolute", left: 72, right: 72, bottom: 190, background: "rgba(255,255,255,.05)", borderLeft: `6px solid ${COR.dourado}`, padding: "20px 26px", fontFamily: FONTE.texto, fontSize: 27, lineHeight: 1.4, color: "#fff" }}>
          {s.nota}
        </div>
      )}
    </>
  );
}

// Barras das 7 cidades com valores passados no próprio slide (menor = melhor)
function SlideBarras({ s }) {
  const lista = [...s.valores].sort((a, b) => a.valor - b.valor);
  const teto = s.teto ?? Math.max(...lista.map((c) => c.valor)) * 1.04;
  const larg = (v) => `${Math.max(1.5, (v / teto) * 100)}%`;
  return (
    <>
      <div style={{ position: "absolute", top: 160, left: 72, right: 72 }}>
        <Etiqueta>{s.etiqueta}</Etiqueta>
        <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: s.tamanhoTitulo ?? 64, lineHeight: 1.05, color: "#fff", marginTop: 24, letterSpacing: "-0.01em" }}>
          {s.titulo.map((t, i) => (<span key={i} style={{ color: i % 2 ? COR.douradoClaro : "#fff" }}>{t}</span>))}
        </div>
        <div style={{ fontFamily: FONTE.texto, fontSize: 25, color: COR.textoSuave, marginTop: 18 }}>{s.indicador}</div>
      </div>
      <div style={{ position: "absolute", top: s.topoBarras ?? 500, left: 72, right: 72 }}>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14, fontFamily: FONTE.texto, fontSize: 19, color: "rgba(183,198,216,.7)", letterSpacing: "0.06em" }}>MENOR DISTÂNCIA = MELHOR</div>
        {lista.map((c, i) => {
          const cor = s.corDe ? s.corDe(c, i) : i === 0 ? COR.dourado : COR.azulSuave;
          return (
            <div key={c.nome} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 16 }}>
              <div style={{ width: 330, display: "flex", alignItems: "center", fontFamily: FONTE.texto, fontWeight: 600, fontSize: 29, color: "#fff", whiteSpace: "nowrap" }}>
                {i < 3 ? <Medalha i={i} /> : <span style={{ width: 52 }} />}
                {c.curto}
              </div>
              <div style={{ flex: 1, height: 46, background: "rgba(255,255,255,.06)" }}>
                <div style={{ height: "100%", width: larg(c.valor), background: cor }} />
              </div>
              <div style={{ width: 150, textAlign: "right", fontFamily: FONTE.numero, fontWeight: 600, fontSize: 28, color: "#fff", whiteSpace: "nowrap" }}>{s.formato(c.valor)}</div>
            </div>
          );
        })}
      </div>
      {s.nota && (
        <div style={{ position: "absolute", left: 72, right: 72, bottom: 190, background: "rgba(255,255,255,.05)", borderLeft: `6px solid ${COR.dourado}`, padding: "20px 26px", fontFamily: FONTE.texto, fontSize: 27, lineHeight: 1.4, color: "#fff" }}>
          {s.nota}
        </div>
      )}
    </>
  );
}

const TIPOS = { capa: SlideCapa, ranking: SlideRanking, fim: SlideFim, capaCidade: SlideCapaCidade, destaques: SlideDestaques, tabela: SlideTabela, lista: SlideLista, barras: SlideBarras };

export function SlideCarrossel({ carrossel, indice }) {
  const slides = CARROSSEIS[carrossel].slides;
  const s = slides[indice];
  const Tipo = TIPOS[s.tipo];
  const meio = !["capa", "capaCidade", "fim"].includes(s.tipo);
  return (
    <AbsoluteFill>
      <Fundo />
      <Topo pagina={!s.tipo.startsWith("capa") ? indice + 1 : null} total={slides.length} />
      <Tipo s={s} />
      {meio && <Rodape fonte={s.rodape ?? `${s.fontes ? `Fontes: ${s.fontes}` : `Fonte: ${s.fonte}`} · ${VIA}`} />}
    </AbsoluteFill>
  );
}

// ---------- conteúdo dos carrosséis ----------

const scs = cid("São Caetano do Sul");
const rgs = cid("Rio Grande da Serra");
const maua = cid("Mauá");

export const CARROSSEIS = {
  "abc-no-ranking": {
    slides: [
      {
        tipo: "capa",
        etiqueta: "O ABC no ranking da Grande SP",
        titulo: ["Onde o ABC é campeão", "e onde fica pra trás"],
        subtitulo: `Comparamos as 7 cidades com as ${N} da região metropolitana em 6 indicadores.`,
        previa: [
          { pos: "1º", texto: "em alfabetização" },
          { pos: "1º", texto: "menos mães adolescentes" },
          { pos: "5×", texto: "a diferença de riqueza", ruim: true },
          { pos: "39º", texto: "internet nas escolas", ruim: true },
        ],
      },
      {
        tipo: "ranking",
        etiqueta: "Educação",
        titulo: ["As 3 cidades com menos analfabetismo da Grande SP ", "são do ABC"],
        indicador: "% da população com 15 anos ou mais que não sabe ler e escrever · 2022",
        campo: "analfabetismo",
        formato: pct,
        teto: 4.6,
        media: md.educacao.analfabetismo.media,
        medalhas: true,
        destaques: [],
        corDe: (c) => (c.analfabetismoPos <= 3 ? COR.dourado : c.analfabetismo > md.educacao.analfabetismo.media ? COR.vermelho : COR.azulSuave),
        nota: <>Só <b>Rio Grande da Serra</b> fica acima da média da região.</>,
        fonte: "IBGE, Censo 2022",
      },
      {
        tipo: "ranking",
        etiqueta: "Saúde",
        titulo: ["De novo, o pódio é todo do ABC: ", "menos mães adolescentes"],
        indicador: "% dos bebês nascidos de mães com 19 anos ou menos · 2023",
        campo: "gravidezAdol",
        formato: pct,
        teto: 11,
        media: md.saude.gravidezAdol.media,
        medalhas: true,
        destaques: [],
        corDe: (c) => (c.gravidezAdolPos <= 3 ? COR.dourado : c.gravidezAdol > md.saude.gravidezAdol.media ? COR.vermelho : COR.azulSuave),
        nota: <>Em <b>Rio Grande da Serra</b>, mais de 1 em cada 10 bebês nasceu de mãe adolescente.</>,
        fonte: "DataSUS/SINASC, 2023",
      },
      {
        tipo: "ranking",
        etiqueta: "Saneamento",
        titulo: ["Santo André é uma das 3 cidades da Grande SP com ", "esgoto para todos"],
        indicador: "População atendida com coleta de esgoto, por 100 habitantes · 2023",
        campo: "esgoto",
        maiorMelhor: true,
        formato: (v) => (v === 100 ? "100%" : pct(v)),
        base: 50,
        teto: 100,
        media: md.saneamento.esgoto.media,
        destaques: ["Santo André", "Rio Grande da Serra"],
        corDe: (c) => (c.nome === "Santo André" ? COR.dourado : c.nome === "Rio Grande da Serra" ? COR.vermelho : COR.azulSuave),
        nota: <>Em <b>Rio Grande da Serra</b>, cerca de 1 em cada 4 moradores não tem coleta de esgoto.</>,
        fonte: "SINISA/Ministério das Cidades, 2023",
      },
      {
        tipo: "ranking",
        etiqueta: "Saúde",
        ruim: true,
        titulo: ["Em Mauá, a mortalidade de bebês é ", `${Math.round(maua.mortInfantil / scs.mortInfantil)} vezes a de São Caetano`],
        indicador: "Mortes de bebês com menos de 1 ano por mil nascidos vivos · 2023",
        campo: "mortInfantil",
        formato: (v) => umDecimal(v),
        teto: 14.5,
        media: md.saude.mortInfantil.media,
        destaques: ["São Caetano do Sul", "Mauá"],
        corDe: (c) => (c.nome === "São Caetano do Sul" ? COR.dourado : c.nome === "Mauá" ? COR.vermelho : COR.azulSuave),
        nota: <>Mauá e Diadema ficam acima da média da Grande SP, de {umDecimal(md.saude.mortInfantil.media)} por mil.</>,
        fonte: "DataSUS/SINASC e SIM, 2023",
      },
      {
        tipo: "ranking",
        etiqueta: "Economia",
        ruim: true,
        titulo: ["A riqueza por habitante de São Caetano é ", `${Math.round(scs.pibHab / rgs.pibHab)} vezes a de Rio Grande da Serra`],
        indicador: "PIB por habitante · 2023",
        campo: "pibHab",
        maiorMelhor: true,
        formato: milReais,
        teto: 140000,
        media: md.economia.pibHab.media,
        destaques: ["São Caetano do Sul", "Rio Grande da Serra"],
        corDe: (c) => (c.nome === "São Caetano do Sul" ? COR.dourado : c.nome === "Rio Grande da Serra" ? COR.vermelho : COR.azulSuave),
        nota: <>PIB por habitante mede a riqueza produzida na cidade dividida pela população. <b>Não é o salário</b> de quem mora lá.</>,
        fonte: "IBGE, PIB dos Municípios 2023",
      },
      {
        tipo: "ranking",
        etiqueta: "Educação",
        ruim: true,
        titulo: ["Mas a mesma São Caetano é a ", `última das ${N} em internet nas escolas`],
        indicador: "% das escolas públicas com acesso à internet · 2024",
        campo: "internetEscolas",
        maiorMelhor: true,
        formato: pct,
        teto: 100,
        media: md.educacao.internetEscolas.media,
        destaques: ["São Caetano do Sul", "Santo André"],
        corDe: (c) => (c.nome === "São Caetano do Sul" ? COR.vermelho : c.nome === "Santo André" ? COR.dourado : COR.azulSuave),
        nota: <>Só 4 em cada 10 escolas públicas de São Caetano têm internet. Na média da região, são mais de 6 em cada 10.</>,
        fonte: "INEP, Censo Escolar 2024",
      },
      {
        tipo: "fim",
        etiqueta: "E agora?",
        titulo: ["Qual dado te", "surpreendeu?"],
        chamadas: [
          { icone: "💬", texto: "Comenta o nome da sua cidade" },
          { icone: "🔖", texto: "Salva pra ter os números à mão" },
          { icone: "📤", texto: "Manda pra alguém que mora no ABC" },
          { icone: "🗳️", texto: "Responda nossas pesquisas no site" },
        ],
      },
    ],
  },
};

// ---------- Raio-X: um carrossel por cidade ----------
const FONTES_RAIOX = "IBGE, DataSUS, INEP, SINISA e MDS (2021 a 2024)";
const ORDEM_RAIOX = ["São Caetano do Sul", "Santo André", "São Bernardo do Campo", "Diadema", "Mauá", "Ribeirão Pires", "Rio Grande da Serra"];
for (const nome of ORDEM_RAIOX) {
  const c = cid(nome);
  const n = nomeTexto(c);
  CARROSSEIS[`raio-x-${slug(nome)}`] = {
    slides: [
      { tipo: "capaCidade", cidade: c },
      { tipo: "destaques", cidade: c, fontes: FONTES_RAIOX },
      { tipo: "destaques", cidade: c, pior: true, fontes: FONTES_RAIOX },
      { tipo: "tabela", cidade: c, grupo: "vida", titulo: "Saúde e educação", fontes: FONTES_RAIOX },
      { tipo: "tabela", cidade: c, grupo: "cidade", titulo: "Trabalho, renda e vida na cidade", fontes: FONTES_RAIOX },
      {
        tipo: "fim",
        etiqueta: `Raio-X · ${n}`,
        titulo: [`Mora em ${n}?`, "Conta pra gente."],
        chamadas: [
          { icone: "💬", texto: "Comenta o que mais te surpreendeu" },
          { icone: "🔖", texto: "Salva pra ter os números à mão" },
          { icone: "📤", texto: `Manda pra alguém de ${n}` },
          { icone: "🗳️", texto: "Responda nossas pesquisas no site" },
        ],
      },
    ],
  };
}

// ---------- Carrosséis temáticos ----------
const sa = cid("Santo André");
const dia = cid("Diadema");
const rp = cid("Ribeirão Pires");
const destaca = (bom, ruim) => (c) => (c.nome === bom ? COR.dourado : c.nome === ruim ? COR.vermelho : COR.azulSuave);
const pctR = (v) => `${umDecimal(v)}%`;
const fimTema = (titulo) => ({
  tipo: "fim",
  etiqueta: "E na sua cidade?",
  titulo,
  chamadas: [
    { icone: "💬", texto: "Comenta o nome da sua cidade" },
    { icone: "🔖", texto: "Salva pra ter os números à mão" },
    { icone: "📤", texto: "Manda pra alguém que mora no ABC" },
    { icone: "🗳️", texto: "Responda nossas pesquisas no site" },
  ],
});

CARROSSEIS["saude-publica"] = {
  slides: [
    {
      tipo: "capa",
      etiqueta: "Saúde pública no ABC",
      titulo: ["Vacina, tuberculose", "e obesidade infantil"],
      subtitulo: `Três indicadores de saúde que mostram a diferença entre as 7 cidades do ABC e as ${N} da Grande SP.`,
      previa: [
        { pos: "39º", texto: "vacinação em Rio Grande da Serra", ruim: true },
        { pos: "2º", texto: "menos tuberculose: São Caetano" },
        { pos: "2×", texto: "a obesidade infantil da média em Mauá", ruim: true },
      ],
    },
    {
      tipo: "ranking", etiqueta: "Vacinação", ruim: true,
      titulo: ["Rio Grande da Serra tem a ", `menor cobertura vacinal das ${N} cidades`],
      indicador: "% do público-alvo vacinado, conforme o Programa Nacional de Imunizações · 2022",
      campo: "vacina", maiorMelhor: true, formato: pctR, teto: 100, media: MEDIA.vacina,
      destaques: ["Diadema", "Rio Grande da Serra"], corDe: destaca("Diadema", "Rio Grande da Serra"),
      nota: <>Em Rio Grande da Serra, <b>menos de 1 em cada 3</b> pessoas do público-alvo foi vacinada. Diadema tem a maior cobertura do ABC.</>,
      fonte: "DataSUS/CGPNI, 2022",
    },
    {
      tipo: "ranking", etiqueta: "Tuberculose",
      titulo: ["São Caetano tem a 2ª menor taxa de tuberculose; ", "Diadema, a maior do ABC"],
      indicador: "Casos novos de tuberculose por 100 mil habitantes · 2024",
      campo: "tuberculose", formato: (v) => umDecimal(v), teto: 62, media: MEDIA.tuberculose,
      destaques: ["São Caetano do Sul", "Diadema"], corDe: destaca("São Caetano do Sul", "Diadema"),
      nota: <>A taxa de Diadema é <b>{vezes(dia.tuberculose / scs.tuberculose)}</b> a de São Caetano. Diadema e Mauá ficam acima da média da Grande SP.</>,
      fonte: "DataSUS/SINAN, 2024",
    },
    {
      tipo: "ranking", etiqueta: "Obesidade infantil", ruim: true,
      titulo: ["Em Mauá, a obesidade infantil é ", `${Math.round(maua.obesidadeInfantil / MEDIA.obesidadeInfantil)} vezes a média da Grande SP`],
      indicador: "% das crianças de 0 a 5 anos com obesidade (peso × altura) · 2024",
      campo: "obesidadeInfantil", formato: pctR, teto: 11.5, media: MEDIA.obesidadeInfantil,
      destaques: ["São Caetano do Sul", "Mauá"], corDe: destaca("São Caetano do Sul", "Mauá"),
      nota: <>Só São Caetano, Ribeirão Pires e Diadema ficam abaixo da média da região, de {umDecimal(MEDIA.obesidadeInfantil)}%.</>,
      fonte: "DataSUS/SISVAN, 2024",
    },
    fimTema(["Qual desses", "te preocupa mais?"]),
  ],
};

CARROSSEIS["trabalho-renda"] = {
  slides: [
    {
      tipo: "capa",
      etiqueta: "Trabalho e renda no ABC",
      titulo: ["Quem tem emprego", "e quem fica pra trás"],
      subtitulo: `Desemprego, desemprego entre jovens e pobreza nas 7 cidades do ABC, comparadas às ${N} da Grande SP.`,
      previa: [
        { pos: "1º", texto: "menor desemprego: São Caetano" },
        { pos: "39º", texto: "desemprego jovem em Ribeirão Pires", ruim: true },
        { pos: "35º", texto: "pobreza no CadÚnico em Santo André", ruim: true },
      ],
    },
    {
      tipo: "ranking", etiqueta: "Desemprego",
      titulo: ["São Caetano tem o menor desemprego da Grande SP; ", "Ribeirão Pires, um dos maiores"],
      indicador: "% da força de trabalho sem emprego (taxa de desocupação) · Censo 2022",
      campo: "desemprego", formato: pctR, teto: 10, media: md.desemprego.geral.media,
      destaques: ["São Caetano do Sul", "Ribeirão Pires"], corDe: destaca("São Caetano do Sul", "Ribeirão Pires"),
      nota: <>Ribeirão Pires e Rio Grande da Serra têm mais que o dobro do desemprego de São Caetano.</>,
      fonte: "IBGE, Censo 2022",
    },
    {
      tipo: "ranking", etiqueta: "Desemprego jovem", ruim: true,
      titulo: ["Ribeirão Pires tem o ", `maior desemprego jovem das ${N} cidades`],
      indicador: "% dos jovens de 14 a 29 anos na força de trabalho sem emprego · Censo 2022",
      campo: "desempregoJovens", formato: pctR, teto: 17, media: md.desemprego.jovens.media,
      destaques: ["São Caetano do Sul", "Ribeirão Pires"], corDe: destaca("São Caetano do Sul", "Ribeirão Pires"),
      nota: <>Em Ribeirão Pires, cerca de <b>1 em cada 6</b> jovens que procuram trabalho está desempregado.</>,
      fonte: "IBGE, Censo 2022",
    },
    {
      tipo: "ranking", etiqueta: "Pobreza", ruim: true,
      titulo: ["Santo André tem a maior proporção de pobres no CadÚnico do ABC: ", `${sa.pobrezaPos}º de ${N}`],
      indicador: "% das pessoas no Cadastro Único abaixo da linha da pobreza, mesmo com o Bolsa Família · 2024",
      topoBarras: 550, campo: "pobreza", formato: pctR, teto: 8.5, media: MEDIA.pobreza,
      destaques: ["São Caetano do Sul", "Santo André"], corDe: destaca("São Caetano do Sul", "Santo André"),
      nota: <>Santo André, Diadema, São Bernardo e Mauá ficam acima da média da Grande SP.</>,
      fonte: "Ministério do Desenvolvimento e Assistência Social, 2024",
    },
    fimTema(["E na sua cidade,", "está fácil achar trabalho?"]),
  ],
};

CARROSSEIS["vida-na-cidade"] = {
  slides: [
    {
      tipo: "capa",
      etiqueta: "A vida na cidade",
      titulo: ["Violência, trânsito", "e cultura no ABC"],
      subtitulo: `Quatro indicadores do dia a dia nas 7 cidades do ABC, comparadas às ${N} da Grande SP.`,
      previa: [
        { pos: "2º", texto: "menos homicídios: São Caetano" },
        { pos: "31º", texto: "mortes no trânsito em Rio Grande da Serra", ruim: true },
        { pos: "7º", texto: "espaços de cultura: Rio Grande da Serra" },
        { pos: "36º", texto: "espaços de cultura: Mauá", ruim: true },
      ],
    },
    {
      tipo: "ranking", etiqueta: "Segurança",
      titulo: ["São Caetano tem a 2ª menor taxa de homicídios da Grande SP; ", "Diadema, a maior do ABC"],
      indicador: "Mortes por homicídio por 100 mil habitantes · 2023",
      campo: "homicidios", formato: (v) => umDecimal(v), teto: 7.5, media: md.seguranca.homicidios.media,
      destaques: ["São Caetano do Sul", "Diadema"], corDe: destaca("São Caetano do Sul", "Diadema"),
      nota: <>Só Diadema fica acima da média da Grande SP, de {umDecimal(md.seguranca.homicidios.media)} por 100 mil.</>,
      fonte: "DataSUS/SIM, 2023",
    },
    {
      tipo: "ranking", etiqueta: "Trânsito", ruim: true,
      titulo: ["Rio Grande da Serra é a única do ABC com ", "mais mortes no trânsito que a média"],
      indicador: "Mortes no trânsito por 100 mil habitantes · 2023",
      campo: "transito", formato: (v) => umDecimal(v), teto: 12.5, media: MEDIA.transito,
      destaques: ["São Caetano do Sul", "Rio Grande da Serra"], corDe: destaca("São Caetano do Sul", "Rio Grande da Serra"),
      nota: <>A taxa de Rio Grande da Serra é mais que o dobro da de São Caetano.</>,
      fonte: "DataSUS/SIM, 2023",
    },
    {
      tipo: "ranking", etiqueta: "Mobilidade", ruim: true,
      titulo: ["Em Rio Grande da Serra e Mauá, quase 1 em cada 3 ", "leva mais de 1 hora até o trabalho"],
      indicador: "% dos trabalhadores de baixa renda com mais de 1h até o trabalho · 2022",
      topoBarras: 550, campo: "deslocamento", formato: pctR, teto: 33, media: MEDIA.deslocamento,
      destaques: ["Mauá", "Rio Grande da Serra"], corDe: (c) => (c.nome === "Mauá" || c.nome === "Rio Grande da Serra" ? COR.vermelho : c.nome === "São Caetano do Sul" ? COR.dourado : COR.azulSuave),
      nota: <>Os dois são os únicos do ABC acima da média da Grande SP, de {umDecimal(MEDIA.deslocamento)}%.</>,
      fonte: "IBGE, Censo 2022",
    },
    {
      tipo: "ranking", etiqueta: "Cultura",
      titulo: ["Quem tem mais espaços de cultura por habitante no ABC? ", "Rio Grande da Serra"],
      indicador: "Centros culturais, casas e espaços de cultura por 100 mil habitantes · 2021",
      campo: "cultura", maiorMelhor: true, formato: (v) => umDecimal(v), teto: 15, media: MEDIA.cultura,
      destaques: ["Rio Grande da Serra", "Mauá"], corDe: destaca("Rio Grande da Serra", "Mauá"),
      nota: <>É a única do ABC acima da média da Grande SP. Mauá fica em {maua.culturaPos}º de {N}.</>,
      fonte: "IBGE, Pesquisa de Informações Básicas Municipais (Munic), 2021",
    },
    fimTema(["O que falta", "na sua cidade?"]),
  ],
};

const sbc = cid("São Bernardo do Campo");
CARROSSEIS["educacao"] = {
  slides: [
    {
      tipo: "capa",
      etiqueta: "Educação no ABC",
      titulo: ["As surpresas da", "educação no ABC"],
      subtitulo: `Analfabetismo, ensino médio completo e internet nas escolas: as 7 cidades do ABC entre as ${N} da Grande SP.`,
      previa: [
        { pos: "1º", texto: "menos analfabetismo: São Caetano" },
        { pos: "4º", texto: "ensino médio completo: Ribeirão Pires" },
        { pos: "35º", texto: "ensino médio completo: São Bernardo", ruim: true },
        { pos: "39º", texto: "internet nas escolas: São Caetano", ruim: true },
      ],
    },
    {
      tipo: "ranking", etiqueta: "Analfabetismo",
      titulo: ["São Caetano tem o menor analfabetismo da Grande SP, ", "e o pódio é todo do ABC"],
      indicador: "% da população com 15 anos ou mais que não sabe ler e escrever · 2022",
      topoBarras: 550, campo: "analfabetismo", formato: pctR, teto: 4.6, media: MEDIA.analfabetismo, medalhas: true, destaques: [],
      corDe: (c) => (c.analfabetismoPos <= 3 ? COR.dourado : c.analfabetismo > MEDIA.analfabetismo ? COR.vermelho : COR.azulSuave),
      nota: <>Só <b>Rio Grande da Serra</b> fica acima da média da região, com taxa <b>{vezes(rgs.analfabetismo / scs.analfabetismo)}</b> a de São Caetano.</>,
      fonte: "IBGE, Censo 2022",
    },
    {
      tipo: "ranking", etiqueta: "Ensino médio", ruim: true,
      titulo: ["Ribeirão Pires lidera o ABC em ensino médio completo; ", `São Bernardo é ${sbc.jovensEMPos}º de ${N}`],
      indicador: "% dos jovens de 18 e 19 anos com o ensino médio concluído · 2022",
      topoBarras: 550, campo: "jovensEM", maiorMelhor: true, formato: pctR, base: 40, teto: 85, media: MEDIA.jovensEM,
      destaques: ["Ribeirão Pires", "São Bernardo do Campo"], corDe: destaca("Ribeirão Pires", "São Bernardo do Campo"),
      nota: <>Em São Bernardo, cerca de <b>4 em cada 10</b> jovens de 18 e 19 anos não terminaram o ensino médio. São Caetano também fica abaixo da média.</>,
      fonte: "IBGE, Censo 2022",
    },
    {
      tipo: "ranking", etiqueta: "Internet nas escolas", ruim: true,
      titulo: ["São Caetano é a ", `última das ${N} em internet nas escolas`],
      indicador: "% das escolas públicas com acesso à internet · 2024",
      campo: "internetEscolas", maiorMelhor: true, formato: pctR, teto: 100, media: MEDIA.internetEscolas,
      destaques: ["Santo André", "São Caetano do Sul"], corDe: destaca("Santo André", "São Caetano do Sul"),
      nota: <>Só 4 em cada 10 escolas públicas de São Caetano têm internet. Santo André é a melhor do ABC, em {sa.internetEscolasPos}º.</>,
      fonte: "INEP, Censo Escolar 2024",
    },
    fimTema(["Como é a escola", "na sua cidade?"]),
  ],
};

// ---------- Proximidade a serviços e emprego (IPSE/Imds, ranking da Forbes) ----------

const CURTO = { "São Bernardo do Campo": "São Bernardo", "São Caetano do Sul": "São Caetano", "Rio Grande da Serra": "Rio Gde. da Serra" };
const km = (v) => `${v.toFixed(1).replace(".", ",")} km`;
const notaIpse = (v) => v.toFixed(4).replace(".", ",");
const distancias = (campo) => ipse.cidades.map((c) => ({ nome: c.nome, curto: CURTO[c.nome] ?? c.nome, valor: c[campo] }));
const RODAPE_IMDS = "Fonte: Imds, Plataforma Vizinhança · distância média das moradias até o serviço mais próximo · dados de 2019";
const destacaScsDiadema = (c) => (c.nome === "São Caetano do Sul" || c.nome === "Diadema" ? COR.dourado : COR.azulSuave);
const ipseDe = (nome) => ipse.cidades.find((c) => c.nome === nome);

CARROSSEIS["proximidade-servicos"] = {
  slides: [
    {
      tipo: "capa",
      etiqueta: "Ranking nacional · Forbes",
      titulo: ["São Caetano é a nº 1", "do Brasil em serviços perto de casa"],
      subtitulo: "Escola, saúde, assistência social e emprego: o ranking do Imds divulgado pela Forbes tem 3 cidades do ABC no top 50.",
      previa: [
        { pos: "1º", texto: "São Caetano do Sul" },
        { pos: "4º", texto: "Diadema" },
        { pos: "21º", texto: "Mauá" },
        { pos: "0,1 km", texto: "até o emprego mais perto, em São Caetano" },
      ],
      rodapeCapa: "Índice de Proximidade a Serviços e Emprego (Imds) · dados de 2019",
    },
    {
      tipo: "lista",
      etiqueta: "O ranking",
      titulo: ["3 das 21 primeiras ", "são do ABC"],
      indicador: "Índice de Proximidade a Serviços e Emprego (IPSE), de 0 a 1 · 2019",
      itens: [
        ...ipse.forbes.top5.map(([nome, uf, v], i) => ({ pos: i + 1, nome: `${nome} (${uf})`, valor: notaIpse(v), abc: !!ipse.forbes.abc[nome] })),
        { separador: true },
        { pos: 21, nome: "Mauá (SP)", valor: notaIpse(ipse.forbes.abc["Mauá"][1]), abc: true },
      ],
      nota: <>Santo André, São Bernardo, Ribeirão Pires e Rio Grande da Serra <b>ficaram fora do top 50</b>.</>,
      rodape: "Fonte: Forbes Brasil (07/12/2026), com o IPSE do Imds · notas arredondadas na 4ª casa decimal",
    },
    {
      tipo: "barras",
      etiqueta: "Emprego",
      titulo: ["Em São Caetano e Diadema, o emprego formal mais perto fica a ", "uns 100 metros"],
      indicador: "Distância até o estabelecimento com emprego formal mais próximo",
      valores: distancias("emprego"), formato: km, corDe: destacaScsDiadema,
      nota: <>Em São Bernardo, a distância é <b>cerca de {Math.round(ipseDe("São Bernardo do Campo").emprego / ipseDe("São Caetano do Sul").emprego)} vezes</b> a de São Caetano.</>,
      rodape: RODAPE_IMDS,
    },
    {
      tipo: "barras",
      etiqueta: "Saúde",
      titulo: ["A unidade de saúde mais perto: ", "de 0,4 km a 3,5 km no ABC"],
      indicador: "Distância até a unidade de saúde mais próxima",
      valores: distancias("saude"), formato: km,
      nota: <>Em São Caetano, a unidade de saúde mais perto fica a cerca de <b>{Math.round(ipseDe("São Caetano do Sul").saude * 100) * 10} metros</b>, em média.</>,
      rodape: RODAPE_IMDS,
    },
    {
      tipo: "barras",
      etiqueta: "Educação",
      titulo: ["A escola mais perto fica ", "a 2,7 km em São Bernardo"],
      indicador: "Distância até a escola mais próxima",
      valores: distancias("escola"), formato: km,
      corDe: (c) => (c.nome === "São Caetano do Sul" ? COR.dourado : c.nome === "São Bernardo do Campo" ? COR.vermelho : COR.azulSuave),
      nota: <>Parte da explicação: São Bernardo e Santo André têm grandes áreas de manancial e zona rural, com casas mais espalhadas.</>,
      rodape: RODAPE_IMDS,
    },
    {
      tipo: "barras",
      etiqueta: "Assistência social",
      titulo: ["O CRAS mais perto: ", "Diadema e São Caetano quase empatam"],
      indicador: "Distância até o equipamento de assistência social básica mais próximo, como o CRAS",
      valores: distancias("assistencia"), formato: km, corDe: destacaScsDiadema,
      nota: <>Em Santo André e São Bernardo, a distância média passa de <b>3 km</b>.</>,
      rodape: RODAPE_IMDS,
    },
    fimTema(["Tem tudo perto", "de você?"]),
  ],
};
