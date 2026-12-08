import React from 'react';
import { Composition } from 'remotion';
import { HollowDawnPromo, promoSchema } from './Main';
import { DURATION, FPS, H, W } from './timeline';

export const RemotionRoot: React.FC = () => (
  <Composition id="HollowDawnPromo" component={HollowDawnPromo} schema={promoSchema}
    durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={{ bgm: true }} />
);
