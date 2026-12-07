import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import dados from "../dados/abc.json";
import md from "../dados/desigualdade.json";
import extra from "../dados/desigualdade-extra.json";
import { COR, FONTE } from "./tema.js";
import { Logo } from "./componentes.jsx";
import { calcularTempos, porId } from "./tempo.js";
import { montarContagens } from "./contagens.js";

// Vídeos avulsos de contagem (fora da série de episódios), visual claro e voz feminina.
// Cada vídeo é configurado em contagens.js; este componente só desenha.
export const CONTAGENS = montarContagens(dados, md, extra);
export const calcularTemposContagem = calcularTempos((p) => CONTAGENS[p.nome].pasta, (p) => CONTAGENS[p.nome].roteiro);
export const duracaoMinimaContagem = (nome) => CONTAGENS[nome].roteiro.reduce((s, c) => s + c.minimo, 0);

export const TINTA = COR.fundo;
const MEDALHA = ["#D9A93F", "#AEB7C2", "#B9773F"];
const CORES = { vermelho: COR.vermelho, dourado: COR.dourado };
export const lin = (f, a, b) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
export const mola = (f, inicio, damping = 13) => spring({ frame: f - inicio, fps: 30, config: { damping } });
const SOMBRA_TEXTO = "0 0 8px #F5F2EA, 0 0 8px #F5F2EA, 0 0 4px #F5F2EA";

// Momentos de cada fase (em quadros), calculados a partir da duração das falas
function montarTempos(cfg, cenas) {
  const C = porId(cenas);
  const revela = {};
  for (const c of cenas) (c.revela || []).forEach((pos, i) => (revela[pos] = c.inicio + 8 + i * 14));
  const fimDe = (c) => c.inicio + c.duracao;
  const T = { contagem: C.contagem.inicio, revela, pergunta: C.pergunta.inicio, primeiro: C.primeiro.inicio + 6, razao: C.razao.inicio, virada: C.virada.inicio, fim: C.fim.inicio };
  revela[1] = T.primeiro;
  const L = cfg.legendas;
  const meio = C.abertura.inicio + Math.round(C.abertura.quadrosFala * 0.55);
  const legendas = [
    { de: 5, ate: meio, l: L.abertura[0] },
    { de: meio, ate: fimDe(C.abertura), l: L.abertura[1] },
    ...cenas.filter((c) => L[c.id] && c.id !== "abertura").map((c) => ({ de: c.inicio + (c.id === "primeiro" ? 30 : c.id === "fim" ? 10 : 0), ate: fimDe(c), l: L[c.id] })),
  ];
  return { T, legendas };
}

// ---------- desenhos

