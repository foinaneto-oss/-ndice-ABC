// Peças da parceria com o Grande ABC News (formatos do PDF "Formatos parceria ÍNDICE ABC", dez/2026).
// Cada peça é um <Still> no tamanho exato; as do site saem também em 2x (renderStill com scale 2).
// Dado usado: receita da prefeitura por morador, jan–out/2026 (TCE-SP) ÷ população IBGE 2026.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { COR, FONTE } from "./tema.js";
import { Logo } from "./componentes.jsx";

const NAVY = COR.fundo;
const OURO = COR.dourado;
const CLARO = COR.textoSuave;
const URL = "indiceabc.com.br";

// R$ mil por morador, jan–out/2026
export const RECEITA = [
  ["São Caetano do Sul", 13.2],
  ["São Bernardo do Campo", 7.0],
  ["Santo André", 5.4],
  ["Diadema", 4.8],
  ["Ribeirão Pires", 4.5],
  ["Mauá", 3.7],
  ["Rio Grande da Serra", 3.4],
];
const FONTE_DADO = "Fonte: TCE-SP, receita arrecadada pelas prefeituras de jan. a out./2026; IBGE, Estimativas da População 2026.";
const reais = (v) => `R$ ${v.toFixed(1).replace(".", ",")} mil`;

const fundo = { background: `radial-gradient(120% 90% at 20% 10%, #143A66 0%, ${NAVY} 60%, #061629 100%)` };

function Marca({ s = 1, cor = "#fff", sub = true, sigla = CLARO }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 * s }}>
      <Logo tamanho={64 * s} cor={cor} />
      <div>
        <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 26 * s, letterSpacing: "0.16em", color: cor, lineHeight: 1 }}>ÍNDICE ABC</div>
        {sub && <div style={{ marginTop: 6 * s, fontFamily: FONTE.texto, fontWeight: 500, fontSize: 12.5 * s, color: sigla, lineHeight: 1.25 }}>Instituto Índice e Desenvolvimento do ABC</div>}
      </div>
    </div>
  );
}

function Botao({ texto, s = 1 }) {
  return (
    <div style={{ display: "inline-block", background: OURO, color: "#1E1606", fontFamily: FONTE.texto, fontWeight: 700, fontSize: 16 * s, padding: `${10 * s}px ${20 * s}px`, borderRadius: 8 * s, letterSpacing: "0.02em" }}>{texto}</div>
  );
}

function Barras({ s = 1, largura = 600, cor = "#fff", destaque = true }) {
  const max = RECEITA[0][1];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 * s }}>
      {RECEITA.map(([nome, v], i) => {
        const ponta = destaque && (i === 0 || i === RECEITA.length - 1);
        return (
          <div key={nome} style={{ display: "flex", alignItems: "center", gap: 16 * s }}>
            <div style={{ width: 230 * s, textAlign: "right", fontFamily: FONTE.texto, fontWeight: ponta ? 700 : 500, fontSize: 19 * s, color: cor }}>{nome}</div>
            <div style={{ height: 24 * s, width: (largura * v) / max, background: ponta ? OURO : "rgba(255,255,255,.55)", borderRadius: 5 * s }} />
            <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 19 * s, color: ponta ? OURO : cor }}>{reais(v)}</div>
          </div>
        );
      })}
    </div>
  );
}

const Titulo = ({ children, s = 1, tam = 34, cor = "#fff", style }) => (
  <div style={{ fontFamily: FONTE.titulo, fontWeight: 600, fontSize: tam * s, lineHeight: 1.12, color: cor, letterSpacing: "-0.01em", ...style }}>{children}</div>
);
const Pequeno = ({ children, s = 1, tam = 11, cor = "rgba(255,255,255,.5)", style }) => (
  <div style={{ fontFamily: FONTE.texto, fontWeight: 500, fontSize: tam * s, lineHeight: 1.35, color: cor, ...style }}>{children}</div>
);

// ---------------------------------------------------------------- 1. site: lateral 300 × 600
export function BannerLateral() {
  return (
    <AbsoluteFill style={{ ...fundo, padding: 26, display: "flex", flexDirection: "column" }}>
      <Marca s={0.62} />
      <Titulo tam={33} style={{ marginTop: 50 }}>Os números do Grande ABC, <span style={{ color: OURO }}>conferidos na fonte.</span></Titulo>
      <div style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 18 }}>
        {["Pesquisas de opinião", "Contas públicas das prefeituras", "Índices das 7 cidades"].map((t) => (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: FONTE.texto, fontWeight: 600, fontSize: 15, color: "#fff" }}>
            <div style={{ width: 8, height: 8, borderRadius: 4, background: OURO, flexShrink: 0 }} />{t}
          </div>
        ))}
      </div>
      <div style={{ marginTop: "auto" }}>
        <Botao texto="Participe das pesquisas" />
        <div style={{ marginTop: 12, fontFamily: FONTE.numero, fontWeight: 600, fontSize: 15, color: CLARO }}>{URL}</div>
      </div>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 2a. site: dentro da matéria 728 × 90
