import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, getStaticFiles, interpolate, interpolateColors, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COR, FONTE, pesoFalado } from "./tema.js";

const suave = Easing.bezier(0.65, 0, 0.35, 1);

// Valor que vai de "de" até "ate" entre os quadros inicio e fim, com aceleração suave
export function anima(frame, inicio, fim, de = 0, ate = 1) {
  return interpolate(frame, [inicio, fim], [de, ate], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: suave });
}

// Fundo azul-marinho com a mesma grade discreta do site
export function Fundo() {
  return (
    <AbsoluteFill
      style={{
        background: COR.fundo,
        backgroundImage:
          "linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px)",
        backgroundSize: "54px 54px",
      }}
    >
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 40%, rgba(4,14,30,.75) 100%)" }} />
    </AbsoluteFill>
  );
}

// Símbolo do instituto (mesmo desenho do LogoMark do site)
export function Logo({ tamanho = 80, cor = "#fff" }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 200 200" style={{ display: "block" }}>
      <circle cx="100" cy="100" r="88" fill="none" stroke={cor} strokeWidth="7" />
      <rect x="63" y="105" width="18" height="40" rx="3" fill="#8FB8DE" />
      <rect x="91" y="85" width="18" height="60" rx="3" fill="#3E7CB1" />
      <rect x="119" y="63" width="18" height="82" rx="3" fill={cor} />
      <line x1="72" y1="98" x2="100" y2="78" stroke={cor} strokeWidth="4" strokeLinecap="round" />
      <line x1="100" y1="78" x2="128" y2="56" stroke={cor} strokeWidth="4" strokeLinecap="round" />
      <circle cx="72" cy="98" r="4.5" fill={cor} />
      <circle cx="100" cy="78" r="4.5" fill={cor} />
      <circle cx="128" cy="56" r="6" fill={cor} />
    </svg>
  );
}

// Faixa do topo: selo da série + episódio + logo
export function Cabecalho({ serie = "O ABC EM NÚMEROS", episodio }) {
  const frame = useCurrentFrame();
  const entrada = anima(frame, 0, 15);
  return (
    <div style={{ position: "absolute", top: 220, left: 60, right: 60, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: entrada }}>
      <div style={{ display: "flex", alignItems: "stretch", fontFamily: FONTE.texto, fontWeight: 700, letterSpacing: "0.08em" }}>
        <div style={{ background: COR.dourado, color: "#2A1F0A", padding: "12px 20px", fontSize: 28 }}>{serie}</div>
        {episodio && <div style={{ border: `3px solid ${COR.dourado}`, color: COR.douradoClaro, padding: "9px 18px", fontSize: 28 }}>{episodio}</div>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ textAlign: "right", fontFamily: FONTE.texto, color: COR.textoSuave, fontSize: 20, letterSpacing: "0.2em", lineHeight: 1.3 }}>
          ÍNDICE<br />ABC
        </div>
        <Logo tamanho={74} />
      </div>
    </div>
  );
}

// Fonte dos dados, sempre visível no rodapé
export function Rodape({ texto }) {
  return (
    <div style={{ position: "absolute", top: 318, left: 60, right: 140, fontFamily: FONTE.texto, fontSize: 20, lineHeight: 1.35, color: "rgba(183,198,216,.7)" }}>
      {texto}
    </div>
  );
}

