// Workbench manifest — how the film decomposes into editable clips (video-shotcraft references/workbench.md).
// Every table is imported from the same source Main.tsx renders from (timeline.ts / sfx.ts / scene *_DEFAULTS),
// so an untouched import renders the original film. Copy, sizes and colours are editable; motion timing
// (beat cues, eases, camera keys, the crash-zoom curve) is deliberately not exposed.
import type { FC } from 'react';
import { ABILITY_TAGS, CAPTIONS, DURATION, FPS, H, SHOTS, SLAMS, W, beatF } from './timeline';
import { SFX, SFX_MASTER } from './sfx';
import { BGM_VOLUME, HollowDawnPromo, PERKS_PUSH } from './Main';
import { C } from './theme';
import {
  AbilityScene, BOSS_DEFAULTS, BossScene, DUSK_DEFAULTS, DuskScene, LOCKUP_DEFAULTS, LockupScene, OpenScene,
  QUAD_DEFAULTS, QuadScene, SUNRISE_DEFAULTS, SunriseScene,
} from './scenes';
import { CaptionUnit, FlashUnit, FootageUnit, OVERLAY_DEFAULTS, OverlayUnit } from './units';

type Field = Record<string, unknown> & { type: string; key: string; label: string; default: unknown };
const text = (key: string, label: string, def: string): Field => ({ type: 'text', key, label, default: def });
const textarea = (key: string, label: string, def: string): Field => ({ type: 'textarea', key, label, default: def });
const color = (key: string, label: string, def: string): Field => ({ type: 'color', key, label, default: def });
const px = (key: string, label: string, def: number, min: number, max: number): Field => ({ type: 'slider', key, label, default: def, min, max, step: 1, unit: 'px' });
const num = (key: string, label: string, def: number, min: number, max: number, step: number): Field => ({ type: 'slider', key, label, default: def, min, max, step });

const C_ = (c: unknown) => c as FC<Record<string, unknown>>;
const S = SHOTS;
const footage = (id: keyof typeof SHOTS, label: string) => ({
  id, label, from: S[id].from, duration: S[id].dur, component: C_(FootageUnit),
  props: { clip: S[id].clip, offset: S[id].offset }, cardId: 'footage', cardName: 'Gameplay footage',
});

