import React from "react";
import { useCurrentFrame } from "remotion";
import { C } from "./tema";

/** Cenários 1080x1920 desenhados em SVG. O cão pisa perto de y=1340; a legenda fica em y≈1430–1560. */
const L = C.escuro;
const CHAO = 1130; // onde a parede encontra o chão
const t = { stroke: L, strokeWidth: 10, strokeLinejoin: "round" as const };
const t14 = { ...t, strokeWidth: 14 };

const Interno: React.FC<{ parede: [string, string]; piso: [string, string]; rodape?: string; ladrilho?: boolean; children?: React.ReactNode }> = ({
  parede, piso, rodape = "#fff", ladrilho, children,
}) => (<>
  <rect width={1080} height={CHAO} fill={parede[0]} />
  {Array.from({ length: 6 }, (_, i) => <rect key={i} x={i * 200 - 20} width={100} height={CHAO} fill={parede[1]} />)}
  <rect y={CHAO} width={1080} height={1920 - CHAO} fill={piso[0]} />
  {ladrilho
    ? Array.from({ length: 24 }, (_, i) => {
      const l = Math.floor(i / 4), c = i % 4;
      return (l + c) % 2 ? null : <rect key={i} x={c * 270} y={CHAO + l * 135} width={270} height={135} fill={piso[1]} />;
    })
    : Array.from({ length: 7 }, (_, i) => (
      <g key={i} stroke={piso[1]} strokeWidth={8}>
        <path d={`M0 ${CHAO + i * 120} H1080`} /><path d={`M${(i * 370 + 160) % 1080} ${CHAO + i * 120} v120`} />
      </g>))}
  <rect x={-20} y={CHAO - 34} width={1120} height={38} fill={rodape} {...t} />
  {children}
</>);

const Janela: React.FC<{ x: number; y: number; noite?: boolean; fogos?: boolean }> = ({ x, y, noite, fogos }) => {
  const f = useCurrentFrame();
  return (<g transform={`translate(${x} ${y})`}>
    <rect width={320} height={350} rx={16} fill={noite ? "#1C2360" : "#8FDCFF"} {...t14} />
    {noite ? <circle cx={235} cy={90} r={42} fill="#FFF3C4" /> : <><circle cx={80} cy={90} r={40} fill={C.amarelo} /><ellipse cx={225} cy={130} rx={60} ry={24} fill="#fff" /></>}
    {fogos ? ([[90, 110, C.rosa], [215, 190, C.ciano], [120, 260, C.amarelo]] as [number, number, string][]).map(([cx, cy, cor], i) => {
      const q = ((f + i * 13) % 40) / 40;
      return (<g key={i} transform={`translate(${cx} ${cy})`} opacity={1 - q} stroke={cor} strokeWidth={9} strokeLinecap="round">
        {Array.from({ length: 8 }, (_, k) => <path key={k} transform={`rotate(${k * 45})`} d={`M0 ${-20 * q - 6} V${-75 * q - 10}`} />)}
      </g>);
    }) : null}
    <path d="M160 0 V350 M0 175 H320" stroke="#fff" strokeWidth={16} />
    <rect width={320} height={350} rx={16} fill="none" {...t14} />
    <path d="M-30 -20 Q10 180 -40 390 H50 Q60 160 60 -20 Z M350 -20 Q310 180 360 390 H270 Q260 160 260 -20 Z" fill={C.rosa} {...t} />
    <rect x={-60} y={-40} width={440} height={30} rx={15} fill={C.amarelo} {...t} />
  </g>);
};

