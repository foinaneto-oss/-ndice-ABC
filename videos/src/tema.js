import { loadFont as carregarNewsreader } from "@remotion/google-fonts/Newsreader";
import { loadFont as carregarPlexSans } from "@remotion/google-fonts/IBMPlexSans";
import { loadFont as carregarPlexMono } from "@remotion/google-fonts/IBMPlexMono";

// Mesmas cores do site (src/App.jsx), pra os vídeos terem a cara do Índice ABC
export const COR = {
  fundo: "#0A2140",
  azul: "#0F2E52",
  azulSuave: "#3B5975",
  azulClaro: "#8FB8DE",
  dourado: "#C79A45",
  douradoClaro: "#E7D4A4",
  papel: "#F7F5EF",
  vermelho: "#B8453D",
  texto: "#FFFFFF",
  textoSuave: "#B7C6D8",
};

export const FONTE = {
  titulo: carregarNewsreader("normal", { weights: ["500", "600"], subsets: ["latin", "latin-ext"] }).fontFamily,
  texto: carregarPlexSans("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin", "latin-ext"] }).fontFamily,
  numero: carregarPlexMono("normal", { weights: ["500", "600"], subsets: ["latin", "latin-ext"] }).fontFamily,
};

export const LARGURA = 1080;
export const ALTURA = 1920;
export const FPS = 30;

export * from "./formatos.js";
