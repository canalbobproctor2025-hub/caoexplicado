import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Cao, Humor, Pose, RACAS } from "./Cao";
import { Cenario } from "./Cenario";
import { ARROBA, C, fonteTitulo, sombraPop } from "./tema";
import { CenaHistoria, HistoriaT } from "./tipos";

const L = C.escuro;
const preso = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const usePop = (atraso = 0, damping = 11) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - atraso, fps, config: { damping, stiffness: 150 } });
};

const SOBEM: Record<string, string[]> = { coracoes: ["❤️", "💛", "💜"], notas: ["🎵", "🎶"], estrelas: ["⭐", "✨"] };
const Efeito: React.FC<{ nome: string }> = ({ nome }) => {
  const f = useCurrentFrame();
  const serie = (n: number, fn: (i: number) => React.ReactNode) => <>{Array.from({ length: n }, (_, i) => fn(i))}</>;
  const simb = SOBEM[nome];
  if (simb) return serie(6, (i) => {
    const q = ((f + i * 17) % 70) / 70;
    return <text key={i} x={330 + ((i * 197) % 460) + Math.sin(f / 9 + i) * 22} y={900 - q * 480} fontSize={74 + (i % 3) * 22} opacity={Math.sin(q * Math.PI)} textAnchor="middle">{simb[i % simb.length]}</text>;
  });
  if (nome === "latido") return serie(3, (i) => {
    const q = ((f + i * 10) % 30) / 30;
    return <path key={i} d={`M${830 + q * 100} ${820 - q * 50} q${40 + q * 40} 70 0 ${140 + q * 110}`} fill="none" stroke={C.amarelo} strokeWidth={20} strokeLinecap="round" opacity={1 - q} />;
  });
  if (nome === "zzz") return serie(3, (i) => {
    const q = ((f + i * 25) % 75) / 75;
    return <text key={i} x={760 + q * 130} y={930 - q * 330} fontSize={80 + q * 70} fontFamily={fonteTitulo} fill="#fff" stroke={L} strokeWidth={14} paintOrder="stroke" opacity={Math.sin(q * Math.PI)}>Z</text>;
  });
  if (nome === "poeira") return serie(12, (i) => {
    const q = ((f * 2 + i * 9) % 50) / 50;
    return <circle key={i} cx={720 - q * (260 + (i % 4) * 120)} cy={1320 - Math.sin(q * Math.PI) * (120 + (i % 5) * 50)} r={14 + (i % 3) * 8} fill="#9A5B33" stroke={L} strokeWidth={5} opacity={1 - q} />;
  });
  if (nome === "gotas") return serie(14, (i) => {
    const q = ((f * 2 + i * 7) % 40) / 40, a = (i / 14) * Math.PI * 2;
    return <circle key={i} cx={540 + Math.cos(a) * (220 + q * 330)} cy={850 + Math.sin(a) * (180 + q * 300)} r={16} fill={C.ciano} stroke={L} strokeWidth={5} opacity={1 - q} />;
  });
  if (nome === "cheiro") return serie(3, (i) => (
    <path key={i} d={`M${880 + i * 62} ${1290 - ((f * 2 + i * 20) % 60)} q36 -46 0 -92 q-36 -46 0 -92`} fill="none" stroke={C.verde} strokeWidth={16} strokeLinecap="round" opacity={0.9} />));
  throw new Error(`efeito desconhecido: ${nome}`);
};