// Legenda palavra por palavra: mostra blocos curtos e destaca a palavra que está sendo falada.
// "duracao" é o tempo (em quadros) que a frase leva pra ser falada.
export function Legenda({ texto, duracao, palavrasPorBloco = 3, topo = 1270 }) {
  const frame = useCurrentFrame();
  const palavras = texto.split(" ");
  // cada palavra ganha um tempo proporcional ao que leva pra ser falada (números por extenso demoram mais)
  const pesos = palavras.map(pesoFalado);
  const total = pesos.reduce((a, b) => a + b, 0);
  const inicios = pesos.map((_, i) => (pesos.slice(0, i).reduce((a, b) => a + b, 0) / total) * duracao);
  const atual = Math.max(0, inicios.findLastIndex((t) => frame >= t));
  const bloco = Math.floor(atual / palavrasPorBloco);
  const visiveis = palavras.slice(bloco * palavrasPorBloco, bloco * palavrasPorBloco + palavrasPorBloco);
  const inicioBloco = inicios[bloco * palavrasPorBloco];
  const pulo = spring({ frame: frame - inicioBloco, fps: 30, config: { damping: 14, stiffness: 180 } });

  return (
    <div style={{ position: "absolute", top: topo, left: 60, right: 140, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "10px 18px", transform: `scale(${0.85 + 0.15 * pulo})` }}>
      {visiveis.map((p, i) => {
        const indice = bloco * palavrasPorBloco + i;
        const falada = indice <= atual;
        const agora = indice === atual;
        return (
          <span
            key={indice}
            style={{
              fontFamily: FONTE.texto,
              fontWeight: 700,
              fontSize: 76,
              textTransform: "uppercase",
              color: agora ? "#2A1F0A" : "#fff",
              background: agora ? COR.dourado : "transparent",
              padding: "0 14px",
              opacity: falada ? 1 : 0.35,
              textShadow: agora ? "none" : "0 4px 18px rgba(0,0,0,.6)",
            }}
          >
            {p}
          </span>
        );
      })}
    </div>
  );
}

// Número grande que "conta" do zero até o valor
export function NumeroGrande({ valor, formato, inicio = 0, duracao = 30, rotulo, cor = "#fff", tamanho = 150, topo, alinhar = "center" }) {
  const frame = useCurrentFrame();
  const p = anima(frame, inicio, inicio + duracao);
  const entrada = spring({ frame: frame - inicio, fps: 30, config: { damping: 16 } });
  return (
    <div style={{ position: "absolute", top: topo, left: 60, right: 140, textAlign: alinhar, opacity: entrada, transform: `translateY(${(1 - entrada) * 40}px)` }}>
      <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: tamanho, color: cor, letterSpacing: "-0.02em", lineHeight: 1, textShadow: "0 6px 30px rgba(0,0,0,.55)" }}>
        {formato(valor * p)}
      </div>
      {rotulo && (
        <div style={{ display: "inline-block", marginTop: 18, background: COR.vermelho, color: "#fff", fontFamily: FONTE.texto, fontWeight: 700, fontSize: 30, letterSpacing: "0.06em", padding: "6px 16px", textTransform: "uppercase" }}>
          {rotulo}
        </div>
      )}
    </div>
  );
}

// Enquadramento da "câmera" do mapa: caixa [x0, y0, x1, y1] em coordenadas do mapa
export function caixaDaCidade(cidade, folga = 0.6) {
  const [x0, y0, x1, y1] = cidade.caixa;
  const w = x1 - x0;
  const h = y1 - y0;
  return [x0 - w * folga, y0 - h * folga, x1 + w * folga, y1 + h * folga];
}

export function misturaCaixa(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}

