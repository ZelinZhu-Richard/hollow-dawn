// Single source of truth for the cut. Everything (shots, captions, SFX, flashes) is written in music beats.
// Grid from analysis/beat_data.json (librosa least-squares fit on the percussive part):
//   BPM 86.668 · T = 0.69230 s · beat 0 at 0.4822 s · residual ±17 ms · drift 0.
export const FPS = 30;
export const W = 1920;
export const H = 1080;

export const SOURCE_BEAT0 = 0.4822; // seconds, source analysis truth (never mixed with render offsets)
export const BEAT_INT = 0.6923; // seconds per beat
export const OUTPUT_AUDIO_OFFSET_SEC = 1.29 / 30; // measured 2026-12-08: Remotion 4.0.484 + AAC 48 kHz mp4, 4 SFX probes all +1.29 f (sound-design §4.6)
// film frame 0 = this music time (a whole frame, so the BGM trim is exact). ≈ beat 6.47
export const MUSIC_START_FRAME = 149;
export const MUSIC_START_SEC = MUSIC_START_FRAME / FPS;

/** beat n → film seconds */
export const beatT = (n: number) => SOURCE_BEAT0 + n * BEAT_INT - MUSIC_START_SEC + OUTPUT_AUDIO_OFFSET_SEC;
/** beat n → nearest film frame */
export const beatF = (n: number) => Math.round(beatT(n) * FPS);

export type Shot = {
  id: string;
  from: number; // film frame
  dur: number;
  clip?: string; // public/footage/<clip>.mp4
  offset?: number; // first clip frame used
  beat: number; // designed start beat (audit trail for the post-render beat check)
};
const shot = (id: string, b0: number, b1: number, clip?: string, offset = 0): Shot => {
  const from = b0 <= 6.5 ? 0 : beatF(b0);
  return { id, from, dur: beatF(b1) - from, clip, offset, beat: b0 };
};

// Crash zoom lands on clip frame BOSS_CRASH (capture/shots.mjs CRASH); film lands it on b47.
export const BOSS_CRASH = 46;
export const END_BEAT = 74;

export const SHOTS = {
  open: shot('open', 6.5, 15, 'day-crane', 30),
  build: shot('build', 15, 19, 'day-build', 10),
  dusk: shot('dusk', 19, 23, 'dusk', 22),
  horde: shot('horde', 23, 31, 'horde', 12),
  quad: shot('quad', 31, 35),
  flamer: shot('flamer', 35, 39, 'flamer', 6),
  dash: shot('dash', 39, 40.5, 'dash', 36),
  slam: shot('slam', 40.5, 42, 'slam', 14),
  frag: shot('frag', 42, 43.5, 'frag', 34),
  flare: shot('flare', 43.5, 45, 'flare', 2),
  boss: shot('boss', 45, 51, 'boss', BOSS_CRASH - (beatF(47) - beatF(45))),
  bossFight: shot('bossFight', 51, 55, 'boss-fight', 30),
  perks: shot('perks', 55, 59, 'perks', 4),
  dawn: shot('dawn', 59, 63, 'dawn', 10),
  sunrise: shot('sunrise', 63, 67.4, 'sunrise', 40),
  lockup: shot('lockup', 67.4, END_BEAT),
} satisfies Record<string, Shot>;

export const DURATION = SHOTS.lockup.from + SHOTS.lockup.dur;

// quad-split quadrants (clip + first frame), staggered opens are inside the scene
export const QUADS = [
  { clip: 'shotgun', offset: 14, name: 'BRAKEMAN 12', kind: 'SHOTGUN' },
  { clip: 'rifle', offset: 50, name: 'KESTREL AR', kind: 'RIFLE' },
  { clip: 'smg', offset: 30, name: 'VESPER SMG', kind: 'SMG' },
  { clip: 'gatling', offset: 44, name: 'HURRICANE', kind: 'AIRDROP' },
];

// Captions (Q11: 64 px display, bone on ink scrim). from/to are beats.
export const CAPTIONS: { text: string; b0: number; b1: number; eyebrow?: string }[] = [
  { text: 'Scout the island by day.', b0: 10.5, b1: 15, eyebrow: 'Island 7 · Quarantine zone' },
  { text: 'Build before dark.', b0: 15.4, b1: 19 },
  { text: 'They come out of the treeline.', b0: 24.5, b1: 31 },
  { text: 'Burn through the night.', b0: 35.4, b1: 39, eyebrow: 'Cindermaw projector' },
  { text: 'Take him down before sunrise.', b0: 51.4, b1: 55 },
  { text: 'Pick your perks.', b0: 55.6, b1: 59 },
  { text: 'Call down the sun.', b0: 59.4, b1: 63, eyebrow: 'X · Dawnbreaker' },
];

// Ability tags for the beat-cut run (key + name, the game's own ability tile language)
export const ABILITY_TAGS = [
  { shot: 'dash', key: 'Q', name: 'Slipstream' },
  { shot: 'slam', key: 'C', name: 'Ground slam' },
  { shot: 'frag', key: 'G', name: 'Frag' },
  { shot: 'flare', key: 'E', name: 'Sunflare' },
] as const;

// Whole-frame impacts (R4: ≤3, strongest hits, ≥16 beats apart): b23 drop · b47 crash · b63 flash
export const SLAMS = { drop: beatF(23), crash: beatF(47), dawn: beatF(63) };
export const LOCKUP_POP = beatF(70); // DAWN ignites (hard fill) on the b70 snare/hat crash