const Sofa = () => (<g {...t14}>
  <rect x={40} y={800} width={560} height={260} rx={60} fill="#1F9BFF" /><rect x={0} y={920} width={130} height={240} rx={50} fill="#3AB0FF" />
  <rect x={510} y={920} width={130} height={240} rx={50} fill="#3AB0FF" /><rect x={100} y={1000} width={440} height={130} rx={36} fill="#62C4FF" />
</g>);
const Planta: React.FC<{ x: number }> = ({ x }) => (<g transform={`translate(${x} 1150)`} {...t}>
  {[-50, -20, 15, 45].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 -110 C-60 -230 -20 -330 0 -370 C20 -330 60 -230 0 -110 Z" fill={C.verde} />)}
  <path d="M-75 -130 H75 L55 10 H-55 Z" fill={C.laranja} />
</g>);
const Porta: React.FC<{ aberta?: boolean }> = ({ aberta }) => (<g transform="translate(590 380)" {...t14}>
  <rect x={-26} y={-26} width={412} height={776} fill="#fff" /><rect width={360} height={750} fill={aberta ? "#8FDCFF" : "#2BB3A3"} />
  {aberta ? <path d="M0 0 L-120 60 V800 L0 750 Z" fill="#2BB3A3" /> : (<>
    <rect x={50} y={60} width={260} height={250} rx={12} fill="#239385" /><rect x={50} y={380} width={260} height={300} rx={12} fill="#239385" />
    <circle cx={32} cy={345} r={20} fill={C.amarelo} /></>)}
</g>);
const Arvore: React.FC<{ x: number; y: number; s?: number; cor?: string }> = ({ x, y, s = 1, cor = "#37B866" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...t}>
    <path d="M-30 0 L-22 -220 H22 L30 0 Z" fill="#9A5B33" />
    <path d="M-150 -260 C-210 -380 -90 -520 0 -500 C100 -530 210 -390 150 -260 C120 -170 -120 -170 -150 -260 Z" fill={cor} />
  </g>);
const Pinheiro: React.FC<{ x: number; y: number; s?: number; neve?: boolean }> = ({ x, y, s = 1, neve }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...t}>
    <rect x={-24} y={-70} width={48} height={70} fill="#8A5230" />
    {[2, 1, 0].map((i) => <path key={i} d={`M0 ${-480 + i * 90} L${130 + i * 25} ${-230 + i * 85} H${-130 - i * 25} Z`} fill={neve ? "#6FB7A8" : "#1F7A55"} />)}
  </g>);
