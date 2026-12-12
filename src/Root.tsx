import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import { duracaoTotal } from "./duracoes";
import { Capa } from "./Capa";
import { VoceSabiaVideo } from "./VoceSabia";
import { FPS } from "./tema";
import { VoceSabia, Video } from "./tipos";
import exemplo from "../videos/nariz-superpoder.json";

// A duração vem das cenas/narração. Ao renderizar com --props=videos/outro.json, ela se ajusta sozinha.
const meta: CalculateMetadataFunction<any> = ({ props }) => ({ durationInFrames: duracaoTotal(props as Video) });

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="VoceSabia" component={VoceSabiaVideo} width={1080} height={1920} fps={FPS}
      calculateMetadata={meta} durationInFrames={duracaoTotal(exemplo as VoceSabia)} defaultProps={exemplo as VoceSabia} />
    <Composition id="Capa" component={Capa as any} width={1080} height={1920} fps={FPS} durationInFrames={1}
      defaultProps={exemplo as VoceSabia} />
  </>
);