export function BannerMateria() {
  return (
    <AbsoluteFill style={{ ...fundo, flexDirection: "row", alignItems: "center", padding: "0 22px", gap: 22 }}>
      <Marca s={0.62} sub={false} />
      <div style={{ width: 1, height: 50, background: "rgba(255,255,255,.2)" }} />
      <Titulo tam={21} style={{ flex: 1 }}>Os números das 7 cidades do Grande ABC, <span style={{ color: OURO }}>conferidos na fonte.</span></Titulo>
      <Botao texto="Acesse" s={0.95} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 2b. site: celular 300 × 250
export function BannerQuadrado() {
  return (
    <AbsoluteFill style={{ ...fundo, padding: 20, display: "flex", flexDirection: "column" }}>
      <Marca s={0.5} sub={false} />
      <Titulo tam={23} style={{ marginTop: 16 }}>Quanto a sua prefeitura arrecada <span style={{ color: OURO }}>por morador?</span></Titulo>
      <div style={{ marginTop: 12, display: "flex", gap: 10 }}>
        {[["São Caetano", 13.2], ["Rio Grande da Serra", 3.4]].map(([n, v]) => (
          <div key={n} style={{ flex: 1 }}>
            <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 17, color: "#fff" }}>{reais(v)}</div>
            <div style={{ fontFamily: FONTE.texto, fontWeight: 500, fontSize: 11, color: CLARO }}>{n}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Botao texto="Veja a sua cidade" s={0.82} />
        <Pequeno tam={8} style={{ width: 96, textAlign: "right" }}>TCE-SP e IBGE, jan. a out./2026</Pequeno>
      </div>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 3. selo 600 × 200 (fundo transparente)
export function Selo({ branco }) {
  const cor = branco ? "#fff" : NAVY;
  return (
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 24 }}>
      <Logo tamanho={150} cor={cor} />
      <div>
        <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 28, letterSpacing: "0.3em", color: branco ? "#fff" : OURO }}>PESQUISA</div>
        <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 62, letterSpacing: "0.06em", color: cor, lineHeight: 1 }}>ÍNDICE ABC</div>
      </div>
    </AbsoluteFill>
  );
}

function QR({ tam }) {
  return (
    <div style={{ background: "#fff", padding: tam * 0.07, borderRadius: tam * 0.05 }}>
      <Img src={staticFile("banners/qr-jornal.svg")} style={{ width: tam, height: tam, display: "block" }} />
    </div>
  );
}

// ---------------------------------------------------------------- 4. jornal: faixa na capa 3224 × 945
export function FaixaCapa() {
  return (
    <AbsoluteFill style={{ ...fundo, flexDirection: "row", alignItems: "center", padding: "0 140px", gap: 100 }}>
      <Marca s={2.7} />
      <div style={{ flex: 1 }}>
        <Titulo tam={104}><span style={{ whiteSpace: "nowrap" }}>Os números do Grande ABC,</span><br /><span style={{ color: OURO }}>conferidos na fonte.</span></Titulo>
        <Pequeno tam={48} cor={CLARO} style={{ marginTop: 40 }}>Pesquisas de opinião, contas públicas e índices das 7 cidades.</Pequeno>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
        <QR tam={430} />
        <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 50, color: "#fff" }}>{URL}</div>
      </div>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 5. jornal: meia página 3224 × 2303
