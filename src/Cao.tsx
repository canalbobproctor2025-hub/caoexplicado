import React from "react";
import { useCurrentFrame } from "remotion";
import { C } from "./tema";

/** O mascote de corpo inteiro. Origem (0,0) = chão, no meio do corpo. Altura sentado ≈ 930. */
export type Pose = "sentado" | "empe" | "andando" | "correndo" | "girando" | "deitado" | "dormindo" | "barriga" | "cavando" | "convite";
export type Humor = "normal" | "feliz" | "triste" | "medo" | "bravo" | "sono" | "dormindo" | "amor" | "curioso" | "surpreso";

type Visual = {
  pelo: [string, string]; orelha: [string, string]; focinho: string; mancha?: string; peito?: string;
  empe?: boolean; juba?: string; mascara?: string; pintas?: string; escala?: number; largo?: number;
};
const L = C.escuro;
export const RACAS: Record<string, Visual> = {
  mascote: { pelo: ["#FFD166", "#FFA620"], orelha: ["#FF7A1A", "#E8590C"], focinho: "#FFF3D6", mancha: "#FF8A1F" },
  caramelo: { pelo: ["#F0B26A", "#D98A3A"], orelha: ["#C4702A", "#A85A1E"], focinho: "#FBE6C8" },
  branco: { pelo: ["#FFFFFF", "#E6E6F0"], orelha: ["#F2F2FA", "#D5D5E5"], focinho: "#FFFFFF" },
  preto: { pelo: ["#55506B", "#332E47"], orelha: ["#3A344F", "#262038"], focinho: "#8A84A0" },
  pinscher: { pelo: ["#4B4560", "#2E2940"], orelha: ["#332D47", "#241F35"], focinho: "#D98A4A", peito: "#D98A4A", empe: true, escala: 0.68 },
  pastor: { pelo: ["#E0A45A", "#B8742E"], orelha: ["#5A4636", "#3A2C22"], focinho: "#5A4636", mascara: "#8A6A4A", empe: true },
  husky: { pelo: ["#9AA4BC", "#6C7690"], orelha: ["#6C7690", "#4C5570"], focinho: "#FFFFFF", mascara: "#FFFFFF", empe: true },
  golden: { pelo: ["#FFDD93", "#EDB04E"], orelha: ["#E8A23C", "#CF8526"], focinho: "#FFF1D0" },
  mastim: { pelo: ["#8A5A3C", "#5E3A26"], orelha: ["#4A2D1E", "#341E14"], focinho: "#C98F5E", juba: "#6E4530", largo: 1.12 },
  canecorso: { pelo: ["#7C7C92", "#55556B"], orelha: ["#55556B", "#3E3E52"], focinho: "#9C9CB0", largo: 1.1 },
  dogue: { pelo: ["#8C93A8", "#646B82"], orelha: ["#646B82", "#4A5066"], focinho: "#B9BFD0", escala: 1.1 },
  saobernardo: { pelo: ["#D9803C", "#A8551E"], orelha: ["#8A431A", "#6B3212"], focinho: "#FFFFFF", mascara: "#FFFFFF", peito: "#FFFFFF", largo: 1.15 },
  terranova: { pelo: ["#4F4A63", "#2C2740"], orelha: ["#3A344F", "#221D33"], focinho: "#6F6988", juba: "#3A344F", largo: 1.12 },
  wolfhound: { pelo: ["#B4AC9C", "#8A8272"], orelha: ["#7A7262", "#5E5748"], focinho: "#D8D0C0", escala: 1.15 },
  chihuahua: { pelo: ["#F3CB94", "#DDA25C"], orelha: ["#E0A867", "#C4853F"], focinho: "#FFF0D8", empe: true, escala: 0.6 },
  spitz: { pelo: ["#FFB765", "#EF8B30"], orelha: ["#E57F28", "#C4641A"], focinho: "#FFE6C4", juba: "#FFC582", empe: true, escala: 0.68 },
  yorkshire: { pelo: ["#E2A864", "#B97C3A"], orelha: ["#6C7690", "#4C5570"], focinho: "#F6D2A0", empe: true, escala: 0.62 },
  maltes: { pelo: ["#FFFFFF", "#ECECF4"], orelha: ["#F0F0F8", "#D8D8E8"], focinho: "#FFFFFF", juba: "#F5F5FC", escala: 0.64 },
  shihtzu: { pelo: ["#FFFFFF", "#EDE4DA"], orelha: ["#B98252", "#96643A"], focinho: "#FFFFFF", mancha: "#C99767", escala: 0.75 },
  lobo: { pelo: ["#A7A9B8", "#74778C"], orelha: ["#74778C", "#555870"], focinho: "#E4E5EE", mascara: "#D4D6E2", empe: true },
  border: { pelo: ["#4B4560", "#2E2940"], orelha: ["#332D47", "#241F35"], focinho: "#FFFFFF", mascara: "#FFFFFF", peito: "#FFFFFF" },
  dalmata: { pelo: ["#FFFFFF", "#ECECF4"], orelha: ["#4B4560", "#2E2940"], focinho: "#FFFFFF", pintas: "#332D47" },
  rottweiler: { pelo: ["#443E58", "#282339"], orelha: ["#332D47", "#1F1A2E"], focinho: "#C97B3C", peito: "#C97B3C", largo: 1.1 },
  doberman: { pelo: ["#4B4560", "#2E2940"], orelha: ["#332D47", "#241F35"], focinho: "#D98A4A", peito: "#D98A4A", empe: true },
  poodle: { pelo: ["#FFF6EC", "#EBD9C6"], orelha: ["#F3E3D2", "#DCC4AC"], focinho: "#FFFDF8", juba: "#FAEBDB" },
  filhote: { pelo: ["#FFD166", "#FFA620"], orelha: ["#FF7A1A", "#E8590C"], focinho: "#FFF3D6", mancha: "#FF8A1F", escala: 0.62 },
  pastorfilhote: { pelo: ["#C79256", "#9A6430"], orelha: ["#5A4636", "#3A2C22"], focinho: "#5A4636", mascara: "#7A5A3E", escala: 0.62 },
  yorkfilhote: { pelo: ["#4B4560", "#2E2940"], orelha: ["#332D47", "#241F35"], focinho: "#C98A50", escala: 0.5 },
  sbfilhote: { pelo: ["#E0924E", "#B8662C"], orelha: ["#8A431A", "#6B3212"], focinho: "#FFFFFF", mascara: "#FFFFFF", peito: "#FFFFFF", escala: 0.5 },
  akita: { pelo: ["#F2A55C", "#D97E2C"], orelha: ["#D97E2C", "#B8641C"], focinho: "#FFFFFF", mascara: "#FFFFFF", empe: true },
};
const ESCURAS = ["preto", "pinscher", "rottweiler", "border", "terranova", "doberman", "yorkfilhote"];