/** "pernas" / "andando": tutor em pé ao lado do cão. "mao": mão que faz carinho na cabeça. */
const Tutor: React.FC<{ tipo: string; dx?: number; dy?: number }> = ({ tipo, dx = 0, dy = 0 }) => {
  const f = useCurrentFrame();
  const t = { stroke: L, strokeWidth: 15, strokeLinejoin: "round" as const };
  if (tipo === "mao") {
    const y = Math.sin(f / 7) * 24;
    return (<g transform={`translate(${620 + dx + y} ${410 + dy + Math.abs(y) * 0.4}) rotate(-14)`} {...t}>
      <path d="M530 -410 L120 -90 L190 20 L670 -300 Z" fill={C.ciano} />
      <path d="M150 -70 C60 -60 -40 -10 -80 40 C-100 70 -60 95 -30 70 C-60 110 -10 130 20 95 C10 130 60 135 80 95 C110 120 140 90 130 60 L195 5 Z" fill="#E9A574" />
    </g>);
  }
  const passo = tipo === "andando" ? Math.sin(f / 4.5) * 10 : 0;
  const perna = (x: number, a: number, cor: string) => (
    <g transform={`translate(${x} 200) rotate(${a})`} {...t}>
      <path d="M-75 -400 H75 L62 1010 H-62 Z" fill={cor} />
      <path d="M-66 1000 H62 V1060 H120 Q165 1070 162 1120 H-66 Z" fill="#fff" /><path d="M-66 1096 H162" strokeWidth={10} />
    </g>);
  return <g>{perna(120, -passo, "#2F55B8")}{perna(265, passo, "#3D6AE0")}</g>;
};

