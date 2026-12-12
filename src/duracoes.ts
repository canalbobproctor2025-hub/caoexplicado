import { D } from "./tema";
import { Video } from "./tipos";

/** Duração padrão de cada cena (sem narração). A quantidade de cenas é a que narrar.py espera. */
export const duracoesPadrao = (v: Video): number[] => [D.gancho, ...v.fatos.map(() => D.fato), D.final];

/** Usa os tempos da narração quando existem; senão, o padrão */
export const duracoesCenas = (v: Video): number[] => {
  const p = duracoesPadrao(v);
  return v.duracoes && v.duracoes.length === p.length ? v.duracoes : p;
};

export const duracaoTotal = (v: Video) => duracoesCenas(v).reduce((a, b) => a + b, 0);