function Escudo({ tamanho = 70, cor = TINTA, check = COR.douradoClaro }) {
  return (
    <svg width={tamanho} height={tamanho * 1.15} viewBox="0 0 100 115">
      <path d="M50 4 L92 20 V54 C92 82 72 102 50 111 C28 102 8 82 8 54 V20 Z" fill={cor} stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
      <path d="M30 57 L45 72 L72 42" fill="none" stroke={check} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const estrela = (cx, cy, r) => {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.42 : r;
    p.push(`${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`);
  }
  return p.join(" ");
};

// Bandeiras simplificadas (190 × 118)
function Bandeira({ pais, largura = 150 }) {
  const conteudo = {
    eua: (
      <>
        {Array.from({ length: 13 }, (_, i) => <rect key={i} y={(i * 118) / 13} width="190" height={118 / 13 + 0.5} fill={i % 2 ? "#fff" : "#B22234"} />)}
        <rect width="76" height={(118 / 13) * 7} fill="#3C3B6E" />
        {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={8 + (i % 5) * 15} cy={8 + Math.floor(i / 5) * 15} r="3" fill="#fff" />)}
      </>
    ),
    brasil: (
      <>
        <rect width="190" height="118" fill="#009C3B" />
        <polygon points="95,10 178,59 95,108 12,59" fill="#FFDF00" />
        <circle cx="95" cy="59" r="27" fill="#002776" />
        <path d="M70 52 Q95 44 120 64" stroke="#fff" strokeWidth="5" fill="none" />
      </>
    ),
    portugal: (
      <>
        <rect width="190" height="118" fill="#DA291C" />
        <rect width="76" height="118" fill="#046A38" />
        <circle cx="76" cy="59" r="24" fill="none" stroke="#FFE900" strokeWidth="7" />
        <rect x="66" y="45" width="20" height="26" rx="3" fill="#fff" stroke="#DA291C" strokeWidth="4" />
      </>
    ),
    indonesia: (
      <>
        <rect width="190" height="59" fill="#CE1126" />
        <rect y="59" width="190" height="59" fill="#fff" />
        <rect width="190" height="118" fill="none" stroke="rgba(10,33,64,.15)" strokeWidth="3" />
      </>
    ),
    ue: (
      <>
        <rect width="190" height="118" fill="#003399" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return <polygon key={i} points={estrela(95 + 36 * Math.cos(a), 59 + 36 * Math.sin(a), 7)} fill="#FFCC00" />;
        })}
      </>
    ),
  }[pais];
  if (!conteudo) return null;
  return (
    <svg width={largura} height={largura * 0.62} viewBox="0 0 190 118" style={{ boxShadow: "0 6px 18px rgba(10,33,64,.25)", flexShrink: 0 }}>
      {conteudo}
    </svg>
  );
}

const NOME_PAIS = { eua: "EUA", brasil: "BRASIL", portugal: "PORTUGAL", indonesia: "INDONÉSIA", ue: "EUROPA" };

export function Topo() {
  return (
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 16 }}>
      <Logo tamanho={64} cor={TINTA} />
      <span style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 30, letterSpacing: "0.16em", color: TINTA }}>ÍNDICE ABC</span>
    </div>
  );
}

export function Titulo({ linhas, inicio }) {
  const f = useCurrentFrame();
  const s = mola(f, inicio, 15);
  return (
    <div style={{ position: "absolute", top: 330, left: 40, right: 40, textAlign: "center", transform: `translateY(${(1 - s) * 30}px)`, opacity: s }}>
      {linhas.map(([texto, cor], i) => (
        <div key={i} style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: texto.length > 14 ? 80 : 96, lineHeight: 1.02, letterSpacing: "-0.02em", color: CORES[cor] ?? TINTA }}>
          {texto}
        </div>
      ))}
    </div>
  );
}

