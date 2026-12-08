import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { C, CLIP, FONT, alpha } from './theme';
import { EASE, mix, ramp } from './lib/Polish';

/** A gameplay clip starting at clip frame `offset` (frame-exact capture, 30 fps). */
export const Footage: React.FC<{ clip: string; offset?: number; style?: React.CSSProperties }> = ({ clip, offset = 0, style }) => (
  <OffthreadVideo src={staticFile(`footage/${clip}.mp4`)} trimBefore={offset} muted
    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', ...style }} />
);

/** Bottom ink scrim so bone captions hold over any footage (Q11 contrast). */
export const Scrim: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', opacity, background: `linear-gradient(180deg, ${alpha(C.ink, 0)} 58%, ${alpha(C.ink, 0.55)} 80%, ${alpha(C.ink, 0.85)} 100%)` }} />
);

/** Mono eyebrow that types in, ember, wide tracking (the title screen's `.eyebrow`). */
export const Eyebrow: React.FC<{ text: string; at: number; cps?: number; size?: number; style?: React.CSSProperties }> = ({ text, at, cps = 1.4, size = 34, style }) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor((f - at) * cps)));
  if (f < at) return null;
  const caret = n < text.length || Math.floor((f - at) / 8) % 2 === 0;
  return (
    <div style={{ fontFamily: FONT.mono, fontSize: size, letterSpacing: '0.32em', color: C.ember, textTransform: 'uppercase', whiteSpace: 'nowrap', ...style }}>
      {text.slice(0, n)}
      <span style={{ display: 'inline-block', width: size * 0.55, height: size * 0.9, verticalAlign: '-0.12em', marginLeft: 6, background: C.ember, opacity: caret ? 0.9 : 0 }} />
    </div>
  );
};

/** Narration caption: ember rule + condensed 800 bone (64 px), rises in on snappy, out in 6 f. */
export const Caption: React.FC<{ text: string; dur: number; eyebrow?: string }> = ({ text, dur, eyebrow }) => {
  const f = useCurrentFrame();
  const a = ramp(f, 0, 14, EASE.snappy);
  const out = 1 - ramp(f, dur - 6, 6, EASE.exit);
  const rule = ramp(f, 0, 12, EASE.snappy);
  return (
    <div style={{ position: 'absolute', left: 120, bottom: 104, opacity: out }}>
      <div style={{ position: 'absolute', left: -24, bottom: 0, width: 5, height: eyebrow ? 128 : 66, background: C.ember, transform: `scaleY(${rule})`, transformOrigin: '50% 100%' }} />
      {eyebrow && (
        <div style={{ fontFamily: FONT.mono, fontSize: 32, letterSpacing: '0.32em', color: C.ember, textTransform: 'uppercase', marginBottom: 16, opacity: ramp(f, 3, 12, EASE.out) }}>{eyebrow}</div>
      )}
      <div style={{ overflow: 'hidden', paddingTop: 6 }}>
        <div style={{
          fontFamily: FONT.display, fontWeight: 800, fontSize: 64, lineHeight: 0.9, letterSpacing: '0.02em', textTransform: 'uppercase', color: C.bone,
          transform: `translateY(${((1 - a) * 105).toFixed(2)}%)`, textShadow: `0 2px 18px ${alpha(C.ink, 0.6)}`, whiteSpace: 'nowrap',
        }}>{text}</div>
      </div>
    </div>
  );
};

/** HUD-style tag: bone key badge + mono name on the game's panel with an ember left rule. */
export const KeyTag: React.FC<{ k: string; name: string; at?: number; size?: number; style?: React.CSSProperties }> = ({ k, name, at = 0, size = 44, style }) => {
  const f = useCurrentFrame();
  const a = ramp(f, at, 10, EASE.snappy);
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: size * 0.4, padding: `${size * 0.3}px ${size * 0.6}px ${size * 0.3}px ${size * 0.4}px`,
      background: C.panel, borderLeft: `5px solid ${C.ember}`, clipPath: CLIP,
      transform: `translateX(${((1 - a) * -40).toFixed(1)}px)`, opacity: a, ...style,
    }}>
      <span style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: size * 0.8, background: C.bone, color: C.ink, padding: `0 ${size * 0.28}px`, lineHeight: 1.25 }}>{k}</span>
      <span style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: size * 1.15, letterSpacing: '0.08em', textTransform: 'uppercase', color: C.bone, lineHeight: 1 }}>{name}</span>
    </div>
  );
};

/** Hard-cut white bloom (shot-transitions A / assets/lib/FlashCut), warm-tinted to dawn. Mount at cut − 5. */
export const FlashCut: React.FC<{ duration?: number; color?: string }> = ({ duration = 10, color = '255,244,228' }) => {
  const f = useCurrentFrame();
  const o = f < duration * 0.4 ? mix(0, 0.92, f / (duration * 0.4)) : mix(0.92, 0, (f - duration * 0.4) / (duration * 0.6));
  return <AbsoluteFill style={{ pointerEvents: 'none', opacity: Math.max(0, o), background: `radial-gradient(ellipse at 50% 45%, rgba(${color},0.98), rgba(${color},0.6) 55%, rgba(${color},0.15) 85%)` }} />;
};

/** Letterbox-free film grain + soft vignette over everything (from Polish). */
export { Grain, Vignette } from './lib/Polish';
