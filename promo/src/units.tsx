// Prop-driven units shared by Main.tsx and src/workbench.ts (one source → parity).
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from './lib/Polish';
import { Caption, FlashCut, Footage, Grain, Scrim, Vignette } from './components';
import { C } from './theme';

export const CAPTION_DEFAULTS = { text: '', eyebrow: '' };
export const CaptionUnit: React.FC<Partial<typeof CAPTION_DEFAULTS> & { duration?: number }> = ({ text = '', eyebrow = '', duration = 60 }) => (
  <AbsoluteFill>
    <Scrim />
    <Caption text={text} dur={duration} eyebrow={eyebrow || undefined} />
  </AbsoluteFill>
);
CaptionUnit.displayName = 'Caption';

export const FlashUnit: React.FC<{ duration?: number }> = ({ duration = 12 }) => <FlashCut duration={duration} />;
FlashUnit.displayName = 'FlashCut';

export const OVERLAY_DEFAULTS = { vignette: 0.32, grain: 0.03 };
export const OverlayUnit: React.FC<Partial<typeof OVERLAY_DEFAULTS>> = ({ vignette = 0.32, grain = 0.03 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <Vignette strength={vignette} inner={0.5} color={C.ink} />
    {/* plain blend on purpose: the workbench wraps each clip in its own layer, which isolates mix-blend-mode */}
    <Grain opacity={grain} blend="normal" />
  </AbsoluteFill>
);
OverlayUnit.displayName = 'VignetteGrain';

/** Gameplay clip; optional slow push-in (push = extra scale reached at the end of the clip window). */
export const FootageUnit: React.FC<{ clip?: string; offset?: number; push?: number; duration?: number }> = ({ clip = 'horde', offset = 0, push = 0, duration = 83 }) => {
  const f = useCurrentFrame();
  const k = push ? 1 + push * ramp(f, 0, duration, EASE.swift) : 1;
  return (
    <AbsoluteFill style={{ transform: k !== 1 ? `scale(${k.toFixed(5)})` : undefined, transformOrigin: '50% 50%' }}>
      <Footage clip={clip} offset={offset} />
    </AbsoluteFill>
  );
};
FootageUnit.displayName = 'Footage';