function MapaContagem({ cfg, inicio, topo = 640, largura = 640 }) {
  const f = useCurrentFrame();
  const esc = largura / dados.mapa.largura;
  const { bons = [], ruins = [], bandeiras = [], pins = [] } = cfg.mapa;
  const primeiro = cfg.lista[0].nome;
  const cid = (nome) => dados.cidades.find((c) => c.nome === nome);
  return (
    <div style={{ position: "absolute", top: topo, left: (1080 - largura) / 2 - (bandeiras.length ? 80 : 0), width: largura, height: dados.mapa.altura * esc }}>
      <svg width={largura} height={dados.mapa.altura * esc} viewBox={`0 0 ${dados.mapa.largura} ${dados.mapa.altura}`} style={{ position: "absolute", inset: 0, opacity: lin(f, inicio, inicio + 15) }}>
        {dados.cidades.map((c) => (
          <path key={c.nome} d={c.desenho} fill={c.nome === primeiro && !pins.length ? "rgba(199,154,69,.28)" : "rgba(15,46,82,.06)"} stroke={TINTA} strokeOpacity={0.55} strokeWidth={3} strokeLinejoin="round" />
        ))}
      </svg>
      {bons.map((nome, i) => {
        const c = cid(nome);
        const s = mola(f, inicio + 14 + i * 7, 10);
        const ok = nome === primeiro;
        const t = ok ? 92 : 62;
        return (
          <div key={nome} style={{ position: "absolute", left: c.centro[0] * esc - t / 2, top: c.centro[1] * esc - t * 0.6, transform: `scale(${s})` }}>
            <Escudo tamanho={t} cor={ok ? COR.dourado : TINTA} check={ok ? "#fff" : COR.douradoClaro} />
          </div>
        );
      })}
      {ruins.map((nome) => {
        const c = cid(nome);
        return <div key={nome} style={{ position: "absolute", left: c.centro[0] * esc - 14, top: c.centro[1] * esc - 14, width: 28, height: 28, borderRadius: "50%", background: "rgba(184,69,61,.85)", border: "4px solid #fff", opacity: lin(f, inicio + 55, inicio + 65) }} />;
      })}
      {pins.map(([nome, pais], i) => {
        const c = cid(nome);
        const s = mola(f, inicio + 18 + i * 22, 11);
        return (
          <div key={nome} style={{ position: "absolute", left: c.centro[0] * esc - 60, top: c.centro[1] * esc - 46, transform: `scale(${s})`, textAlign: "center" }}>
            <Bandeira pais={pais} largura={120} />
            <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 24, color: TINTA, marginTop: 6, textShadow: SOMBRA_TEXTO }}>{NOME_PAIS[pais]}</div>
          </div>
        );
      })}
      {bandeiras.map((pais, i) => (
        <div key={pais} style={{ position: "absolute", left: largura + 40, top: dados.mapa.altura * esc * 0.42 + i * 150, textAlign: "center", transform: `scale(${mola(f, inicio + 60, 12)})` }}>
          <Bandeira pais={pais} largura={150} />
          <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 30, color: TINTA, marginTop: 12 }}>{NOME_PAIS[pais]}</div>
        </div>
      ))}
    </div>
  );
}

