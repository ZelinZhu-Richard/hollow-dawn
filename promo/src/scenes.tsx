import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, CLIP, FONT, alpha } from './theme';
import { EASE, mix, ramp } from './lib/Polish';
import { Footage, KeyTag } from './components';
import { BOSS_CRASH, LOCKUP_POP, QUADS, SHOTS, beatF } from './timeline';

// ───────────────────────── S1 open: fade up from black on the crane ─────────────────────────
export const OpenScene: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Footage clip="day-crane" offset={SHOTS.open.offset} />
      <AbsoluteFill style={{ background: C.ink, opacity: 1 - ramp(f, 0, 24, EASE.swift) }} />
    </AbsoluteFill>
  );
};

// ───────────────────────── S3 dusk card: WHEN THE SUN / GOES DOWN ─────────────────────────
// Words land on beats (b19.5, b20, b21 / b21.5, b22); line 2 is the logo's outlined word style.
export const DUSK_DEFAULTS = { line1: 'When the sun', line2: 'goes down', size: 200, color: C.bone };
export const DuskScene: React.FC<Partial<typeof DUSK_DEFAULTS>> = (props) => {
  const { line1, line2, size, color } = { ...DUSK_DEFAULTS, ...props };
  const f = useCurrentFrame();
  const o = SHOTS.dusk.from;
  const w = (b: number) => beatF(b) - o;
  // line 1 words land every half beat from b19.5, line 2 (outlined) from b21.5
  const words: { t: string; at: number; outline?: boolean; line: number }[] = [
    ...line1.split(/\s+/).filter(Boolean).map((t, i) => ({ t, at: w(19.5 + i * 0.5), line: 0 })),
    ...line2.split(/\s+/).filter(Boolean).map((t, i) => ({ t, at: w(21.5 + i * 0.5), line: 1, outline: true })),
  ];
  const dark = ramp(f, w(19.5), w(22.5) - w(19.5), EASE.swift);
  return (
    <AbsoluteFill>
      <Footage clip="dusk" offset={SHOTS.dusk.offset} />
      <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 50% 110%, ${alpha(C.ember, 0.16)}, transparent 55%), linear-gradient(180deg, ${alpha(C.ink, 0.05 + 0.2 * dark)}, ${alpha(C.ink, 0.35 + 0.3 * dark)})` }} />
      <AbsoluteFill style={{ display: 'grid', placeItems: 'center' }}>
        <div style={{ textAlign: 'center', fontFamily: FONT.display, fontWeight: 800, fontSize: size, lineHeight: 0.86, textTransform: 'uppercase', letterSpacing: '0.01em' }}>
          {[0, 1].map((line) => (
            <div key={line} style={{ whiteSpace: 'nowrap' }}>
              {words.filter((x) => x.line === line).map((x, i) => {
                const a = ramp(f, x.at, 12, EASE.snappy);
                return (
                  <span key={x.t + i} style={{ display: 'inline-block', marginLeft: i ? '0.22em' : 0, overflow: 'hidden', verticalAlign: 'bottom', paddingTop: 10 }}>
                    <span style={{
                      display: 'inline-block', transform: `translateY(${((1 - a) * 100).toFixed(2)}%)`, opacity: a > 0 ? 1 : 0,
                      color: x.outline ? 'transparent' : color, WebkitTextStroke: x.outline ? `3px ${color}` : undefined,
                    }}>{x.t}</span>
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ───────────────────────── S5 quad split (quad-split-parallel-scenes) ─────────────────────────
// Card timing kept: quadrants open staggered ≥3 f, tags pop on 6/11/16/21, TR whip punch-in 37–47 (sin blur),
// 0–62 bombardment, then all four hold. Re-skinned: ink seams, the game's clipped corner instead of round.
const G = 8, QW = (1920 - 3 * G) / 2, QH = (1080 - 3 * G) / 2;
const QPOS = [{ x: G, y: G }, { x: 2 * G + QW, y: G }, { x: G, y: 2 * G + QH }, { x: 2 * G + QW, y: 2 * G + QH }];
const OPEN = [0, 4, 9, 13];
const TAGS = [6, 11, 16, 21];
const SLOT = ['4', '3', '2', '5'];
export const QUAD_DEFAULTS = { tags: QUADS.map((q) => q.name).join('\n'), kinds: QUADS.map((q) => q.kind).join('\n') };
// Fixes after review: every cell is present from frame 0 (night/steel checkerboard panels, TL already open on the b31
// downbeat), two cells mirrored so four takes of one farmyard read as four places, corner labels at 32 px on panels
// and given second-round beats (27/33/49/56 — the card's later event frames) so the grid keeps moving after 21.
const PANEL = [C.night, '#141a2b', '#141a2b', C.night];
const MIRROR = [false, true, true, false];
const KIND_AT = [27, 33, 49, 56];
export const QuadScene: React.FC<Partial<typeof QUAD_DEFAULTS>> = (props) => {
  const { tags, kinds } = { ...QUAD_DEFAULTS, ...props };
  const tagL = tags.split('\n'), kindL = kinds.split('\n');
  const f = useCurrentFrame();
  const zip = ramp(f, 37, 10, EASE.smooth);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {QUADS.map((q, i) => {
        const open = ramp(f, OPEN[i] - 2, 9, EASE.snappy);
        const tr = i === 1;
        const zoom = tr ? mix(1, 1.85, zip) : mix(1.06, 1, open) * mix(1, 1.08, Math.pow(Math.min(1, f / 83), 2));
        const blur = tr ? 5 * Math.sin(Math.PI * zip) : 0;
        const kind = ramp(f, KIND_AT[i], 8, EASE.snappy);
        return (
          <div key={i} style={{ position: 'absolute', left: QPOS[i].x, top: QPOS[i].y, width: QW, height: QH, overflow: 'hidden', clipPath: CLIP, background: PANEL[i] }}>
            <div style={{ position: 'absolute', inset: 0, opacity: Math.min(1, open * 2.2), transform: `scale(${zoom.toFixed(4)})${MIRROR[i] ? ' scaleX(-1)' : ''}`, transformOrigin: tr ? '50% 55%' : '50% 60%', filter: blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
              <Footage clip={q.clip} offset={q.offset} />
            </div>
            <AbsoluteFill style={{ background: `linear-gradient(180deg, ${alpha(C.ink, 0)} 50%, ${alpha(C.ink, 0.65)} 100%)` }} />
            <div style={{ position: 'absolute', left: 30, bottom: 30, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>
              <div style={{ fontFamily: FONT.mono, fontSize: 32, letterSpacing: '0.24em', color: C.ember, background: C.panel, padding: '6px 14px', opacity: kind, transform: `translateY(${((1 - kind) * 12).toFixed(1)}px)`, textTransform: 'uppercase' }}>{kindL[i] ?? ''}</div>
              <KeyTag k={SLOT[i]} name={tagL[i] ?? ''} at={TAGS[i]} size={36} />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ───────────────────────── S7 ability beat-cuts ─────────────────────────
export const AbilityScene: React.FC<{ clip: string; offset: number; k: string; name: string; size?: number }> = ({ clip, offset, k, name, size = 60 }) => (
  <AbsoluteFill>
    <Footage clip={clip} offset={offset} />
    <AbsoluteFill style={{ background: `linear-gradient(90deg, ${alpha(C.ink, 0.55)}, transparent 40%)` }} />
    <div style={{ position: 'absolute', left: 110, top: 210 }}>
      <KeyTag k={k} name={name} at={1} size={size} />
    </div>
  </AbsoluteFill>
);

// ───────────────────────── S8 the Hollow King — crash-zoom-punch, impact variant ─────────────────────────
// The push itself is a real lens crash in engine (FOV 49→17 over 6 f, wind-back 3% before it, see capture/shots.mjs).
// Here (from CrashImpactReal): time-sampled zoom blur on the 6 push frames (an FOV change is an image scale),
// impact frame 1 f flash → 1 f afterglow → dark scrim, two shock rings, shake 14px·e^(−t/1.8) cos-phased,
// then staggered read-outs and a long hold.
const PUSH_FOV = (i: number) => {
  // mirrors capture/shots.mjs: fov(i) for i in clip frames
  const CRASH = BOSS_CRASH;
  if (i < CRASH - 6) return i >= CRASH - 14 ? mix(49, 49 * 1.03, ramp(i, CRASH - 14, 8, EASE.smooth)) : mix(52, 49, Math.min(1, i / (CRASH - 14)));
  const u = Math.pow(Math.min(1, (i - (CRASH - 6)) / 6), 3);
  return mix(49 * 1.03, 17, u);
};
const tanH = (fov: number) => Math.tan((fov * Math.PI) / 360);
export const BOSS_DEFAULTS = { eyebrow: 'Boss · every night', title: 'The Hollow|King', moves: 'Charge, Slam, Summon, Enrage', titleSize: 150, accent: C.blood };
export const BossScene: React.FC<Partial<typeof BOSS_DEFAULTS>> = (props) => {
  const { eyebrow, title, moves, titleSize, accent } = { ...BOSS_DEFAULTS, ...props };
  const moveL = moves.split(',').map((x) => x.trim()).filter(Boolean);
  const f = useCurrentFrame();
  const off = SHOTS.boss.offset!;
  const HIT = BOSS_CRASH - off; // local frame where the crash lands (= b47)
  const ci = f + off; // clip frame shown
  // zoom blur: stack copies scaled between previous and current FOV (shutter ≈ 200°)
  let layers = 1, ratio = 1;
  if (ci > BOSS_CRASH - 6 && ci <= BOSS_CRASH) {
    ratio = tanH(PUSH_FOV(ci - 0.55)) / tanH(PUSH_FOV(ci)); // >1: how much bigger "now" is than a moment ago
    layers = Math.max(1, Math.min(24, Math.ceil((ratio - 1) * 960 / 10)));
  }
  const t = f - HIT;
  const env = t >= 0 ? 14 * Math.exp(-t / 1.8) : 0;
  const sx = env > 0.15 ? env * 0.55 * Math.sin(t * 2.4 + 0.6) : 0;
  const sy = env > 0.15 ? env * Math.cos(t * 2.9) : 0;
  const rot = env > 0.15 ? env * 0.025 * Math.sin(t * 3.7 + 1.9) : 0;
  const impact = t < 0 ? 0 : t < 1 ? 0.8 : t < 2 ? 0.22 : 0;
  const scrim = t < 0 ? 0 : mix(0.75, 0.45, ramp(t, 2, 18, EASE.out));
  return (
    <AbsoluteFill style={{ background: C.ink, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${sx.toFixed(2)}px, ${sy.toFixed(2)}px) rotate(${rot.toFixed(4)}deg) scale(1.04)` }}>
        {Array.from({ length: layers }, (_, i) => {
          const s = layers > 1 ? mix(1, 1 / ratio, i / (layers - 1)) : 1;
          return (
            <AbsoluteFill key={i} style={{ opacity: 1 / (i + 1), transform: `scale(${s.toFixed(5)})` }}>
              <Footage clip="boss" offset={off} />
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>
      {/* impact: blood flash → afterglow → dark scrim that leaves the king's head lit */}
      {t >= 0 && (
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 34% 40% at 50% 48%, ${alpha(C.ink, 0)} 0%, ${alpha(C.ink, scrim * 0.55)} 55%, ${alpha(C.ink, scrim)} 100%)` }} />
      )}
      {impact > 0 && <AbsoluteFill style={{ background: alpha(C.blood, impact), mixBlendMode: 'screen' }} />}
      {t >= 0 && t < 22 && [0, 3].map((d, k) => {
        const u = ramp(f, HIT + d, 16, EASE.snappy);
        if (f < HIT + d) return null;
        const r = mix(160, k ? 520 : 760, u);
        const hx = 960 + Math.min(190, Math.max(0, t) * 27); // head drifts ≈ +27 px/f after the crash (measured 843→850)
        return <div key={k} style={{ position: 'absolute', left: hx - r, top: 520 - r * 0.62, width: r * 2, height: r * 1.24, borderRadius: '50%', border: `${k ? 2 : 4}px solid ${alpha(C.ember, (1 - u) * (k ? 0.6 : 0.95))}`, boxShadow: `0 0 24px ${alpha(C.ember, (1 - u) * 0.45)}` }} />;
      })}
      {/* read-outs: left column, staggered label → value (card 54–84 relative to HIT 46) */}
      {t >= 6 && (
        <div style={{ position: 'absolute', left: 104, top: 250, transform: `translate(${(sx * 0.4).toFixed(2)}px, ${(sy * 0.4).toFixed(2)}px)` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT.mono, fontSize: 32, letterSpacing: '0.28em', color: C.ember, opacity: ramp(t, 8, 10, EASE.out) }}>
            <span style={{ height: 3, width: mix(0, 40, ramp(t, 8, 12, EASE.snappy)), background: C.ember }} />{eyebrow.toUpperCase()}
          </div>
          <div style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: titleSize, lineHeight: 0.84, textTransform: 'uppercase', color: C.bone, marginTop: 22, textShadow: `0 4px 40px ${alpha(C.ink, 0.8)}` }}>
            {title.split('|').map((l, i) => {
              const a = ramp(t, 10 + i * 4, 12, EASE.snappy);
              return <div key={l} style={{ overflow: 'hidden', paddingTop: 8 }}><div style={{ transform: `translateY(${((1 - a) * 100).toFixed(2)}%)` }}>{l}</div></div>;
            })}
          </div>
          <div style={{ marginTop: 34, display: 'flex', gap: 22 }}>
            {moveL.map((s, i) => {
              const a = ramp(t, 22 + i * 4, 10, EASE.snappy);
              return <div key={s} style={{ fontFamily: FONT.mono, fontSize: 32, letterSpacing: '0.18em', textTransform: 'uppercase', color: i === moveL.length - 1 ? accent : C.bone, opacity: a, transform: `translateX(${((1 - a) * -20).toFixed(1)}px)`, borderTop: `2px solid ${i === moveL.length - 1 ? accent : C.line}`, paddingTop: 10 }}>{s}</div>;
            })}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ───────────────────────── S10a sunrise + HOLD UNTIL DAWN ─────────────────────────
export const SUNRISE_DEFAULTS = { text: 'Hold until dawn.', size: 170, color: C.bone };
export const SunriseScene: React.FC<Partial<typeof SUNRISE_DEFAULTS>> = (props) => {
  const { text, size, color } = { ...SUNRISE_DEFAULTS, ...props };
  const f = useCurrentFrame();
  const o = SHOTS.sunrise.from;
  const STEPS = [63.6, 64.2, 65]; // last word lands on b65
  const words = text.split(/\s+/).filter(Boolean).map((t, i, all) => ({ t, b: STEPS[Math.min(STEPS.length - 1, i - Math.max(0, all.length - STEPS.length))] ?? 63.6 + i * 0.6 }));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: 'scale(1.14)', transformOrigin: '100% 55%' }}>{/* crops the airdrop beacon off the left edge */}
        <Footage clip="sunrise" offset={SHOTS.sunrise.offset} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${alpha(C.ink, 0.15)}, ${alpha(C.ink, 0.5)})` }} />
      <AbsoluteFill style={{ display: 'grid', placeItems: 'center' }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: size, lineHeight: 0.86, textTransform: 'uppercase', color, whiteSpace: 'nowrap', textShadow: `0 6px 50px ${alpha(C.ink, 0.55)}` }}>
          {words.map((w, i) => {
            const a = ramp(f, beatF(w.b) - o, 12, EASE.snappy);
            return (
              <span key={w.t + i} style={{ display: 'inline-block', marginLeft: i ? '0.22em' : 0, overflow: 'hidden', verticalAlign: 'bottom', paddingTop: 10 }}>
                <span style={{ display: 'inline-block', transform: `translateY(${((1 - a) * 100).toFixed(2)}%)` }}>{w.t}</span>
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ───────────────────────── S10b lockup — outline-word-fill ignition on DAWN ─────────────────────────
// Card timing (local frames): wordmark 3.2→1 in 11 f from f2 (2–8 fade), dashed lines 28–46 in from the frame
// edges with mono read-outs, stroke pre-heat 44–53, POP = hard fill on a single frame (here: b70), 8 f flash,
// single shock ring 14 f, sub-lines 56–70, then hold with a 1.5% push. Wordmark = the game's real logo
// (800 weight, outlined DAWN) — see DESIGN.md deviations.
const lerpRGB = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t))).join(',')})`;
export const LOCKUP_DEFAULTS = {
  word1: 'Hollow', word2: 'Dawn', eyebrow: 'Island 7 · Quarantine zone', cta: 'Play in your browser',
  left: 'Night|1', right: 'Day|2', size: 200, accent: C.ember,
};
export const LockupScene: React.FC<Partial<typeof LOCKUP_DEFAULTS>> = (props) => {
  const { word1, word2, eyebrow, cta, left, right, size, accent } = { ...LOCKUP_DEFAULTS, ...props };
  const [lA, lB] = left.split('|'), [rA, rB] = right.split('|');
  const f = useCurrentFrame();
  const POP = LOCKUP_POP - SHOTS.lockup.from;
  const born = ramp(f, 2, 6, EASE.out);
  const wsAt = (x: number) => mix(3.2, 1, ramp(x, 2, 11, EASE.snappy));
  const ws = wsAt(f);
  const zoomBlur = Math.min(6, Math.abs(wsAt(f + 0.5) - wsAt(f - 0.5)) * 9);
  const ext = ramp(f, 28, 18, EASE.out);
  const warm = ramp(f, POP - 10, 9, EASE.swift);
  const lit = f >= POP ? 1 : 0;
  const flash = lit * (1 - ramp(f, POP, 8, EASE.out));
  const shock = ramp(f, POP, 14, EASE.out);
  const sub = (d: number) => ramp(f, POP + 2 + d, 14, EASE.snappy);
  const push = 1 + 0.015 * ramp(f, 0, SHOTS.lockup.dur, EASE.swift);
  const GREY = [150, 140, 128], HOT = [255, 196, 150], EMB = [255, 122, 60];
  const strokeC = lerpRGB(GREY.map((v, i) => mix(v, [232, 228, 216][i], 0.6)), HOT, warm);
  const lineC = lit ? lerpRGB([150, 120, 100], EMB, 0.55 + 0.45 * flash) : lerpRGB(GREY, [170, 140, 118], warm);
  const CY = 520, HALF = 662 * (size / 200); // wordmark half-width at 200 px (measured on the QA still)
  const lineEnd = 960 - HALF - 28;
  const sunUp = ramp(f, 0, SHOTS.lockup.dur, EASE.swift);
  return (
    <AbsoluteFill style={{ background: C.ink, overflow: 'hidden' }}>
      {/* the same sunrise, now a dim backplate: the dawn is literally coming up behind the name */}
      <AbsoluteFill style={{ opacity: 0.78 + 0.12 * lit, filter: 'blur(6px) saturate(1.15)', transform: 'scale(1.18)', transformOrigin: '100% 55%' }}>
        <Footage clip="sunrise" offset={SHOTS.sunrise.offset! + SHOTS.sunrise.dur} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(90% 70% at 50% ${mix(118, 104, sunUp)}%, ${alpha(C.ember, 0.3 + 0.22 * lit + 0.25 * flash)}, transparent 62%), linear-gradient(180deg, ${alpha(C.ink, 0.5 - 0.1 * lit)}, ${alpha(C.ink, 0.74 - 0.12 * lit)})` }} />
      <AbsoluteFill style={{ transform: `scale(${push.toFixed(5)})` }}>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          <line x1={0} y1={CY} x2={lineEnd * ext} y2={CY} stroke={lineC} strokeWidth={2} strokeDasharray="14 12" opacity={ext} />
          <line x1={1920} y1={CY} x2={1920 - lineEnd * ext} y2={CY} stroke={lineC} strokeWidth={2} strokeDasharray="14 12" opacity={ext} />
          <circle cx={lineEnd * ext} cy={CY} r={5} fill={lineC} opacity={ext} />
          <circle cx={1920 - lineEnd * ext} cy={CY} r={5} fill={lineC} opacity={ext} />
          {lit > 0 && shock < 1 && (
            <ellipse cx={1255} cy={CY} rx={300 + shock * 200} ry={140 + shock * 110} fill="none" stroke={alpha(C.emberHot, 0.55 * (1 - shock))} strokeWidth={2 + 10 * (1 - shock)} />
          )}
        </svg>
        {/* read-outs over the lines: NIGHT 1 (left, spent) → DAY 2 (right, ignites) */}
        <div style={{ position: 'absolute', left: 64, top: CY - 70, opacity: ext, transform: `translateX(${((1 - ext) * -30).toFixed(1)}px)`, fontFamily: FONT.mono, fontSize: 32, letterSpacing: '0.2em', color: C.dim }}>
          {lA.toUpperCase()} <span style={{ color: C.bone }}>{lB}</span>
        </div>
        <div style={{ position: 'absolute', right: 64, top: CY - 70, opacity: ext, transform: `translateX(${((1 - ext) * 30).toFixed(1)}px)`, fontFamily: FONT.mono, fontSize: 32, letterSpacing: '0.2em', color: C.dim, textAlign: 'right' }}>
          {rA.toUpperCase()} <span style={{ color: lit ? accent : C.bone, textShadow: lit && flash > 0.02 ? `0 0 ${(18 * flash).toFixed(1)}px ${alpha(accent, 0.8)}` : undefined }}>{rB}</span>
        </div>
        {/* eyebrow + CTA rise after the ignition */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: CY - 220, textAlign: 'center', opacity: sub(0), transform: `translateY(${((1 - sub(0)) * 16).toFixed(1)}px)`, fontFamily: FONT.mono, fontSize: 34, letterSpacing: '0.32em', color: C.ember }}>
          {eyebrow.toUpperCase()}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: CY + 150, display: 'flex', justifyContent: 'center', opacity: sub(3), transform: `translateY(${((1 - sub(3)) * 16).toFixed(1)}px)` }}>
          <div style={{ background: accent, color: C.ink, fontFamily: FONT.display, fontWeight: 700, fontSize: 46, letterSpacing: '0.2em', textTransform: 'uppercase', padding: '26px 52px', clipPath: CLIP }}>{cta}</div>
        </div>
        {/* the wordmark: HOLLOW solid, DAWN double layer (outline → single-frame hard fill) */}
        <div style={{
          position: 'absolute', left: 960, top: CY, fontFamily: FONT.display, fontWeight: 800, fontSize: size, lineHeight: 0.84, letterSpacing: '0.01em', textTransform: 'uppercase',
          whiteSpace: 'nowrap', opacity: born, transform: `translate(-50%, -50%) scale(${ws.toFixed(5)})`, filter: zoomBlur > 0.05 ? `blur(${(zoomBlur / ws).toFixed(2)}px)` : undefined,
        }}>
          <span style={{ color: C.bone }}>{word1}</span>{' '}
          <span style={{ position: 'relative', display: 'inline-block' }}>
            <span style={{ color: 'transparent', WebkitTextStroke: `3px ${strokeC}`, opacity: 1 - lit, filter: warm > 0.01 ? `drop-shadow(0 0 ${(10 * warm).toFixed(1)}px ${alpha('#ff9a5c', 0.5 * warm)})` : undefined }}>{word2}</span>
            <span style={{
              position: 'absolute', left: 0, top: 0, color: C.hot, opacity: lit,
              textShadow: flash > 0.01 ? `0 0 ${(14 * flash).toFixed(1)}px rgba(255,255,255,${(0.7 * flash).toFixed(3)}), 0 0 ${(60 * flash).toFixed(1)}px ${alpha(C.ember, 0.65 * flash)}` : `0 0 40px ${alpha(C.ember, 0.22)}`,
            }}>{word2}</span>
          </span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