const Olho: React.FC<{ x: number; humor: Humor; f: number; lado: number; palpebra: string }> = ({ x, humor, f, lado, palpebra }) => {
  const piscando = f % 84 > 79;
  if (humor === "dormindo" || (piscando && humor !== "amor"))
    return <path d={`M${x - 46} 505 Q${x} 545 ${x + 46} 505`} fill="none" stroke={L} strokeWidth={14} strokeLinecap="round" />;
  if (humor === "amor") {
    const s = 1 + Math.sin(f / 5) * 0.08;
    return <path transform={`translate(${x} 505) scale(${s})`} d="M0 50 C-90 -10 -50 -70 0 -28 C50 -70 90 -10 0 50 Z" fill={C.rosa} stroke={L} strokeWidth={10} />;
  }
  const r = humor === "medo" ? 19 : humor === "surpreso" ? 24 : humor === "triste" ? 36 : 31;
  const ry = humor === "surpreso" || humor === "medo" ? 70 : 60;
  const dx = humor === "curioso" ? 14 : Math.sin(f / 37) * 8;
  const dy = humor === "triste" ? -10 : 12;
  const gota = (f * 2) % 60;
  return (
    <g>
      <ellipse cx={x} cy={500} rx={53} ry={ry} fill="#fff" stroke={L} strokeWidth={12} />
      <circle cx={x + dx} cy={500 + dy} r={r} fill={L} />
      <circle cx={x + dx + 11} cy={500 + dy - 13} r={r * 0.36} fill="#fff" />
      {humor === "sono" ? <path d={`M${x - 58} 505 A58 66 0 0 1 ${x + 58} 505 Z`} fill={palpebra} stroke={L} strokeWidth={12} /> : null}
      {humor === "triste" ? <ellipse cx={x + lado * 18} cy={566 + gota} rx={11} ry={16} fill={C.ciano} stroke={L} strokeWidth={5} opacity={1 - gota / 70} /> : null}
    </g>
  );
};