export const WORKBENCH = {
  name: 'HOLLOW DAWN · trailer',
  fps: FPS, width: W, height: H,
  total: DURATION,
  background: C.ink,
  shots: [
    { id: 'open', label: 'S1 crane over Harrow Farm', from: S.open.from, duration: S.open.dur, component: C_(OpenScene) },
    footage('build', 'S2 build before dark'),
    { id: 'dusk', label: 'S3 when the sun goes down', from: S.dusk.from, duration: S.dusk.dur, component: C_(DuskScene),
      props: { ...DUSK_DEFAULTS },
      schema: [text('line1', 'Line 1 (solid)', DUSK_DEFAULTS.line1), text('line2', 'Line 2 (outlined)', DUSK_DEFAULTS.line2), px('size', 'Size', DUSK_DEFAULTS.size, 120, 240), color('color', 'Colour', DUSK_DEFAULTS.color)] },
    footage('horde', 'S4 horde from the treeline'),
    { id: 'quad', label: 'S5 arsenal quad split', from: S.quad.from, duration: S.quad.dur, component: C_(QuadScene),
      props: { ...QUAD_DEFAULTS },
      schema: [textarea('tags', 'Weapon tags (one per line, TL/TR/BL/BR)', QUAD_DEFAULTS.tags), textarea('kinds', 'Corner labels', QUAD_DEFAULTS.kinds)] },
    footage('flamer', 'S6 flamethrower'),
    ...ABILITY_TAGS.map((a) => ({
      id: a.shot, label: `S7 ${a.name}`, from: S[a.shot].from, duration: S[a.shot].dur, component: C_(AbilityScene),
      props: { clip: S[a.shot].clip, offset: S[a.shot].offset, k: a.key, name: a.name, size: 60 },
      schema: [text('k', 'Key', a.key), text('name', 'Ability', a.name), px('size', 'Tag size', 60, 36, 90)],
      cardId: 'ability', cardName: 'Ability beat-cut',
    })),
    { id: 'boss', label: 'S8 the Hollow King (crash zoom)', from: S.boss.from, duration: S.boss.dur, component: C_(BossScene),
      props: { ...BOSS_DEFAULTS },
      schema: [text('eyebrow', 'Eyebrow', BOSS_DEFAULTS.eyebrow), text('title', 'Title (| = line break)', BOSS_DEFAULTS.title), text('moves', 'Moves (comma list)', BOSS_DEFAULTS.moves), px('titleSize', 'Title size', BOSS_DEFAULTS.titleSize, 100, 200), color('accent', 'Last move colour', BOSS_DEFAULTS.accent)] },
    footage('bossFight', 'S8 boss fight'),
    { ...footage('perks', 'S9 legendary perks'), props: { clip: S.perks.clip, offset: S.perks.offset, push: PERKS_PUSH, duration: S.perks.dur }, durationProp: 'duration',
      schema: [num('push', 'Push-in', PERKS_PUSH, 0, 0.8, 0.01)] },
    footage('dawn', 'S9 Dawnbreaker'),
    { id: 'sunrise', label: 'S10 hold until dawn', from: S.sunrise.from, duration: S.sunrise.dur, component: C_(SunriseScene),
      props: { ...SUNRISE_DEFAULTS },
      schema: [text('text', 'Line', SUNRISE_DEFAULTS.text), px('size', 'Size', SUNRISE_DEFAULTS.size, 120, 220), color('color', 'Colour', SUNRISE_DEFAULTS.color)] },
    { id: 'lockup', label: 'S10 HOLLOW DAWN lockup', from: S.lockup.from, duration: S.lockup.dur, component: C_(LockupScene),
      props: { ...LOCKUP_DEFAULTS },
      schema: [
        text('word1', 'Word 1 (solid)', LOCKUP_DEFAULTS.word1), text('word2', 'Word 2 (ignites)', LOCKUP_DEFAULTS.word2),
        text('eyebrow', 'Eyebrow', LOCKUP_DEFAULTS.eyebrow), text('cta', 'Button', LOCKUP_DEFAULTS.cta),
        text('left', 'Left read-out (label|value)', LOCKUP_DEFAULTS.left), text('right', 'Right read-out (label|value)', LOCKUP_DEFAULTS.right),
        px('size', 'Wordmark size', LOCKUP_DEFAULTS.size, 150, 230), color('accent', 'Accent', LOCKUP_DEFAULTS.accent),
      ] },
  ],
  transitions: [
    { id: 'flash-b63', label: 'Dawn flash (b63)', from: SLAMS.dawn - 5, duration: 12, component: C_(FlashUnit), props: { duration: 12 }, durationProp: 'duration' },
  ],
  captions: CAPTIONS.map((c, i) => {
    const from = beatF(c.b0), duration = beatF(c.b1) - from;
    return {
      id: `cap${i + 1}`, label: c.text, from, duration, component: C_(CaptionUnit),
      props: { text: c.text, eyebrow: c.eyebrow ?? '' }, durationProp: 'duration',
      schema: [text('text', 'Caption', c.text), text('eyebrow', 'Eyebrow', c.eyebrow ?? '')],
      cardId: 'caption', cardName: 'Caption',
    };
  }),
  overlays: [
    { id: 'grade', label: 'Vignette + grain', from: 0, duration: DURATION, component: C_(OverlayUnit), props: { ...OVERLAY_DEFAULTS },
      schema: [num('vignette', 'Vignette', OVERLAY_DEFAULTS.vignette, 0, 0.8, 0.01), num('grain', 'Grain', OVERLAY_DEFAULTS.grain, 0, 0.2, 0.01)] },
  ],
  sfx: SFX.map((s) => ({ from: s.from, duration: s.dur ?? 150, src: `audio/sfx/${s.src}`, volume: s.volume * SFX_MASTER, label: s.note })),
  bgm: [{ from: 0, duration: DURATION, src: 'audio/bgm-cut.wav', volume: BGM_VOLUME, label: 'G Eazy NBA type — Arulo (Mixkit)' }],
  order: ['transitions', 'captions', 'overlays'] as ('transitions' | 'captions' | 'overlays')[],
  original: C_(HollowDawnPromo),
};
