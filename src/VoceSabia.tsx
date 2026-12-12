import React from "react";
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { duracoesCenas } from "./duracoes";
import { ARROBA, C, FUNDOS, fonteTexto, fonteTitulo, sombraPop } from "./tema";
import { Fato, VoceSabia } from "./tipos";

const useEntrada = (atraso = 0, damping = 12) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - atraso, fps, config: { damping, stiffness: 140 } });
};

/** Fundo em degradê com raios girando e confetes flutuando */
export const Fundo: React.FC<{ cores: [string, string] }> = ({ cores }) => {
  const f = useCurrentFrame();
  const raios = Array.from({ length: 12 }, (_, i) => i * 30);
  const confetes = [
    { x: 120, y: 380, r: 26, c: C.amarelo }, { x: 940, y: 520, r: 20, c: C.ciano },
    { x: 180, y: 1500, r: 22, c: C.verde }, { x: 900, y: 1600, r: 28, c: C.rosa },
    { x: 860, y: 260, r: 16, c: C.branco }, { x: 90, y: 1050, r: 14, c: C.laranja },
  ];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${cores[0]} 0%, ${cores[1]} 85%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.1 }}>
        <g transform={`translate(540 860) rotate(${f * 0.4})`}>
          {raios.map((a) => <path key={a} d="M0 0 L-110 -1400 L110 -1400 Z" fill="#fff" transform={`rotate(${a})`} />)}
        </g>
      </svg>
      {confetes.map((p, i) => (
        <div key={i} style={{
          position: "absolute", left: p.x, top: p.y + Math.sin((f + i * 20) / 18) * 18,
          width: p.r * 2, height: p.r * 2, borderRadius: i % 2 ? 8 : "50%", background: p.c,
          transform: `rotate(${f * (i % 2 ? 2 : -2)}deg)`, border: `5px solid ${C.escuro}`,
        }} />
      ))}
    </AbsoluteFill>
  );
};

const Mascote: React.FC<{ tamanho: number; atraso?: number }> = ({ tamanho, atraso = 0 }) => {
  const f = useCurrentFrame();
  const e = useEntrada(atraso, 9);
  return (
    <Img src={staticFile("mascote.svg")} style={{
      width: tamanho, transform: `scale(${e}) rotate(${Math.sin(f / 9) * 5}deg) translateY(${Math.sin(f / 7) * 8}px)`,
    }} />
  );
};

const Selo: React.FC<{ texto: string; cor: string; atraso?: number }> = ({ texto, cor, atraso = 0 }) => {
  const e = useEntrada(atraso, 10);
  return (
    <div style={{
      fontFamily: fonteTitulo, fontSize: 70, color: C.escuro, background: cor, padding: "14px 44px",
      borderRadius: 999, border: `8px solid ${C.escuro}`, boxShadow: `0 10px 0 ${C.escuro}`,
      transform: `scale(${e}) rotate(-4deg)`, letterSpacing: 2,
    }}>{texto}</div>
  );
};

const Titulo: React.FC<{ texto: string; tamanho?: number; atraso?: number; cor?: string }> = ({
  texto, tamanho = 120, atraso = 0, cor = C.branco,
}) => {
  const palavras = texto.split(" ");
  return (
    <div style={{ textAlign: "center", lineHeight: 1.05, padding: "0 60px" }}>
      {palavras.map((p, i) => {
        const e = useEntrada(atraso + i * 3, 11);
        return (
          <span key={i} style={{
            display: "inline-block", margin: "0 14px", fontFamily: fonteTitulo, fontSize: tamanho, color: cor,
            textShadow: sombraPop(C.escuro, 10), WebkitTextStroke: `4px ${C.escuro}`,
            transform: `translateY(${(1 - e) * 80}px) scale(${0.6 + e * 0.4})`, opacity: e,
          }}>{p}</span>
        );
      })}
    </div>
  );
};