export const Cabeca: React.FC<{ raca?: string; humor?: Humor }> = ({ raca = "mascote", humor = "normal" }) => {
  const f = useCurrentFrame();
  const v = RACAS[raca] ?? RACAS.mascote;
  const id = `r-${raca}`;
  const bal = Math.sin(f / 8) * 3 + (humor === "triste" || humor === "medo" ? 10 : 0);
  const sobrancelhas: Record<string, string[]> = {
    triste: ["M395 425 Q450 385 505 390", "M590 390 Q645 385 700 425"],
    medo: ["M395 410 Q450 365 505 375", "M590 375 Q645 365 700 410"],
    bravo: ["M395 385 Q450 400 510 435", "M585 435 Q645 400 700 385"],
    surpreso: ["M400 385 Q450 350 500 380", "M595 375 Q645 345 700 380"],
  };
  const s = sobrancelhas[humor] ?? ["M400 415 Q450 385 500 410", "M595 405 Q645 372 700 400"];
  const lingua = ["feliz", "amor", "normal", "curioso"].includes(humor);
  return (
    <g transform="translate(-540 -580)">
      {v.juba ? Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <circle key={i} cx={540 + Math.cos(a) * 275} cy={600 + Math.sin(a) * 285} r={88} fill={v.juba} stroke={L} strokeWidth={14} />;
      }) : null}
      <g stroke={L} strokeWidth={16} strokeLinejoin="round" fill={`url(#${id}-o)`}>
        {v.empe ? (<>
          <path transform={`rotate(${-bal} 380 400)`} d="M320 450 L300 190 Q306 168 330 182 L480 330 Z" />
          <path transform={`rotate(${bal} 700 400)`} d="M760 450 L780 190 Q774 168 750 182 L600 330 Z" />
        </>) : (<>
          <path transform={`rotate(${bal} 360 400)`} d="M330 380 C230 380 190 520 230 660 C250 730 330 730 350 650 C365 580 380 470 400 420 Z" />
          <path transform={`rotate(${-bal} 720 400)`} d="M750 380 C850 380 890 520 850 660 C830 730 750 730 730 650 C715 580 700 470 680 420 Z" />
        </>)}
      </g>
      <path d="M540 300 C700 300 790 400 790 560 C790 740 680 860 540 860 C400 860 290 740 290 560 C290 400 380 300 540 300 Z" fill={`url(#${id}-p)`} stroke={L} strokeWidth={16} />
      {v.mascara ? <path d="M540 400 C590 340 700 400 742 520 C750 700 660 840 545 842 C430 840 330 700 340 520 C380 400 490 340 540 400 Z" fill={v.mascara} opacity={0.92} /> : null}
      {v.mancha ? <path d="M600 410 C680 400 730 460 720 530 C700 560 640 560 610 520 C585 485 580 430 600 410 Z" fill={v.mancha} opacity={0.85} /> : null}
      {v.pintas ? [[400, 380, 22], [640, 355, 26], [350, 560, 20], [735, 600, 22], [540, 345, 16], [450, 800, 18]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={v.pintas} />) : null}
      <ellipse cx={385} cy={640} rx={40} ry={26} fill={C.rosa} opacity={0.5} />
      <ellipse cx={695} cy={640} rx={40} ry={26} fill={C.rosa} opacity={0.5} />
      <Olho x={455} humor={humor} f={f} lado={-1} palpebra={v.pelo[1]} />
      <Olho x={640} humor={humor} f={f} lado={1} palpebra={v.pelo[1]} />
      {humor === "dormindo" ? null : s.map((d) => <path key={d} d={d} fill="none" stroke={ESCURAS.includes(raca) ? "#C9C3DD" : L} strokeWidth={14} strokeLinecap="round" />)}
      <ellipse cx={548} cy={680} rx={150} ry={115} fill={v.focinho} stroke={L} strokeWidth={14} />
      <path d="M500 610 C500 580 600 580 600 610 C600 650 560 668 550 668 C540 668 500 650 500 610 Z" fill={L} />
      <ellipse cx={528} cy={602} rx={18} ry={9} fill="#fff" opacity={0.7} />
      <path d="M550 668 L550 700" stroke={L} strokeWidth={12} strokeLinecap="round" />
      {humor === "triste" || humor === "medo" ? (
        <path d="M490 748 Q520 705 550 722 Q580 705 610 748" fill="none" stroke={L} strokeWidth={12} strokeLinecap="round" />
      ) : humor === "surpreso" ? (
        <ellipse cx={550} cy={735} rx={26} ry={32} fill="#8C1C4A" stroke={L} strokeWidth={11} />
      ) : humor === "bravo" ? (
        <g>
          <path d="M465 715 Q550 690 635 715 Q630 768 550 766 Q470 768 465 715 Z" fill="#fff" stroke={L} strokeWidth={11} strokeLinejoin="round" />
          <path d="M508 705 V765 M550 701 V766 M592 705 V765" stroke={L} strokeWidth={6} />
        </g>
      ) : (<>
        <path d="M480 705 Q515 745 550 705 Q585 745 620 705" fill="none" stroke={L} strokeWidth={12} strokeLinecap="round" />
        {lingua ? <path transform={`translate(0 ${Math.sin(f / 4) * (humor === "feliz" ? 7 : 2)})`} d="M525 726 C525 800 575 800 575 726 Z" fill={C.rosa} stroke={L} strokeWidth={10} strokeLinejoin="round" /> : null}
      </>)}
    </g>
  );
};