// Mapa do Grande ABC com os contornos oficiais do IBGE.
// estado(cidade, i) devolve { desenho (0–1), preenchimento, contorno, destaque } de cada cidade.
export function Mapa({ dados, camera, estado, rotulos = 1, topo = 330, opacidade = 1 }) {
  const { largura, altura } = dados.mapa;
  const [x0, y0, x1, y1] = camera;
  const escala = Math.min(largura / (x1 - x0), altura / (y1 - y0));
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const transform = `translate(${largura / 2} ${altura / 2}) scale(${escala}) translate(${-cx} ${-cy})`;

  return (
    <svg width={largura} height={altura} viewBox={`0 0 ${largura} ${altura}`} style={{ position: "absolute", top: topo, left: (1080 - largura) / 2, opacity: opacidade, overflow: "visible" }}>
      <defs>
        {/* esmaece as bordas de cima e de baixo, pra o mapa não parecer uma caixa recortada */}
        <linearGradient id="esmaecer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" />
          <stop offset="0.07" stopColor="#fff" />
          <stop offset="0.72" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id="quadro" maskUnits="userSpaceOnUse" x={-60} y={-40} width={largura + 120} height={altura + 80}>
          <rect x={-60} y={-40} width={largura + 120} height={altura + 80} fill="url(#esmaecer)" />
        </mask>
      </defs>
      <g mask="url(#quadro)">
        <g transform={transform}>
          <path d={dados.saoPaulo} fill="rgba(255,255,255,.035)" stroke="rgba(183,198,216,.25)" strokeWidth={1.5 / escala} />
          {dados.cidades.map((c, i) => {
            const e = estado(c, i);
            return (
              <path
                key={c.nome}
                d={c.desenho}
                pathLength={1}
                fill={e.preenchimento}
                fillOpacity={e.desenho}
                stroke={e.contorno}
                strokeWidth={(e.destaque ? 5 : 2.2) / escala}
                strokeDasharray={1}
                strokeDashoffset={1 - e.desenho}
                strokeLinejoin="round"
              />
            );
          })}
          {/* nomes por cima de todas as formas */}
          {dados.cidades.map((c, i) => {
            const e = estado(c, i);
            const op = rotulos * (e.rotulo ?? 1) * e.desenho;
            if (op <= 0.01) return null;
            return (
              <text
                key={c.nome}
                x={c.centro[0]}
                y={c.centro[1]}
                textAnchor="middle"
                dominantBaseline="middle"
                fontFamily={FONTE.texto}
                fontWeight={700}
                fontSize={(e.destaque ? 34 : 24) / escala}
                fill="#fff"
                stroke="rgba(6,20,40,.85)"
                strokeWidth={6 / escala}
                paintOrder="stroke"
                opacity={op}
                style={{ textTransform: "uppercase", letterSpacing: "0.04em" }}
              >
                {c.curto}
              </text>
            );
          })}
        </g>
      </g>
    </svg>
  );
}

// Cor do mapa de calor: do azul (menor) ao dourado (maior)
export function corEscala(t) {
  return interpolateColors(t, [0, 0.5, 1], ["#1C3A5E", "#5D6E6A", COR.dourado]);
}

// Tela final: logo, chamada e endereço do site
export function Encerramento({ chamada, frameLocal }) {
  const { fps } = useVideoConfig();
  const s = spring({ frame: frameLocal, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 40, opacity: s, paddingBottom: 340, paddingRight: 80 }}>
      <div style={{ transform: `scale(${0.7 + 0.3 * s})` }}><Logo tamanho={230} /></div>
      <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: 84, color: "#fff", textAlign: "center", lineHeight: 1.1, padding: "0 80px" }}>{chamada}</div>
      <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 46, color: COR.douradoClaro, borderTop: `3px solid ${COR.dourado}`, paddingTop: 24 }}>indiceabc.com.br</div>
    </AbsoluteFill>
  );
}

// Cena com saída suave: nos últimos quadros o conteúdo sobe um pouco, desfoca e some,
// em vez de sumir de uma vez quando a próxima cena começa.
const SAIDA = 9;
export function Cena({ c, children }) {
  return (
    <Sequence from={c.inicio} durationInFrames={c.duracao} layout="none">
      <SaidaSuave duracao={c.duracao}>{children}</SaidaSuave>
    </Sequence>
  );
}
function SaidaSuave({ duracao, children }) {
  const f = useCurrentFrame();
  const t = anima(f, duracao - SAIDA, duracao);
  if (t <= 0) return children;
  return <AbsoluteFill style={{ opacity: 1 - t, transform: `translateY(${-36 * t}px)`, filter: `blur(${8 * t}px)` }}>{children}</AbsoluteFill>;
}