export function MeiaPagina() {
  return (
    <AbsoluteFill style={{ ...fundo, padding: "150px 170px", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ background: OURO, color: "#1E1606", fontFamily: FONTE.texto, fontWeight: 700, fontSize: 52, letterSpacing: "0.12em", padding: "18px 36px" }}>O DADO DA SEMANA</div>
        <Marca s={2.4} />
      </div>
      <Titulo tam={128} style={{ marginTop: 90 }}>No mesmo ABC, uma prefeitura arrecada <span style={{ color: OURO }}>quase 4 vezes mais</span> por morador do que a outra.</Titulo>
      <div style={{ marginTop: 90, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div>
          <Pequeno tam={40} cor={CLARO} style={{ marginBottom: 40, letterSpacing: "0.08em", fontWeight: 700 }}>RECEITA DA PREFEITURA POR MORADOR · JAN. A OUT./2026</Pequeno>
          <Barras s={3.5} largura={950} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          <QR tam={420} />
          <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: 44, color: "#fff", textAlign: "center", lineHeight: 1.3 }}>Veja a sua cidade em<br /><span style={{ fontFamily: FONTE.numero, color: OURO }}>{URL}</span></div>
        </div>
      </div>
      <Pequeno tam={34} style={{ marginTop: "auto" }}>{FONTE_DADO}</Pequeno>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 6/7. redes: carrossel 1080 × 1350 e stories 1080 × 1920
// Lâminas: 1 dado forte · 2 ranking · 3 quem faz e como participar
function Lamina({ n, story }) {
  // margens seguras: 60 px nas laterais (feed); 250 px em cima e embaixo (stories)
  const pad = story ? "300px 80px" : "110px 80px";
  const rodape = story ? "toque no link e participe" : URL;
  return (
    <AbsoluteFill style={{ ...fundo, padding: pad, display: "flex", flexDirection: "column" }}>
      <Marca s={1.25} sub={n === 3} />
      {n === 1 && (
        <>
          <Titulo tam={84} style={{ marginTop: story ? 160 : 90 }}>Uma prefeitura do ABC arrecada <span style={{ color: OURO }}>quase 4 vezes mais</span> por morador que outra</Titulo>
          <div style={{ marginTop: 70, display: "flex", gap: 40 }}>
            {[RECEITA[0], RECEITA[6]].map(([nome, v]) => (
              <div key={nome} style={{ flex: 1, borderTop: `6px solid ${OURO}`, paddingTop: 24 }}>
                <div style={{ fontFamily: FONTE.numero, fontWeight: 600, fontSize: 64, color: "#fff" }}>{reais(v)}</div>
                <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: 32, color: CLARO, marginTop: 8 }}>{nome}</div>
              </div>
            ))}
          </div>
          <Pequeno tam={26} cor={CLARO} style={{ marginTop: "auto" }}>Receita da prefeitura por morador, jan. a out./2026 · {story ? "toque para ver as 7 cidades →" : "arraste para ver as 7 cidades →"}</Pequeno>
        </>
      )}
      {n === 2 && (
        <>
          <Titulo tam={70} style={{ marginTop: story ? 140 : 80 }}>Receita da prefeitura <span style={{ color: OURO }}>por morador</span></Titulo>
          <div style={{ marginTop: 70 }}><Barras s={story ? 1.75 : 1.6} largura={story ? 260 : 300} /></div>
          <Pequeno tam={26} cor={CLARO} style={{ marginTop: 50 }}>Média do ABC: R$ 6,0 mil por morador. Na receita entram impostos da cidade e repasses do estado e da União.</Pequeno>
          <Pequeno tam={22} style={{ marginTop: "auto" }}>{FONTE_DADO}</Pequeno>
        </>
      )}
      {n === 3 && (
        <>
          <Titulo tam={80} style={{ marginTop: story ? 160 : 100 }}>Os números do Grande ABC, <span style={{ color: OURO }}>conferidos na fonte.</span></Titulo>
          <div style={{ marginTop: 60, display: "flex", flexDirection: "column", gap: 30 }}>
            {["Pesquisas de opinião", "Contas públicas das prefeituras", "Índices das 7 cidades"].map((t) => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 22, fontFamily: FONTE.texto, fontWeight: 600, fontSize: 42, color: "#fff" }}>
                <div style={{ width: 20, height: 20, borderRadius: 10, background: OURO }} />{t}
              </div>
            ))}
          </div>
          <div style={{ marginTop: "auto" }}>
            <Botao texto="Participe das pesquisas" s={2.4} />
            <div style={{ marginTop: 28, fontFamily: FONTE.numero, fontWeight: 600, fontSize: 40, color: CLARO }}>{rodape}</div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
}
export const Feed = ({ n }) => <Lamina n={n} />;
export const Story = ({ n }) => <Lamina n={n} story />;

// id → [componente, largura, altura, props, escala extra do arquivo 2x?]
export const PECAS = [
  ["1-site-lateral-300x600", BannerLateral, 300, 600, {}, true],
  ["2-site-materia-728x90", BannerMateria, 728, 90, {}, true],
  ["2-site-celular-300x250", BannerQuadrado, 300, 250, {}, true],
  ["3-selo-colorido-600x200", Selo, 600, 200, { branco: false }, false],
  ["3-selo-branco-600x200", Selo, 600, 200, { branco: true }, false],
  ["4-jornal-faixa-capa-3224x945", FaixaCapa, 3224, 945, {}, false],
  ["5-jornal-meia-pagina-3224x2303", MeiaPagina, 3224, 2303, {}, false],
  ["6-feed-1-1080x1350", Feed, 1080, 1350, { n: 1 }, false],
  ["6-feed-2-1080x1350", Feed, 1080, 1350, { n: 2 }, false],
  ["6-feed-3-1080x1350", Feed, 1080, 1350, { n: 3 }, false],
  ["7-stories-1-1080x1920", Story, 1080, 1920, { n: 1 }, false],
  ["7-stories-2-1080x1920", Story, 1080, 1920, { n: 2 }, false],
  ["7-stories-3-1080x1920", Story, 1080, 1920, { n: 3 }, false],
];