const Rabo: React.FC<{ x: number; y: number; cor: string; humor: Humor; f: number; base?: number }> = ({ x, y, cor, humor, f, base = 0 }) => {
  const feliz = humor === "feliz" || humor === "amor";
  const ang = humor === "medo" || humor === "triste" ? 75 + Math.sin(f / 10) * 4
    : humor === "dormindo" || humor === "sono" ? 35 : Math.sin(f / (feliz ? 2.6 : 6)) * (feliz ? 24 : 12);
  return (
    <g transform={`translate(${x} ${y}) rotate(${base - ang})`}>
      <path d="M10 20 C-60 -10 -120 -80 -110 -170 C-105 -215 -45 -215 -45 -165 C-45 -110 0 -70 50 -40 Z" fill={cor} stroke={L} strokeWidth={15} strokeLinejoin="round" />
    </g>
  );
};

const Perna: React.FC<{ x: number; topo: number; h: number; cor: string; ang?: number; larg?: number; dedos?: boolean }> = ({ x, topo, h, cor, ang = 0, larg = 84, dedos }) => (
  <g transform={`translate(${x} ${topo}) rotate(${ang})`}>
    <path d={`M${-larg / 2} 0 V${h - 34} Q${-larg / 2} ${h} ${-larg / 2 + 34} ${h} H${larg / 2 + 14} Q${larg / 2 + 30} ${h} ${larg / 2 + 26} ${h - 28} Q${larg / 2 + 18} ${h - 50} ${larg / 2} ${h - 52} V0 Z`} fill={cor} stroke={L} strokeWidth={15} strokeLinejoin="round" />
    {dedos ? <path d={`M${larg / 2 - 12} ${h - 6} v-22 M${larg / 2 + 10} ${h - 6} v-20`} stroke={L} strokeWidth={7} strokeLinecap="round" /> : null}
  </g>
);

