import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ARROBA, C, FUNDOS, fonteTitulo, sombraPop } from "./tema";
import { VoceSabia } from "./tipos";

/** Capa 1080x1920. O grid do perfil mostra só o miolo 3:4 (y 240–1680): tudo importante fica ali. */
export const Capa: React.FC<VoceSabia & { titulo?: string }> = (v) => (
  <AbsoluteFill style={{
    background: `radial-gradient(circle at 50% 45%, ${FUNDOS[0][0]} 0%, ${FUNDOS[0][1]} 85%)`,
    alignItems: "center", justifyContent: "center", gap: 30,
  }}>
    <div style={{
      fontFamily: fonteTitulo, fontSize: 80, color: C.escuro, background: C.amarelo, padding: "12px 46px",
      borderRadius: 999, border: `8px solid ${C.escuro}`, boxShadow: `0 10px 0 ${C.escuro}`, transform: "rotate(-4deg)",
    }}>VOCÊ SABIA?</div>
    <div style={{ position: "relative", height: 520, display: "flex", alignItems: "center" }}>
      <Img src={staticFile("mascote.svg")} style={{ width: 560 }} />
      <div style={{ position: "absolute", right: -90, bottom: 0, fontSize: 230,
        filter: "drop-shadow(0 14px 0 rgba(43,16,85,0.6))", transform: "rotate(12deg)" }}>{v.emoji}</div>
    </div>
    <div style={{
      fontFamily: fonteTitulo, fontSize: 132, lineHeight: 1.02, color: C.branco, textAlign: "center",
      padding: "0 70px", textShadow: sombraPop(C.escuro, 12), WebkitTextStroke: `5px ${C.escuro}`,
    }}>{(v.titulo ?? v.gancho).toUpperCase()}</div>
    <div style={{ fontFamily: fonteTitulo, fontSize: 54, color: C.amarelo, textShadow: sombraPop(C.escuro, 6) }}>
      {ARROBA}
    </div>
  </AbsoluteFill>
);