// Marca da troca de cena: uma linha dourada fina que cruza a tela e um brilho leve que passa junto
export function Transicoes({ cenas }) {
  const frame = useCurrentFrame();
  const troca = cenas.slice(1).find((c) => frame >= c.inicio - 6 && frame < c.inicio + 12);
  if (!troca) return null;
  const t = anima(frame, troca.inicio - 6, troca.inicio + 12);
  const x = -20 + 140 * t; // posição da linha, em % da largura
  const forca = Math.sin(Math.PI * t);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `linear-gradient(100deg, transparent ${x - 18}%, rgba(231,212,164,${0.10 * forca}) ${x}%, transparent ${x + 18}%)` }} />
      <div style={{ position: "absolute", top: 0, bottom: 0, left: `${x}%`, width: 4, background: COR.douradoClaro, opacity: 0.85 * forca, boxShadow: `0 0 24px ${COR.dourado}`, transform: "skewX(-10deg)" }} />
    </AbsoluteFill>
  );
}

// Efeitos sonoros (public/sfx/*.mp3) e quanto cada um soa
const VOLUME_EFEITO = { transicao: 0.3, whoosh: 0.35, pop: 0.45, impacto: 0.7, barras: 0.35, final: 0.5 };
// Efeitos fixos por tipo de cena: [efeito, quadro dentro da cena]
const EFEITOS_DA_CENA = {
  ranking: [["barras", 12]],
  geral: [["barras", 12]],
  media: [["barras", 10]],
  encerramento: [["final", 0]],
};

// Narração de cada cena (no momento certo) + trilha de fundo (public/trilha.mp3) + efeitos.
// A trilha abaixa enquanto a voz fala e sobe nas pausas (ranking, tela final).
// "extras" acrescenta efeitos por cena: { abertura: [["impacto", 8]] }
export function FaixasDeAudio({ cenas, extras = {} }) {
  const arquivos = new Set(getStaticFiles().map((f) => f.name));
  const temTrilha = arquivos.has("trilha.mp3");
  const total = cenas.length ? cenas[cenas.length - 1].inicio + cenas[cenas.length - 1].duracao : 0;
  const falando = (f) => cenas.some((c) => c.audio && f >= c.inicio - 4 && f <= c.inicio + c.quadrosFala + 4);
  const volumeTrilha = (f) => {
    // suaviza a troca olhando alguns quadros em volta
    let soma = 0;
    for (let d = -6; d <= 6; d += 2) soma += falando(f + d) ? 0.08 : 0.32;
    const base = soma / 7;
    const entrada = Math.min(1, f / 15);
    const saida = Math.min(1, Math.max(0, (total - f) / 25));
    return base * entrada * saida;
  };

  const efeitos = [];
  cenas.forEach((c, i) => {
    if (i > 0) efeitos.push({ som: "transicao", quadro: c.inicio - 5 });
    if (c.destaque) efeitos.push({ som: "impacto", quadro: c.inicio + Math.max(10, c.quadroDestaque - 6) });
    for (const [som, q] of [...(EFEITOS_DA_CENA[c.id] || []), ...(extras[c.id] || [])]) efeitos.push({ som, quadro: c.inicio + q });
  });

  return (
    <>
      {cenas.filter((c) => c.audio).map((c) => (
        <Sequence key={c.id} from={c.inicio} durationInFrames={c.duracao} layout="none">
          <Audio src={staticFile(c.audio)} />
        </Sequence>
      ))}
      {efeitos.filter((e) => arquivos.has(`sfx/${e.som}.mp3`)).map((e, i) => (
        <Sequence key={`efeito-${i}`} from={Math.max(0, e.quadro)} durationInFrames={60} layout="none">
          <Audio src={staticFile(`sfx/${e.som}.mp3`)} volume={VOLUME_EFEITO[e.som] ?? 0.4} />
        </Sequence>
      ))}
      {temTrilha && total > 0 && <Audio src={staticFile("trilha.mp3")} volume={volumeTrilha} loop />}
    </>
  );
}

// Legenda de cada cena, no ritmo da fala
export function Legendas({ cenas, topoDe = () => 1270 }) {
  return cenas.filter((c) => !c.semLegenda).map((c) => (
    <Cena key={c.id} c={c}>
      <Legenda texto={c.texto} duracao={c.quadrosFala} topo={topoDe(c)} />
    </Cena>
  ));
}