const Sinal: React.FC<{ tipo: string }> = ({ tipo }) => {
  const e = usePop(16, 8);
  return (<div style={{ position: "absolute", right: -22, bottom: -34, width: 112, height: 112, borderRadius: 99, transform: `scale(${e})`,
    background: tipo === "ok" ? "#22B25C" : "#F0384F", border: `10px solid ${L}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <svg width={64} height={64} viewBox="0 0 64 64">
      <path d={tipo === "ok" ? "M8 34 L26 52 L56 14" : "M12 12 L52 52 M52 12 L12 52"} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>);
};

const Balao: React.FC<{ texto: string; sinal?: string; baixo?: boolean }> = ({ texto, sinal, baixo }) => {
  const e = usePop(7, 9);
  const f = useCurrentFrame();
  const n = [...new (Intl as any).Segmenter("pt", { granularity: "grapheme" }).segment(texto)].length;
  return (<div style={{ position: "absolute", top: (baixo ? 400 : 250) + Math.sin(f / 12) * 8, right: 60, transform: `scale(${e})`, transformOrigin: "30% 110%" }}>
    <div style={{ width: Math.max(270, 120 + n * 150), height: 220, borderRadius: 110, background: "#fff", border: `12px solid ${L}`, display: "flex",
      alignItems: "center", justifyContent: "center", fontSize: 126, whiteSpace: "nowrap", boxShadow: `0 12px 0 ${L}` }}>{texto}</div>
    <div style={{ position: "absolute", left: 40, top: 232, width: 46, height: 46, borderRadius: 99, background: "#fff", border: `10px solid ${L}` }} />
    {sinal ? <Sinal tipo={sinal} /> : null}
  </div>);
};

const Item: React.FC<{ emoji: string; i: number; n: number }> = ({ emoji, i, n }) => {
  const e = usePop(5 + i * 5, 9);
  const f = useCurrentFrame();
  const x = (n === 1 ? [900] : [150, 920, 920])[i % 3];
  return (<div style={{ position: "absolute", left: x - 110, top: i === 2 ? 880 : 1170, width: 220, textAlign: "center", fontSize: 160, lineHeight: 1.1,
    transform: `scale(${e}) rotate(${Math.sin(f / 9 + i) * 7}deg)`, filter: "drop-shadow(0 10px 0 rgba(43,16,85,.5))" }}>{emoji}</div>);
};

const Placa: React.FC<{ texto: string; numero?: string }> = ({ texto, numero }) => {
  const e = usePop(0, 12);
  return (<div style={{ position: "absolute", top: 170, left: 50, right: 50, display: "flex", justifyContent: "center", transform: `scale(${0.7 + e * 0.3}) rotate(-2deg)` }}>
    <div style={{ display: "flex", alignItems: "center", gap: 26, background: C.amarelo, border: `10px solid ${L}`, borderRadius: 44, boxShadow: `0 12px 0 ${L}`,
      padding: "16px 40px", fontFamily: fonteTitulo, color: L, fontSize: texto.length > 22 ? 68 : 84, lineHeight: 1.05, textAlign: "center" }}>
      {numero ? <span style={{ background: C.rosa, color: "#fff", borderRadius: 30, padding: "6px 28px", border: `8px solid ${L}`, fontSize: 96 }}>{numero}</span> : null}
      <span>{texto}</span>
    </div>
  </div>);
};

const Cena: React.FC<{ c: CenaHistoria; n: number; dur: number }> = ({ c, n, dur }) => {
  const f = useCurrentFrame();
  const entra = usePop(0, 14);
  const perto = c.camera === "perto";
  const z0 = perto ? 1.36 : 1;
  const z = interpolate(f, [0, dur], n % 2 ? [z0 + 0.09, z0] : [z0, z0 + 0.09]);
  const lateral = !["sentado", "deitado", "dormindo", "barriga"].includes(c.pose);
  const comPernas = Boolean(c.tutor && c.tutor !== "mao");
  const alvoX = (comPernas ? 700 : 540) - (c.pose === "convite" || c.pose === "cavando" ? 90 : c.pose === "barriga" || lateral ? 45 : 0);
  // onde fica o alto da cabeça (ou a barriga) para a mão do carinho encostar: [x, altura] em unidades do cão
  const [mx, mh] = c.pose === "deitado" ? [195, 655] : c.pose === "barriga" ? [0, 300] : lateral ? [255, 870] : [0, 925];
  const tam = 0.84 * ((RACAS[c.raca ?? "mascote"] ?? RACAS.mascote).escala ?? 1);
  const chega = (c.pose === "andando" || c.pose === "correndo") && !c.tutor ? interpolate(entra, [0, 1], [-420, 0]) : 0;
  const esc = (c.dois ? 0.78 : comPernas && c.pose !== "sentado" ? 0.7 : 0.84) * (0.94 + entra * 0.06);
  const foco = perto ? `${lateral || c.pose === "deitado" || c.pose === "dormindo" ? 740 : alvoX}px ${c.pose === "sentado" ? 830 : 1000}px` : "540px 1000px";
  return (<AbsoluteFill style={{ background: L, overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: foco }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <Cenario nome={c.cenario} />
        {comPernas ? <Tutor tipo={c.tutor!} /> : null}
        <g transform={`translate(${alvoX + chega} ${c.cenario === "palco" ? 1375 : 1345}) scale(${esc})`}>
          {c.dois ? <g transform="translate(-320 -50) scale(0.82)"><Cao raca={c.dois} pose="sentado" humor={c.humor === "bravo" ? "medo" : c.humor === "medo" ? "bravo" : "normal"} /></g> : null}
          <g transform={c.dois ? "translate(250 0) scale(0.84)" : ""}><Cao raca={c.raca} pose={c.pose as Pose} humor={c.humor as Humor} /></g>
        </g>
        {c.tutor === "mao" ? <Tutor tipo="mao" dx={alvoX - 540 + mx * tam} dy={(925 * 0.84 - mh * tam)} /> : null}
        {c.fx ? <Efeito nome={c.fx} /> : null}
      </svg>
      {(c.itens ?? []).map((e, i, a) => <Item key={i} emoji={e} i={i} n={a.length} />)}
    </AbsoluteFill>
    {c.balao ? <Balao texto={c.balao} sinal={c.sinal} baixo={Boolean(c.placa)} /> : null}
    {c.placa ? <Placa texto={c.placa} numero={c.numero} /> : null}
  </AbsoluteFill>);
};

/** Legenda grande, até 3 palavras por vez, com a palavra falada em amarelo */
const Legenda: React.FC<{ palavras: [number, string][] }> = ({ palavras }) => {
  const f = useCurrentFrame();
  const grupos = React.useMemo(() => {
    const g: { i: number; ws: string[] }[] = [];
    let at: string[] = [], ini = 0;
    palavras.forEach(([, w], i) => {
      if (at.length && (at.length >= 3 || at.join(" ").length + w.length > 14 || /[.!?,:;]$/.test(at[at.length - 1]))) {
        g.push({ i: ini, ws: at }); at = []; ini = i;
      }
      at.push(w);
    });
    if (at.length) g.push({ i: ini, ws: at });
    return g;
  }, [palavras]);
  let ativa = -1;
  palavras.forEach(([q], i) => { if (f >= q) ativa = i; });
  if (ativa < 0) return null;
  const g = [...grupos].reverse().find((x) => x.i <= ativa)!;
  const pop = interpolate(f - palavras[g.i][0], [0, 4], [0.86, 1], preso);
  return (<div style={{ position: "absolute", top: 1425, left: 40, right: 40, textAlign: "center", transform: `scale(${pop})`, lineHeight: 1.05 }}>
    {g.ws.map((w, k) => <span key={k} style={{ display: "inline-block", margin: "0 12px", fontFamily: fonteTitulo, fontSize: 112,
      color: g.i + k === ativa ? C.amarelo : C.branco, WebkitTextStroke: `20px ${L}`, paintOrder: "stroke fill", textShadow: sombraPop(L, 8) }}>{w.replace(/[.,:;]+$/, "")}</span>)}
  </div>);
};

const Seguir: React.FC = () => {
  const f = useCurrentFrame();
  const e = usePop(4, 9);
  return (<div style={{ position: "absolute", top: 190, left: 0, right: 0, textAlign: "center", transform: `scale(${e * (1 + Math.sin(f / 5) * 0.03)})` }}>
    <span style={{ display: "inline-block", fontFamily: fonteTitulo, fontSize: 78, color: L, background: C.amarelo, border: `10px solid ${L}`, borderRadius: 99,
      boxShadow: `0 12px 0 ${L}`, padding: "16px 48px" }}>SEGUE {ARROBA}</span>
  </div>);
};

export const HistoriaVideo: React.FC<HistoriaT> = (v) => {
  const f = useCurrentFrame();
  const dur = v.duracoes ?? v.cenas.map(() => 100);
  const total = dur.reduce((a, b) => a + b, 0);
  let ini = 0;
  return (<AbsoluteFill style={{ background: L }}>
    {v.cenas.map((c, i) => {
      const from = ini;
      ini += dur[i];
      return (<Sequence key={i} from={from} durationInFrames={dur[i]}>
        <Cena c={i === 0 ? { ...c, placa: c.placa ?? v.titulo } : c} n={i} dur={dur[i]} />
        {i === v.cenas.length - 1 ? <Seguir /> : null}
      </Sequence>);
    })}
    <Legenda palavras={v.palavras ?? []} />
    <div style={{ position: "absolute", top: 60, left: 60, right: 60, height: 18, borderRadius: 99, background: "rgba(43,16,85,.45)", overflow: "hidden" }}>
      <div style={{ width: `${(f / total) * 100}%`, height: "100%", background: C.amarelo }} />
    </div>
    {v.audio ? <Audio src={staticFile(v.audio)} /> : null}
    <Audio src={staticFile(v.musica ?? "musica/trilha-01.mp3")} volume={(q) => interpolate(q, [0, 15, total - 30, total], [0, 0.1, 0.1, 0], preso)} />
  </AbsoluteFill>);
};

/** Capa: cenário e pose de uma cena + título. O miolo 3:4 (y 240–1680) é o que aparece no perfil. */
export const CapaHistoria: React.FC<HistoriaT> = (v) => {
  const c = v.cenas[v.capaCena ?? 0];
  return (<AbsoluteFill>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <Cenario nome={c.cenario} /><rect width={1080} height={1920} fill={C.roxoEscuro} opacity={0.18} />
      <g transform="translate(540 1590) scale(0.98)"><Cao raca={c.raca} pose={c.pose as Pose} humor={c.humor as Humor} /></g>
    </svg>
    <div style={{ position: "absolute", top: 275, left: 45, right: 45, textAlign: "center", fontFamily: fonteTitulo, fontSize: v.titulo.length > 30 ? 106 : 124, lineHeight: 1.04,
      color: C.amarelo, WebkitTextStroke: `24px ${L}`, paintOrder: "stroke fill", textShadow: sombraPop(L, 10) }}>{v.titulo.toUpperCase()}</div>
    <div style={{ position: "absolute", top: 1330, left: 30, fontSize: 200, transform: "rotate(-10deg)", filter: "drop-shadow(0 12px 0 rgba(43,16,85,.6))" }}>{v.emoji}</div>
    <div style={{ position: "absolute", top: 1612, left: 0, right: 0, textAlign: "center", fontFamily: fonteTitulo, fontSize: 52, color: "#fff", WebkitTextStroke: `12px ${L}`, paintOrder: "stroke fill" }}>{ARROBA}</div>
  </AbsoluteFill>);
};