const Nuvens = () => {
  const f = useCurrentFrame();
  return (<g fill="#fff" opacity={0.92}>{[[120, 300, 1], [620, 460, 0.8], [900, 240, 1.1]].map(([x, y, s], i) => (
    <g key={i} transform={`translate(${((x + f * 0.5 + 200) % 1480) - 200} ${y}) scale(${s})`}>
      <ellipse rx={110} ry={44} /><circle cx={-40} cy={-34} r={46} /><circle cx={30} cy={-48} r={60} />
    </g>))}</g>);
};
const Externo: React.FC<{ ceu: [string, string]; chao: string; id: string; children?: React.ReactNode }> = ({ ceu, chao, id, children }) => (<>
  <defs><linearGradient id={`ceu-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={ceu[0]} /><stop offset="0.65" stopColor={ceu[1]} /></linearGradient></defs>
  <rect width={1080} height={1920} fill={`url(#ceu-${id})`} />{children}
  <path d={`M-20 ${CHAO + 10} Q270 ${CHAO - 50} 540 ${CHAO} T1100 ${CHAO - 10} V1940 H-20 Z`} fill={chao} {...t} />
</>);
const Tufos = () => (<g stroke="#37A84B" strokeWidth={10} strokeLinecap="round">
  {[[90, 1230], [960, 1260], [200, 1620], [860, 1680], [520, 1760], [980, 1480], [60, 1740]].map(([x, y], i) =>
    <path key={i} d={`M${x} ${y} l-18 -38 M${x} ${y} v-50 M${x} ${y} l18 -38`} />)}
</g>);
const Cama: React.FC<{ noite?: boolean }> = ({ noite }) => (<g {...t14}>
  <rect x={480} y={720} width={60} height={440} rx={20} fill="#9A5B33" />
  <rect x={510} y={900} width={640} height={220} rx={40} fill={noite ? "#A9A3E0" : "#fff"} />
  <rect x={560} y={850} width={220} height={110} rx={44} fill={noite ? "#5C8FD6" : C.ciano} />
  <path d="M760 900 H1150 V1130 H700 Q690 960 760 900 Z" fill={noite ? "#A04C8E" : C.rosa} />
</g>);
const NOITE = { parede: ["#3B3480", "#352E76"] as [string, string], piso: ["#4A3A6E", "#3B2D5C"] as [string, string], rodape: "#6A5FB8" };
const MADEIRA: [string, string] = ["#D98F52", "#B9713A"];

const Natal = () => {
  const f = useCurrentFrame();
  return (<Interno parede={["#FFD9C7", "#FFCDB6"]} piso={MADEIRA}>
    <Janela x={60} y={330} noite /><Pinheiro x={830} y={1190} s={1.65} />
    {[[830, 520], [780, 660], [890, 720], [710, 830], [850, 860], [960, 940], [760, 980], [900, 1020]].map(([x, y], i) =>
      <circle key={i} cx={x} cy={y} r={24} fill={[C.rosa, C.amarelo, C.ciano][(i + Math.floor(f / 12)) % 3]} {...t} />)}
    <text x={830} y={440} fontSize={130} textAnchor="middle">⭐</text>
  </Interno>);
};
const Neve = () => {
  const f = useCurrentFrame();
  return (<>
    <Externo id="n" ceu={["#8FB8E8", "#EAF4FF"]} chao="#F7FBFF"><Pinheiro x={160} y={1140} s={1.4} neve /><Pinheiro x={920} y={1140} s={1.7} neve /><Pinheiro x={520} y={1110} s={0.9} neve /></Externo>
    {Array.from({ length: 36 }, (_, i) => <circle key={i} cx={(i * 173 + Math.sin(f / 20 + i) * 30 + 1080) % 1080} cy={(i * 211 + f * (3 + (i % 3))) % 1920} r={7 + (i % 4) * 3} fill="#fff" />)}
  </>);
};
const Carro = () => {
  const f = useCurrentFrame();
  return (<>
    <rect width={1080} height={1920} fill="#4A4464" />
    <clipPath id="jan"><rect x={90} y={330} width={900} height={620} rx={90} /></clipPath>
    <g clipPath="url(#jan)"><rect width={1080} height={1000} fill="#8FDCFF" /><rect y={800} width={1080} height={200} fill="#5FD068" />
      {[0, 1, 2, 3].map((i) => <Arvore key={i} x={1400 - ((f * 14 + i * 400) % 1600)} y={880} s={0.8} />)}</g>
    <rect x={90} y={330} width={900} height={620} rx={90} fill="none" {...t} strokeWidth={26} />
    <rect x={-30} y={1060} width={1140} height={900} rx={70} fill="#7B6FB0" {...t14} />
    <path d="M360 1070 V1920 M720 1070 V1920" stroke={L} strokeWidth={8} opacity={0.4} />
  </>);
};
const Roxo = () => {
  const f = useCurrentFrame();
  return (<>
    <defs><radialGradient id="rx" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor={C.roxo} /><stop offset="1" stopColor={C.roxoEscuro} /></radialGradient></defs>
    <rect width={1080} height={1920} fill="url(#rx)" />
    <g transform={`translate(540 900) rotate(${f * 0.4})`} opacity={0.11}>{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M0 0 L-120 -1600 H120 Z" fill="#fff" />)}</g>
  </>);
};
const Palco = () => {
  const f = useCurrentFrame();
  return (<>
    <rect width={1080} height={1920} fill="#4A1FA8" />
    <g opacity={0.3} fill={C.amarelo}>
      <path transform={`rotate(${Math.sin(f / 22) * 9} 200 0)`} d="M200 -50 L-120 1500 H560 Z" /><path transform={`rotate(${Math.sin(f / 19 + 2) * 9} 880 0)`} d="M880 -50 L520 1500 H1200 Z" />
    </g>
    <ellipse cx={540} cy={1410} rx={500} ry={120} fill={C.laranja} {...t14} /><ellipse cx={540} cy={1360} rx={500} ry={120} fill={C.amarelo} {...t14} />
  </>);
};

const CEN: Record<string, React.FC> = {
  sala: () => <Interno parede={["#FFE2B8", "#FFDAA6"]} piso={MADEIRA}><Janela x={690} y={330} /><Sofa /><ellipse cx={540} cy={1370} rx={500} ry={150} fill="#7BD8C6" {...t} /></Interno>,
  natal: Natal,
  quarto: () => <Interno parede={["#CFC3FF", "#C3B5FF"]} piso={["#C98A5B", "#A96C40"]}><Janela x={90} y={330} /><Cama /></Interno>,
  noite: () => <Interno {...NOITE}><Janela x={90} y={330} noite /><Cama noite /></Interno>,
  fogos: () => <Interno {...NOITE}><g transform="translate(230 300) scale(1.9)"><Janela x={0} y={0} noite fogos /></g></Interno>,
  porta: () => <Interno parede={["#BFEBE0", "#B0E3D6"]} piso={MADEIRA}><Porta /><Planta x={180} /></Interno>,
  portaaberta: () => <Interno parede={["#BFEBE0", "#B0E3D6"]} piso={MADEIRA}><Porta aberta /><Planta x={180} /></Interno>,
  cozinha: () => (<Interno parede={["#FFF0C9", "#FFE9B5"]} piso={["#F7F3FF", "#CFC3FF"]} ladrilho><g {...t14}>
    <rect x={40} y={450} width={330} height={690} rx={30} fill="#DDE7F5" /><path d="M40 720 H370 M90 560 v90 M90 790 v120" />
    <rect x={430} y={820} width={680} height={320} fill="#FF8FB1" /><rect x={410} y={780} width={720} height={56} rx={14} fill="#fff" /><path d="M650 836 V1130 M880 836 V1130" />
    <rect x={470} y={360} width={640} height={210} fill="#FF8FB1" /><path d="M670 360 v210 M870 360 v210" /></g></Interno>),
  banheiro: () => (<Interno parede={["#BDEBFF", "#AEE3FB"]} piso={["#FFFFFF", "#9FD8F2"]} ladrilho><g {...t14}>
    <rect x={600} y={640} width={300} height={230} rx={24} fill="#fff" /><path d="M570 880 H930 Q930 1050 820 1060 L840 1160 H660 L680 1060 Q570 1050 570 880 Z" fill="#fff" />
    <rect x={560} y={850} width={380} height={50} rx={24} fill="#EAF6FC" /><rect x={110} y={420} width={290} height={360} rx={140} fill="#E4F8FF" /></g></Interno>),
  vet: () => (<Interno parede={["#D4F5E4", "#C6EFDA"]} piso={["#F4FBFF", "#BFE3D2"]} ladrilho><g {...t14}>
    <rect x={110} y={380} width={300} height={300} rx={40} fill="#fff" /><path d="M230 440 h60 v60 h60 v60 h-60 v60 h-60 v-60 h-60 v-60 h60 Z" fill={C.rosa} />
    <rect x={560} y={500} width={420} height={190} rx={18} fill="#fff" /><rect x={560} y={800} width={420} height={340} rx={18} fill="#8FE0BE" /></g>
    <text x={770} y={640} fontSize={120} textAnchor="middle">🦴🩺</text></Interno>),
  quintal: () => (<><Externo id="q" ceu={["#4CC3FF", "#C9F0FF"]} chao="#5FD068"><Nuvens /><g {...t}>
    <path d="M560 1140 V760 L800 560 L1040 760 V1140 Z" fill="#FFE2B8" /><path d="M510 780 L800 530 L1090 780 L1060 820 L800 600 L540 820 Z" fill="#E8590C" />
    {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${i * 80 - 10} 1150 V970 l30 -36 l30 36 V1150 Z`} fill="#fff" />)}</g></Externo><Tufos /></>),
  parque: () => (<><Externo id="p" ceu={["#38B6FF", "#D4F4FF"]} chao="#63CF5E"><Nuvens /><Arvore x={150} y={1140} s={1.25} /><Arvore x={930} y={1130} s={1.5} cor="#2FA45A" /><Arvore x={560} y={1110} s={0.75} cor="#58C979" /></Externo>
    <path d="M60 1930 Q330 1500 400 1125 H540 Q760 1500 1020 1930 Z" fill="#F0D5A0" /><Tufos /></>),
  rua: () => (<><Externo id="r" ceu={["#5CC8FF", "#E3F7FF"]} chao="#C9C6D8"><Nuvens /><g {...t}>
    {([[20, 640, 240, "#FF8FB1"], [270, 520, 260, C.amarelo], [540, 700, 220, "#7BD8C6"], [770, 560, 290, "#A78BFA"]] as [number, number, number, string][]).map(([x, y, w, c], i) => (
      <g key={i}><rect x={x} y={y} width={w} height={600} fill={c} />{[0, 1, 2, 3].map((k) => <rect key={k} x={x + 36 + (k % 2) * 110} y={y + 60 + Math.floor(k / 2) * 150} width={64} height={80} fill="#DDF6FF" />)}</g>))}</g></Externo>
    <rect x={-20} y={1480} width={1120} height={460} fill="#5A5670" {...t} /><path d="M0 1700 H1080" stroke="#fff" strokeWidth={18} strokeDasharray="120 80" /></>),
  antigo: () => (<><Externo id="a" ceu={["#4A2A7A", "#FF9A62"]} chao="#8E9A3C"><circle cx={700} cy={760} r={150} fill="#FFD98A" /><Pinheiro x={140} y={1130} s={1.5} /><Pinheiro x={960} y={1140} s={1.8} /><Pinheiro x={380} y={1110} s={0.9} /></Externo>
    <g stroke="#C9B04A" strokeWidth={14} strokeLinecap="round" fill="none">{Array.from({ length: 46 }, (_, i) => <path key={i} d={`M${i * 25} ${1230 + (i % 5) * 18} q${i % 2 ? 14 : -14} -60 ${i % 2 ? 22 : -20} ${-100 - (i % 3) * 26}`} />)}</g></>),
  neve: Neve,
  praia: () => <Externo id="b" ceu={["#FFB347", "#FFE7B3"]} chao="#F6DB9C"><circle cx={540} cy={620} r={170} fill="#FFF0A8" /><rect x={-20} y={900} width={1120} height={260} fill="#28B7E0" {...t} /></Externo>,
  carro: Carro,
  roxo: Roxo,
  palco: Palco,
};
export const Cenario: React.FC<{ nome: string }> = ({ nome }) => {
  const X = CEN[nome];
  if (!X) throw new Error(`cenário desconhecido: ${nome}`);
  return <X />;
};
