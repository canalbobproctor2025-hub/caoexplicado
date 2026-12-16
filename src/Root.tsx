import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import { duracaoTotal } from "./duracoes";
import { Capa } from "./Capa";
import { VoceSabiaVideo } from "./VoceSabia";
import { FPS } from "./tema";
import { CapaHistoria, HistoriaVideo } from "./Historia";
import { HistoriaT, VoceSabia, Video } from "./tipos";
import exemplo from "../videos/nariz-superpoder.json";

// A duração vem das cenas/narração. Ao renderizar com --props=videos/outro.json, ela se ajusta sozinha.
const meta: CalculateMetadataFunction<any> = ({ props }) => ({ durationInFrames: duracaoTotal(props as Video) });

const exemploHistoria: HistoriaT = { modelo: "historia", titulo: "Por que ele dorme na porta?", emoji: "🚪",
  cenas: [{ cenario: "porta", pose: "deitado", humor: "normal" }, { cenario: "sala", pose: "sentado", humor: "feliz" }] };
const metaHistoria: CalculateMetadataFunction<any> = ({ props }) => ({
  durationInFrames: ((props as HistoriaT).duracoes ?? (props as HistoriaT).cenas.map(() => 100)).reduce((a, b) => a + b, 0) });

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="VoceSabia" component={VoceSabiaVideo} width={1080} height={1920} fps={FPS}
      calculateMetadata={meta} durationInFrames={duracaoTotal(exemplo as VoceSabia)} defaultProps={exemplo as VoceSabia} />
    <Composition id="Capa" component={Capa as any} width={1080} height={1920} fps={FPS} durationInFrames={1}
      defaultProps={exemplo as VoceSabia} />
    <Composition id="Historia" component={HistoriaVideo as any} width={1080} height={1920} fps={FPS}
      calculateMetadata={metaHistoria} durationInFrames={200} defaultProps={exemploHistoria} />
    <Composition id="CapaHistoria" component={CapaHistoria as any} width={1080} height={1920} fps={FPS} durationInFrames={1}
      defaultProps={exemploHistoria} />
  </>
);
