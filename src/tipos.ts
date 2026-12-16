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

/** História animada — o mascote vive a cena (1 frase da narração por cena) */
export type CenaHistoria = {
  cenario: string; pose: string; humor: string; raca?: string; dois?: string; // dois = raça do 2º cão
  balao?: string; sinal?: string; itens?: string[]; fx?: string; tutor?: string; camera?: string;
  placa?: string; numero?: string;
};
export type HistoriaT = {
  modelo: "historia"; titulo: string; emoji: string; cenas: CenaHistoria[]; capaCena?: number;
  narracao?: string[]; audio?: string; duracoes?: number[]; palavras?: [number, string][]; // [quadro, palavra]
  musica?: string; legenda?: string;
};

export type Video = VoceSabia;
