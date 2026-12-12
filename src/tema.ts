import { loadFont as loadLilita } from "@remotion/google-fonts/LilitaOne";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";

export const fonteTitulo = loadLilita().fontFamily;
export const fonteTexto = loadNunito("normal", { weights: ["800", "900"] }).fontFamily;

// Paleta "Cão Explicado" (a mesma do mascote)
export const C = {
  roxo: "#7B2FFF",
  roxoEscuro: "#3A0CA3",
  amarelo: "#FFD166",
  ouro: "#FFA620",
  laranja: "#FF7A1A",
  rosa: "#FF4D8D",
  ciano: "#2EE6FF",
  azul: "#1F9BFF",
  verde: "#3DDC84",
  escuro: "#2B1055",
  branco: "#FFFFFF",
};

/** Fundos em rodízio, um por cena */
export const FUNDOS: [string, string][] = [
  [C.roxo, C.roxoEscuro],
  [C.rosa, "#B5179E"],
  [C.azul, "#3A0CA3"],
  [C.laranja, "#D62828"],
  [C.verde, "#0F7B6C"],
];

export const ARROBA = "@caoexplicado";
export const FPS = 30;
export const D = { gancho: 90, fato: 150, final: 120 };

export const sombraPop = (cor = C.escuro, px = 10) => `0 ${px}px 0 ${cor}, 0 ${px + 4}px 24px rgba(0,0,0,0.35)`;
