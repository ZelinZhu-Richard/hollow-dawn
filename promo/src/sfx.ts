// Central SFX table (sound-design §4). All sounds: Freesound CC0 previews in public/audio/sfx
// (audio-manifest.json / FREESOUND-CREDITS.md; *-tNN.wav = derived, attack trimmed to the head). Each cue lands the sound's measured attack on the
// picture event:  from = target − (onset − trim) − OUTPUT_AUDIO_OFFSET_F   (frames; analysis/onset.py)
import { SHOTS, LOCKUP_POP, SLAMS } from './timeline';

export type Sfx = { from: number; src: string; volume: number; dur?: number; trim?: number; note: string };

// Measured after render by cross-correlating sharp SFX against the rendered track (sound-design §4.6).
export const SFX_MASTER = 0.78; // headroom under the BGM bed (true peak target ≤ −1 dBTP)
export const OUTPUT_AUDIO_OFFSET_F = 1.29; // same pipeline measurement as timeline.ts OUTPUT_AUDIO_OFFSET_SEC
// attack onset (first 10 ms window within 12 dB of the file's max), frames @30 fps
const ONSET: Record<string, number> = {
  'fs-563010-t20.wav': 3.7, 'fs-258195-t30.wav': 6.9 /* boom */, 'fs-476083.mp3': 0.6, 'fs-804682-t18.wav': 2.7, 'fs-757581.mp3': 66.3,
  'fs-755972.mp3': 8.4, 'fs-181889.mp3': 48.0, 'fs-859482.mp3': 68.4, 'fs-504626.mp3': 12.6, 'fs-640204.mp3': 5.7,
  'fs-196722.mp3': 19.2, 'fs-360607.mp3': 3.3, 'fs-98331.mp3': 0, 'fs-473846.mp3': 0, 'fs-418431.mp3': 8.4,
  'fs-459884.mp3': 0, 'fs-260554.mp3': 3.3, 'fs-19307.mp3': 5.1, 'fs-389590.mp3': 2.1, 'fs-682150.mp3': 0.3,
  'fs-524306.mp3': 2.1, 'fs-879797.mp3': 0, 'fs-844398.mp3': 3, 'fs-879272.mp3': 0,
};
const cue = (target: number, src: string, volume: number, note: string, o: { trim?: number; dur?: number } = {}): Sfx => ({
  from: Math.max(0, Math.round(target - Math.max(0, (ONSET[src] ?? 0) - (o.trim ?? 0)) - OUTPUT_AUDIO_OFFSET_F)),
  src, volume, note, trim: o.trim, dur: o.dur,
});
const S = SHOTS;

export const SFX: Sfx[] = [
  // S2 build: turret lands (clip f24 → local 14), lamp (clip f78 → local 68)
  cue(S.build.from + 14, 'fs-640204.mp3', 0.5, 'turret set down — heavy metal thud'),
  cue(S.build.from + 68, 'fs-682150.mp3', 0.4, 'sun lamp planted — metal clank'),
  // S3 → S4: riser peaks on the drop, impact on b23 (slam #1)
  cue(SLAMS.drop, 'fs-859482.mp3', 0.42, 'dusk riser into the drop'),
  cue(SLAMS.drop, 'fs-755972.mp3', 0.48, 'b23 drop — the night arrives'),
  cue(S.horde.from + 8, 'fs-196722.mp3', 0.55, 'horde groans', { dur: 140 }),
  // S5 quad: one shot per quadrant open (0 / 4 / 9 / 13), short windows so they don't smear
  cue(S.quad.from + 0, 'fs-473846.mp3', 0.45, 'Brakeman 12 shotgun', { dur: 40 }),
  cue(S.quad.from + 4, 'fs-360607.mp3', 0.22, 'Kestrel AR burst', { dur: 30 }),
  cue(S.quad.from + 9, 'fs-418431.mp3', 0.22, 'Vesper SMG burst', { dur: 28 }),
  cue(S.quad.from + 13, 'fs-98331.mp3', 0.25, 'Hurricane gatling spin-up', { dur: 60 }),
  // S6 flamethrower
  cue(S.flamer.from, 'fs-459884.mp3', 0.45, 'Cindermaw projector roar', { dur: 70 }),
  cue(S.flamer.from + 30, 'fs-260554.mp3', 0.3, 'fire whoosh', { dur: 60 }),
  // S7 abilities (dash clip f40 → local 4; slam clip f32 → local 18; frag clip f52 → local 18; flare ignites ~local 16)
  cue(S.dash.from + 4, 'fs-19307.mp3', 0.55, 'Slipstream dash whoosh'),
  cue(S.slam.from + 18, 'fs-504626.mp3', 0.7, 'ground slam body hit'),
  cue(S.slam.from + 18, 'fs-879272.mp3', 0.5, 'ground slam low thud'),
  cue(S.frag.from + 18, 'fs-563010-t20.wav', 0.6, 'frag explosion', { dur: 60 }),
  cue(S.flare.from + 2, 'fs-524306.mp3', 0.6, 'Sunflare struck'),
  cue(S.flare.from + 16, 'fs-260554.mp3', 0.35, 'Sunflare catches', { dur: 40 }),
  // S8 crash (slam #2): reversed breath sucks in to the hit, plasma impact on b47, roar swells under the read-outs
  cue(SLAMS.crash, 'fs-181889.mp3', 0.2, 'suck-in to the crash zoom'),
  cue(SLAMS.crash, 'fs-804682-t18.wav', 0.22, 'crash zoom impact on b47'),
  cue(SLAMS.crash + 3, 'fs-476083.mp3', 0.22, 'the Hollow King roars', { dur: 110 }),
  // boss fight: slam shockwave (clip f~85 → local 55)
  cue(S.bossFight.from + 55, 'fs-258195-t30.wav', 0.6, 'boss ground slam', { dur: 50 }),
  // S9 perks open (clip f9 → local 5)
  cue(S.perks.from + 5, 'fs-879797.mp3', 0.7, 'legendary picker chime'),
  // Dawnbreaker: riser-hit lands on the blast (clip f72 → local 62 ≈ b62), deep boom under it
  cue(S.dawn.from + 62, 'fs-757581.mp3', 0.32, 'Dawnbreaker riser → hit'),
  cue(S.dawn.from + 62, 'fs-258195-t30.wav', 0.32, 'Dawnbreaker blast', { dur: 60 }),
  // S10 lockup: wordmark shrinks in, DAWN ignites on b70 (impact + low), shimmer tail
  cue(S.lockup.from + 6, 'fs-389590.mp3', 0.8, 'wordmark rush-in'),
  cue(LOCKUP_POP, 'fs-640204.mp3', 0.6, 'DAWN ignites — metal hit'),
  cue(LOCKUP_POP, 'fs-879272.mp3', 0.55, 'DAWN ignites — low'),
  cue(LOCKUP_POP + 4, 'fs-844398.mp3', 1.0, 'dawn shimmer tail'),
];
