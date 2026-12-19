import React from 'react';
import {Composition} from 'remotion';
import {Berlin} from './Berlin';
import {W, H, FPS, DUR60, DUR_FULL} from './data';
import {Full} from './Full';
import {Short, SHORT_DUR} from './Short';
import {LoreShort, LS_DUR} from './LoreShort';

export const Root: React.FC = () => (
  <>
    <Composition id="Berlin60" component={Berlin} durationInFrames={DUR60} fps={FPS} width={W} height={H} />
    <Composition id="BerlinFull" component={Full} durationInFrames={DUR_FULL} fps={FPS} width={W} height={H} />
    <Composition id="BerlinShort" component={Short} durationInFrames={SHORT_DUR} fps={30} width={1080} height={1920} />
    <Composition id="LoreShort" component={LoreShort} durationInFrames={LS_DUR} fps={30} width={1080} height={1920} />
  </>
);
