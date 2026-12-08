import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { z } from 'zod';
import { ABILITY_TAGS, CAPTIONS, SHOTS, SLAMS, beatF } from './timeline';
import { CaptionUnit, FlashUnit, FootageUnit, OverlayUnit } from './units';
import { AbilityScene, BossScene, DuskScene, LockupScene, OpenScene, QuadScene, SunriseScene } from './scenes';
import { SFX, SFX_MASTER } from './sfx';
import { C } from './theme';

export const promoSchema = z.object({ bgm: z.boolean() });
export type PromoProps = z.infer<typeof promoSchema>;

const S = SHOTS;
export const BGM_VOLUME = 0.74;
export const PERKS_PUSH = 0.38; // slow push on the legendary cards so they read
const At: React.FC<{ s: { from: number; dur: number }; children: React.ReactNode; name?: string }> = ({ s, children, name }) => (
  <Sequence from={s.from} durationInFrames={s.dur} name={name}>{children}</Sequence>
);

export const HollowDawnPromo: React.FC<PromoProps> = ({ bgm }) => (
  <AbsoluteFill style={{ background: C.ink }}>
    <At s={S.open} name="S1 open"><OpenScene /></At>
    <At s={S.build} name="S2 build"><FootageUnit clip="day-build" offset={S.build.offset} /></At>
    <At s={S.dusk} name="S3 dusk"><DuskScene /></At>
    <At s={S.horde} name="S4 horde"><FootageUnit clip="horde" offset={S.horde.offset} /></At>
    <At s={S.quad} name="S5 quad"><QuadScene /></At>
    <At s={S.flamer} name="S6 flamer"><FootageUnit clip="flamer" offset={S.flamer.offset} /></At>
    {ABILITY_TAGS.map((a) => {
      const s = S[a.shot];
      return <At key={a.shot} s={s} name={`S7 ${a.shot}`}><AbilityScene clip={s.clip!} offset={s.offset!} k={a.key} name={a.name} /></At>;
    })}
    <At s={S.boss} name="S8 boss"><BossScene /></At>
    <At s={S.bossFight} name="S8 boss fight"><FootageUnit clip="boss-fight" offset={S.bossFight.offset} /></At>
    <At s={S.perks} name="S9 perks"><FootageUnit clip="perks" offset={S.perks.offset} push={PERKS_PUSH} duration={S.perks.dur} /></At>
    <At s={S.dawn} name="S9 dawn"><FootageUnit clip="dawn" offset={S.dawn.offset} /></At>
    <At s={S.sunrise} name="S10 sunrise"><SunriseScene /></At>
    <At s={S.lockup} name="S10 lockup"><LockupScene /></At>

    {/* z-order matches the workbench: shots < overlays < captions < transitions */}
    <OverlayUnit />

    {/* captions over footage */}
    {CAPTIONS.map((c) => {
      const from = beatF(c.b0), dur = beatF(c.b1) - from;
      return (
        <Sequence key={c.text} from={from} durationInFrames={dur} name={`cap ${c.text}`}>
          <CaptionUnit text={c.text} eyebrow={c.eyebrow ?? ''} duration={dur} />
        </Sequence>
      );
    })}

    {/* slam #3: dawn flash straddles the b63 cut (shot-transitions A) */}
    <Sequence from={SLAMS.dawn - 5} durationInFrames={12} name="flash b63"><FlashUnit duration={12} /></Sequence>


    {/* music: bgm-cut.wav = the track cut sample-exact at MUSIC_START_FRAME, fades baked (analysis/make-bgm.py) */}
    {bgm && (
      <Audio src={staticFile('audio/bgm-cut.wav')} volume={BGM_VOLUME} />
    )}
    {SFX.map((s, i) => (
      <Sequence key={i} from={s.from} durationInFrames={s.dur ?? 150} name={`sfx ${s.note}`}>
        <Audio src={staticFile(`audio/sfx/${s.src}`)} volume={s.volume * SFX_MASTER} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
