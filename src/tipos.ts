export type Fato = { emoji: string; titulo: string; texto: string };

/** Você Sabia? — cenas: gancho, 1 por fato, final */
export type VoceSabia = {
  modelo: "vocesabia";
  gancho: string; // frase grande da 1ª cena
  emoji: string;
  fatos: Fato[];
  pergunta: string; // chamada pra comentar, no final
  narracao?: string[]; // 1 frase por cena
  audio?: string; // preenchido por scripts/narrar.py
  duracoes?: number[]; // preenchido por scripts/narrar.py
  musica?: string;
  legenda?: string; // legenda do post
};

export type Video = VoceSabia;