const Coleira: React.FC<{ x: number; y: number; w: number; rot?: number }> = ({ x, y, w, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M${-w / 2} -18 Q0 36 ${w / 2} -18 L${w / 2} 22 Q0 82 ${-w / 2} 22 Z`} fill={C.roxo} stroke={L} strokeWidth={13} strokeLinejoin="round" />
    <circle cx={0} cy={68} r={27} fill={C.amarelo} stroke={L} strokeWidth={10} />
  </g>
);

export const Cao: React.FC<{ raca?: string; pose?: Pose; humor?: Humor }> = ({ raca = "mascote", pose = "sentado", humor = "normal" }) => {
  const f = useCurrentFrame();
  const v = RACAS[raca] ?? RACAS.mascote;
  const pelo = `url(#r-${raca}-p)`, escuro = v.pelo[1], peito = v.peito ?? v.focinho, rabo = v.orelha[0];
  const resp = Math.sin(f / 14);
  const inclina = humor === "curioso" ? 13 + Math.sin(f / 16) * 4 : Math.sin(f / 18) * 2.5;
  const treme = humor === "medo" ? Math.sin(f * 2.1) * 5 : 0;
  const largo = v.largo ?? 1;
  let corpo: React.ReactNode;

  if (pose === "sentado") {
    corpo = (<g>
      <Rabo x={185} y={-70} cor={rabo} humor={humor} f={f} base={62} />
      <ellipse cx={-165} cy={-85} rx={120} ry={92} fill={escuro} stroke={L} strokeWidth={15} />
      <ellipse cx={165} cy={-85} rx={120} ry={92} fill={escuro} stroke={L} strokeWidth={15} />
      <path d="M0 -500 C150 -500 215 -260 205 -120 C200 -30 110 -10 0 -10 C-110 -10 -200 -30 -205 -120 C-215 -260 -150 -500 0 -500 Z" fill={pelo} stroke={L} strokeWidth={16} />
      <path d="M0 -430 C90 -430 110 -250 95 -150 C80 -80 -80 -80 -95 -150 C-110 -250 -90 -430 0 -430 Z" fill={peito} opacity={0.95} />
      <g transform="scale(-1 1)"><Perna x={66} topo={-210} h={212} cor={pelo} larg={88} dedos /></g>
      <Perna x={66} topo={-210} h={212} cor={pelo} larg={88} dedos />
      <Coleira x={0} y={-425} w={230} />
      <g transform={`translate(0 ${-655 + resp * 6}) rotate(${inclina})`}><Cabeca raca={raca} humor={humor} /></g>
    </g>);
  } else if (pose === "deitado" || pose === "dormindo") {
    const dorme = pose === "dormindo";
    corpo = (<g transform="translate(-40 0)">
      <Rabo x={-330} y={-90} cor={rabo} humor={dorme ? "dormindo" : humor} f={f} base={-20} />
      <g transform={`scale(1 ${1 + resp * 0.025})`}>
        <path d="M-350 -130 C-350 -300 -160 -320 0 -310 C170 -310 270 -260 280 -130 C285 -30 220 -5 120 -5 H-240 C-320 -5 -350 -50 -350 -130 Z" fill={pelo} stroke={L} strokeWidth={16} />
      </g>
      <path d="M-330 -60 C-330 -200 -130 -210 -110 -80 C-100 -10 -160 -4 -200 -4 H-270 C-310 -4 -330 -20 -330 -60 Z" fill={escuro} stroke={L} strokeWidth={15} />
      <rect x={-210} y={-58} width={150} height={56} rx={28} fill={escuro} stroke={L} strokeWidth={14} />
      <rect x={150} y={-66} width={250} height={64} rx={32} fill={pelo} stroke={L} strokeWidth={15} />
      <rect x={110} y={-46} width={230} height={64} rx={32} fill={pelo} stroke={L} strokeWidth={15} />
      {dorme ? null : <Coleira x={215} y={-210} w={210} rot={-10} />}
      <g transform={dorme ? `translate(255 ${-215 + resp * 5}) rotate(12) scale(0.86)` : `translate(235 ${-400 + resp * 6}) rotate(${inclina}) scale(0.92)`}>
        <Cabeca raca={raca} humor={dorme ? "dormindo" : humor} />
      </g>
    </g>);
  } else if (pose === "barriga") {
    const m = Math.sin(f / 6) * 10;
    corpo = (<g>
      <Rabo x={-300} y={-110} cor={rabo} humor={humor} f={f} base={-60} />
      {[[-200, -8], [-90, 8], [90, -8], [190, 10]].map(([x, s], i) => (
        <g key={i} transform={`translate(${x} -200) rotate(${s + (i % 2 ? m : -m)})`}>
          <path d="M-42 10 V-150 Q-42 -205 0 -205 Q42 -205 42 -150 V10 Z" fill={i % 2 ? pelo : escuro} stroke={L} strokeWidth={15} />
          <ellipse cx={0} cy={-162} rx={20} ry={15} fill={C.rosa} />
        </g>))}
      <path d="M-340 -130 C-340 -270 -160 -290 0 -285 C170 -285 290 -250 290 -130 C290 -30 200 -5 80 -5 H-200 C-300 -5 -340 -40 -340 -130 Z" fill={pelo} stroke={L} strokeWidth={16} />
      <path d="M-270 -190 C-200 -276 160 -276 220 -190 C180 -120 -220 -120 -270 -190 Z" fill={peito} />
      <g transform={`translate(330 -235) rotate(${98 + m * 0.5}) scale(0.8)`}><Cabeca raca={raca} humor={humor} /></g>
    </g>);
  } else {
    const vel = pose === "correndo" ? 2.2 : pose === "cavando" ? 1.9 : pose === "empe" || pose === "convite" ? 0 : 4.5;
    const amp = pose === "correndo" ? 38 : pose === "cavando" ? 30 : 22;
    const p = (fase: number) => (vel ? Math.sin(f / vel + fase) * amp : 0);
    const tras = pose === "cavando" ? 0 : 1;
    const convite = pose === "convite";
    const pulo = vel && pose !== "cavando" ? -Math.abs(Math.sin(f / vel)) * (pose === "correndo" ? 40 : 14) : 0;
    const rot = pose === "cavando" || convite ? 17 : pose === "correndo" ? Math.sin(f / vel) * 4 : 0;
    const cos = pose === "girando" ? Math.cos(f / 9) : 1;
    const virar = Math.abs(cos) < 0.15 ? 0.15 * (Math.sign(cos) || 1) : cos;
    corpo = (<g transform={`scale(${virar} 1)`}>
      <g transform={`translate(-30 ${pulo}) rotate(${rot} -240 -120)`}>
        <Rabo x={-285} y={-370} cor={rabo} humor={humor} f={f} />
        <Perna x={-165} topo={-240} h={242} cor={escuro} ang={p(Math.PI) * tras} />
        <Perna x={215} topo={-240} h={convite ? 130 : 242} cor={escuro} ang={p(0) - (convite ? 60 : 0)} />
        <path d="M-320 -330 C-320 -450 -220 -460 -60 -450 C120 -455 270 -470 290 -330 C300 -200 220 -165 100 -175 H-190 C-290 -170 -320 -220 -320 -330 Z" fill={pelo} stroke={L} strokeWidth={16} />
        <path d="M-200 -186 C-100 -235 80 -235 180 -190 C100 -172 -120 -172 -200 -186 Z" fill={peito} />
        {v.pintas ? [[-200, -380, 26], [-60, -330, 22], [60, -400, 28], [-130, -270, 18]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={v.pintas} />) : null}
        <Perna x={-245} topo={-250} h={252} cor={pelo} ang={p(0) * tras} dedos />
        <Perna x={130} topo={-250} h={convite ? 140 : 252} cor={pelo} ang={p(Math.PI) - (convite ? 60 : 0)} dedos />
        <Coleira x={225} y={-440} w={190} rot={-18} />
        <g transform={`translate(285 ${-625 + resp * 6}) rotate(${inclina - rot * 0.6}) scale(0.88)`}><Cabeca raca={raca} humor={humor} /></g>
      </g>
    </g>);
  }
  return (
    <g transform={`translate(${treme} 0) scale(${(v.escala ?? 1) * largo} ${v.escala ?? 1})`}>
      <defs>
        <radialGradient id={`r-${raca}-p`} cx="45%" cy="35%" r="70%"><stop offset="0" stopColor={v.pelo[0]} /><stop offset="1" stopColor={v.pelo[1]} /></radialGradient>
        <linearGradient id={`r-${raca}-o`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={v.orelha[0]} /><stop offset="1" stopColor={v.orelha[1]} /></linearGradient>
      </defs>
      <ellipse cx={0} cy={4} rx={pose === "sentado" ? 300 : 380} ry={34} fill="#1B0838" opacity={0.28} />
      {corpo}
    </g>
  );
};