const CenaGancho: React.FC<{ v: VoceSabia }> = ({ v }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 50 }}>
    <Fundo cores={FUNDOS[0]} />
    <Selo texto="VOCÊ SABIA?" cor={C.amarelo} />
    <Mascote tamanho={620} atraso={6} />
    <Titulo texto={v.gancho} tamanho={110} atraso={14} />
  </AbsoluteFill>
);

const CenaFato: React.FC<{ fato: Fato; n: number; total: number }> = ({ fato, n, total }) => {
  const f = useCurrentFrame();
  const eCard = useEntrada(8, 13);
  const eEmoji = useEntrada(0, 7);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Fundo cores={FUNDOS[(n % (FUNDOS.length - 1)) + 1]} />
      <div style={{ position: "absolute", top: 250 }}>
        <Selo texto={`FATO ${n}/${total}`} cor={C.ciano} />
      </div>
      <div style={{
        fontSize: 300, transform: `scale(${eEmoji}) rotate(${Math.sin(f / 10) * 8}deg)`, marginTop: -120,
        filter: "drop-shadow(0 16px 0 rgba(43,16,85,0.6))",
      }}>{fato.emoji}</div>
      <Titulo texto={fato.titulo} tamanho={104} atraso={6} cor={C.amarelo} />
      <div style={{
        marginTop: 50, width: 900, background: C.branco, borderRadius: 48, border: `8px solid ${C.escuro}`,
        boxShadow: `0 14px 0 ${C.escuro}`, padding: "40px 50px", fontFamily: fonteTexto, fontWeight: 900,
        fontSize: 58, lineHeight: 1.2, color: C.escuro, textAlign: "center",
        transform: `translateY(${(1 - eCard) * 400}px) rotate(${(1 - eCard) * 8}deg)`,
      }}>{fato.texto}</div>
    </AbsoluteFill>
  );
};

const CenaFinal: React.FC<{ v: VoceSabia }> = ({ v }) => {
  const f = useCurrentFrame();
  const pulso = 1 + Math.sin(f / 5) * 0.04;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 46 }}>
      <Fundo cores={FUNDOS[0]} />
      <Titulo texto={v.pergunta} tamanho={86} />
      <Mascote tamanho={520} atraso={4} />
      <div style={{ transform: `scale(${pulso})` }}>
        <Selo texto={`SEGUE ${ARROBA}`} cor={C.amarelo} atraso={10} />
      </div>
      <Titulo texto="Todo dia um vídeo novo sobre cães!" tamanho={64} atraso={18} />
    </AbsoluteFill>
  );
};

const Progresso: React.FC<{ total: number }> = ({ total }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 60, left: 60, right: 60, height: 22, borderRadius: 99,
      background: "rgba(43,16,85,0.45)", overflow: "hidden" }}>
      <div style={{ width: `${(f / total) * 100}%`, height: "100%", background: C.amarelo, borderRadius: 99 }} />
    </div>
  );
};

export const VoceSabiaVideo: React.FC<VoceSabia> = (v) => {
  const dur = duracoesCenas(v);
  const total = dur.reduce((a, b) => a + b, 0);
  const cenas = [
    <CenaGancho v={v} />,
    ...v.fatos.map((fato, i) => <CenaFato fato={fato} n={i + 1} total={v.fatos.length} />),
    <CenaFinal v={v} />,
  ];
  let inicio = 0;
  return (
    <AbsoluteFill style={{ background: C.roxoEscuro }}>
      {cenas.map((cena, i) => {
        const from = inicio;
        inicio += dur[i];
        return <Sequence key={i} from={from} durationInFrames={dur[i]}>{cena}</Sequence>;
      })}
      <Progresso total={total} />
      {v.audio ? <Audio src={staticFile(v.audio)} /> : null}
      <Audio src={staticFile(v.musica ?? "musica/trilha-01.mp3")} volume={(f) =>
        interpolate(f, [0, 15, total - 30, total], [0, 0.13, 0.13, 0], { extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