function Medalha({ pos, aparece }) {
  const cor = MEDALHA[pos - 1] ?? TINTA;
  return (
    <div style={{ width: 76, height: 76, borderRadius: "50%", background: cor, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${aparece})`, boxShadow: "0 4px 10px rgba(10,33,64,.18)", flexShrink: 0 }}>
      <span style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 32, color: pos <= 3 ? TINTA : "#fff" }}>{pos}º</span>
    </div>
  );
}

const topoGrafico = (cfg) => (cfg.referencias.some((r) => r.linha) ? 700 : 640);
const altLinha = (cfg) => cfg.alt ?? 120;
const linhasVisiveis = (cfg, f, T) => (f >= T.virada ? cfg.lista.length : cfg.n);
const fimGrafico = (cfg, f, T) => topoGrafico(cfg) + altLinha(cfg) * linhasVisiveis(cfg, f, T) + 40;

// Gráfico: as n primeiras com medalha, reveladas do n-ésimo ao 1º; as demais aparecem na virada
function Grafico({ cfg, T }) {
  const f = useCurrentFrame();
  const ESQ = 120;
  const LARG = cfg.larg ?? 760;
  const base = cfg.base ?? 0;
  const x = (v) => Math.max(0, ((v - base) / (cfg.teto - base)) * LARG);
  const ALT = altLinha(cfg);
  const naVirada = f >= T.virada;
  const nLinhas = linhasVisiveis(cfg, f, T);
  const quando = { inicio: T.contagem + 10, primeiro: T.primeiro + 20, razao: T.razao, virada: T.virada + 10 };

  return (
    <div style={{ position: "absolute", top: topoGrafico(cfg), left: 60, width: 960, opacity: lin(f, T.contagem, T.contagem + 15) * (1 - lin(f, T.fim - 10, T.fim + 5)) }}>
      {cfg.referencias.map((r) => {
        const op = lin(f, quando[r.desde], quando[r.desde] + 20);
        const cor = r.pais ? COR.vermelho : COR.azulSuave;
        const topoRotulo = r.linha ? -132 : -82;
        return (
          <React.Fragment key={r.rotulo}>
            <div style={{ position: "absolute", left: ESQ + x(r.valor), top: topoRotulo + 46, height: ALT * nLinhas + 10 - (topoRotulo + 46), borderLeft: `4px dashed ${cor}`, opacity: op }} />
            <div style={{ position: "absolute", left: ESQ + x(r.valor) - 60, top: topoRotulo, display: "flex", alignItems: "center", gap: 10, opacity: op, whiteSpace: "nowrap", transform: x(r.valor) > LARG * 0.6 ? "translateX(calc(-100% + 120px))" : "none" }}>
              {r.pais && <Bandeira pais={r.pais} largura={50} />}
              <span style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 28, color: cor, textShadow: SOMBRA_TEXTO }}>{r.rotulo} {r.texto ?? cfg.formato(r.valor)}</span>
            </div>
          </React.Fragment>
        );
      })}

      {cfg.lista.map((c, i) => {
        const pos = i + 1;
        const extraLinha = pos > cfg.n;
        if (extraLinha && !naVirada) return null;
        const inicio = extraLinha ? T.virada + 20 + (pos - cfg.n - 1) * 18 : T.revela[pos];
        const p = lin(f, inicio, inicio + 18);
        const ehPrimeiro = pos === 1;
        const misterio = ehPrimeiro && f >= T.pergunta && f < T.primeiro;
        const corExtra = cfg.extrasBons ? "#3E7CB1" : COR.vermelho;
        const corBarra = extraLinha ? corExtra : ehPrimeiro ? COR.dourado : TINTA;
        const brilho = ehPrimeiro && f >= T.primeiro;
        const apagada = naVirada && !cfg.viradaDestaque.includes(c.nome) ? 0.35 : 1;
        const corNome = extraLinha || (naVirada && cfg.viradaDestaque.includes(c.nome) && !ehPrimeiro) ? corExtra : ehPrimeiro ? COR.vermelho : TINTA;
        return (
          <div key={c.nome} style={{ position: "absolute", top: (pos - 1) * ALT, left: 0, right: 0, height: ALT - 18, display: "flex", alignItems: "center", opacity: apagada * (extraLinha ? lin(f, inicio - 6, inicio + 6) : 1) }}>
            {extraLinha ? (
              <div style={{ width: 76, flexShrink: 0, textAlign: "center", fontFamily: FONTE.texto, fontWeight: 700, fontSize: 30, color: corExtra }}>{pos}º</div>
            ) : (
              <Medalha pos={pos} aparece={ehPrimeiro ? mola(f, T.pergunta, 11) : mola(f, T.contagem + 20 + (cfg.n - pos) * 4, 12)} />
            )}
            <div style={{ position: "absolute", left: ESQ, top: ALT < 110 ? -4 : 0, right: 0 }}>
              <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: ALT < 110 ? 32 : 36, letterSpacing: "0.02em", color: corNome, height: ALT < 110 ? 40 : 46, opacity: misterio || p > 0 ? 1 : 0 }}>
                {misterio ? "?" : c.curto.toUpperCase()}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: ALT < 110 ? 2 : 6 }}>
                {misterio ? (
                  <div style={{ width: 300, height: ALT < 110 ? 42 : 50, border: `4px dashed ${COR.vermelho}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTE.texto, fontWeight: 700, fontSize: 34, color: COR.vermelho, opacity: 0.6 + 0.4 * Math.sin(f / 4) }}>?</div>
                ) : (
                  <>
                    <div style={{ height: ALT < 110 ? 42 : 50, width: x(c.v) * p, background: corBarra, boxShadow: brilho ? `0 0 0 ${6 + 4 * Math.sin(f / 5)}px rgba(199,154,69,.25)` : "none" }} />
                    <span style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: ehPrimeiro ? 52 : 40, color: extraLinha ? corExtra : ehPrimeiro ? COR.dourado : TINTA, opacity: p, textShadow: SOMBRA_TEXTO, position: "relative", whiteSpace: "nowrap" }}>
                      {cfg.formato(c.v * Math.min(1, p * 1.05))}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: ALT * nLinhas + 6, left: ESQ, fontFamily: FONTE.texto, fontWeight: 600, fontSize: 24, letterSpacing: "0.08em", color: "rgba(10,33,64,.45)" }}>{cfg.unidade}</div>
    </div>
  );
}

export function Legenda({ legendas, topo }) {
  const f = useCurrentFrame();
  const item = legendas.find((x) => f >= x.de && f < x.ate);
  if (!item) return null;
  const [texto, caixa] = item.l;
  const s = mola(f, item.de, 14);
  return (
    <div style={{ position: "absolute", top: topo, left: 40, right: 40, display: "flex", justifyContent: "center", flexWrap: "wrap", alignItems: "center", gap: "10px 14px", transform: `scale(${0.9 + 0.1 * s})`, opacity: s }}>
      <span style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 50, color: TINTA }}>{texto}</span>
      <span style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 50, color: "#fff", background: TINTA, padding: "2px 16px", borderRadius: 10 }}>{caixa}</span>
    </div>
  );
}

export function Fonte({ texto, topo }) {
  return <div style={{ position: "absolute", top: topo, left: 80, right: 80, textAlign: "center", fontFamily: FONTE.texto, fontSize: 21, lineHeight: 1.35, color: "rgba(10,33,64,.5)" }}>{texto}</div>;
}

export function Contagem({ nome, cenas }) {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const cfg = CONTAGENS[nome];
  if (!cfg || !cenas?.length) return null;
  const { T, legendas } = montarTempos(cfg, cenas);
  const tt = cfg.titulos;
  const titulo =
    f < T.contagem ? { l: tt.abertura, i: 0 }
    : f < T.pergunta ? { l: tt.contagem, i: T.contagem }
    : f < T.primeiro ? { l: tt.pergunta, i: T.pergunta }
    : f < T.virada ? { l: tt.primeiro, i: T.primeiro }
    : f < T.fim ? { l: tt.virada, i: T.virada }
    : { l: tt.fim, i: T.fim };
  const volume = (q) => interpolate(q, [0, 15, durationInFrames - 40, durationInFrames], [0, 0.13, 0.13, 0], { extrapolateRight: "clamp" });
  const sons = [
    ["whoosh", T.contagem],
    ...Object.entries(T.revela).filter(([p]) => p !== "1").map(([, q]) => ["pop", q]),
    ["transicao", T.pergunta],
    ["impacto", T.primeiro],
    ["whoosh", T.virada],
    ["barras", T.virada + 20],
    ["final", T.fim],
  ];
  const noGrafico = f >= T.contagem && f < T.fim;
  const fimG = fimGrafico(cfg, f, T);
  const topoLegenda = noGrafico ? Math.max(1340, fimG + 50) : 1340;
  const topoFonte = noGrafico ? Math.max(1525, f >= T.virada ? fimG + 30 : topoLegenda + 150) : 1525;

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
          <Audio src={staticFile(`sfx/${som}.mp3`)} volume={som === "impacto" ? 0.4 : 0.25} />
        </Sequence>
      ))}

      <Topo />
      <Titulo key={titulo.i} linhas={titulo.l} inicio={titulo.i} />

      {f < T.contagem && (
        <div style={{ opacity: 1 - lin(f, T.contagem - 12, T.contagem) }}>
          <MapaContagem cfg={cfg} inicio={10} topo={tt.abertura.length > 2 ? 700 : 640} />
        </div>
      )}
      <Grafico cfg={cfg} T={T} />
      {f >= T.fim && <MapaContagem cfg={cfg} inicio={T.fim + 5} topo={tt.fim.length > 2 ? 760 : 680} largura={560} />}

      {!(f >= T.virada && f < T.fim) && <Legenda legendas={legendas} topo={topoLegenda} />}
      <Fonte texto={cfg.fonte} topo={topoFonte} />
    </AbsoluteFill>
  );
}
