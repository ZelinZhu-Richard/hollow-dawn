# HOLLOW DAWN — promo trailer design spec

Mode: **autonomous free creation** (video-shotcraft `references/pipeline.md`). User constraints: ~45 s, 16:9 1920×1080 @ 30 fps, bundled BGM, beat-synced, deliver with-BGM + no-BGM versions.

## 0. Product brief

| | |
|---|---|
| Product | HOLLOW DAWN — third-person zombie night-survival game, three.js, runs in the browser, every model and sound generated in code |
| Loop | Scavenge and build by day → horde out of the treeline at night → hold until dawn → repeat with less |
| Audience | Players browsing a game page / social feed; trailer must read with sound off (captions) and on (beat + foley) |
| Core promise | "Hold until dawn." Night is the threat, dawn is the payoff |
| Must show | day scavenge + building · nightfall · the horde (walker/runner/brute/spitter) · arsenal (shotgun, rifle, SMG, Gatling airdrop, flamethrower) · abilities (Slipstream dash, ground slam, frag, Sunflare) · boss The Hollow King · perks · Dawnbreaker ultimate · sunrise · title |
| Data | No sensitive data: all in-game, procedural. HUD numbers are real gameplay values |

### Requirement → execution

| Requirement | Effect on this film |
|---|---|
| Autonomous | Agent decides and records; no stage gates |
| 45 s / 16:9 | 1920×1080@30; music window b6.5→b73.5 of the track ≈ 46.5 s |
| Bundled BGM | `g-eazy-nba-type.mp3` (Arulo, Mixkit free licence) — darkest, half-time 86.67 BPM; others are 122–130 BPM house (wrong mood) |
| Beat sync | All shot boundaries on `beatF(n)`; ≤3 whole-frame slams on strongest hits |
| Real footage | Frame-exact headless capture of the real game (virtual clock, seeded RNG, GPU/Metal), no mock UI |
| Two deliverables | `bgm` inputProp → `hollow-dawn-promo.mp4` / `hollow-dawn-promo-nobgm.mp4` |

## 1. Direction — "Hold until dawn"

Chosen over (b) "arcade highlight reel" (too light for a survival-horror tone) and (c) "found-footage quarantine log" (hides the game's clean low-poly look). Night-blue cold first two thirds, ember warmth arrives only with fire and with dawn: colour itself tells the story.

**Tokens (from `workspace/index.html`, reused verbatim):**
- Colour: ink `#070a14`, night `#0b1020`, ember `#ff7a3c` (hover `#ffa06e`), bone `#e8e4d8`, dim `rgba(232,228,216,.55)`, toxic `#9be564`, blood `#d2323f`, steel `#8d99ae`, line `rgba(232,228,216,.16)`, panel `rgba(8,11,22,.62)`.
- Type: display = "Avenir Next Condensed" 800 uppercase, leading .84, tracking .01em; outline word = transparent fill + bone stroke (the logo's "DAWN"); mono = "SF Mono"/Menlo, eyebrows 0.32em tracking in ember.
- Shape: clipped corner `polygon(0 0,100% 0,100% 68%,94% 100%,0 100%)` (the Drop-in button) and the HUD's 1px bone/16% hairlines, ember left rule.
- Light: ACES + bloom already in the footage; overlays add no extra glow except the one Dawn ignition.

**Motion tokens:** preset 活力大胆 (games) tuned toward "serious": entrances 14–18 f, `bezier(0.16,1,0.3,1)`; overshoot only on the slam entrances (1.08); no squash. Text cards slow and heavy (hold ≥ 30 f). Three words: *heavy, tense, sudden*.

**Readability (Q11):** captions 60 px condensed 800 bone on a soft ink scrim; aux mono ≥ 32 px; CTA ≥ 44 px.

Styleframe: `styleframe/index.html` → `styleframe/*.png`.

## 2. Feature → shot map

| Feature | Shot | Grammar / card |
|---|---|---|
| Island, day | S1 | in-engine crane rise (director camera) + mono eyebrow type-on |
| Scavenge + build | S2 | gameplay, HUD on, caption |
| Nightfall | S3 | in-engine timelapse + title card text |
| Horde | S4 | low-angle push on treeline (director camera); drop slam #1 |
| Arsenal + airdrop Gatling | S5 | **quad-split-parallel-scenes** (only density montage) |
| Flamethrower | S6 | hero gameplay clip, HUD on |
| Abilities | S7 | 4 hard cuts on beats with HUD-style ability label (custom, game-native: key badge + name, from the game's ability tiles) |
| The Hollow King | S8 | **crash-zoom-punch** (impact/撞停 variant; zoom done as a real lens FOV crash in engine) — slam #2 |
| Perks | S9a | gameplay, legendary perk picker |
| Dawnbreaker | S9b | wide director shot of the strike; white flash cut — slam #3 |
| Dawn + title | S10 | **tension-camera-moves B (pull-back)** in engine → lockup with **outline-word-fill** ignition on "DAWN" |
| Seams | — | **shot-transitions** A flash-cut only at slam #3; elsewhere hard cuts on beats (trailer grammar) |

Deviations recorded:
- outline-word-fill: the game's own wordmark is 800-weight with an outlined "DAWN"; we keep the real logo (brand asset) instead of the card's 500 weight, and drop the dashed circle (a two-word lockup would cross it — the card's own pitfall). Kept: 3.2→1 shrink in 11 f, horizontal dashed lines with mono read-outs, stroke pre-heat, **single-frame hard fill**, 8 f flash, single shock ring.
- S1 (sound): rule S1 bans "game-pack" timbres for product promos. This *is* a game trailer, so in-world foley (guns, roars, explosions) is the S4 "real object sound" of what's on screen; cinematic whoosh/riser/impact carry the edit.

## 3. Storyboard (music beats; `beatF(n)` = frame of beat n in film time)

Grid: BPM 86.668, T = 0.69230 s, beat0 = 0.4822 s (`analysis/beat_data.json`). Phrase downbeats b23/31/39/47/55/63; snare+hat crash on b22/30/38/46/54/62. Full energy b22–b63, breakdown from b64. Film t=0 ↔ music t = beat 6.5. Strongest hits used for slams: b23 (drop), b47, b63 (spacing 24 / 16).

| # | Beats | Footage | Key motion | Text | SFX |
|---|---|---|---|---|---|
| S1 | 6.5–15 | `day-crane` HUD off | crane rise over Harrow Farm | caption "SCOUT THE ISLAND BY DAY." with eyebrow "ISLAND 7 · QUARANTINE ZONE" b10.5 | day bed (field wind + birds) |
| S2 | 15–19 | `day-build` HUD on | turret, then sun lamp placed | "BUILD BEFORE DARK." | build thunk |
| S3 | 19–23 | `dusk` HUD off | sun sinks in 2.8 s | card "WHEN THE SUN GOES DOWN" | riser into b23 |
| S4 | 23–31 | `horde` HUD off | b23 hard cut (slam #1 bass hit, frame unchanged — no flash), slow low push on eyes in the treeline | "THEY COME OUT OF THE TREELINE." | groans, impact |
| S5 | 31–35 | quad: shotgun / rifle / SMG / Gatling | four panels present on b31, footage opens staggered 0/4/9/13, tags 6/11/16/21, type labels 27/33/49/56, TR punch-in 37–47 | weapon tags + type labels (no caption: the tags are the copy) | gunfire, one per open |
| S6 | 35–39 | `flamer` HUD on | hero | "BURN THROUGH THE NIGHT." (eyebrow CINDERMAW PROJECTOR) | flame |
| S7 | 39–45 | `dash`, `slam`, `frag`, `flare` | cut every 1.5 beats (b39/40.5/42/43.5) | ability tag (key + name) | whoosh/impact/explosion |
| S8 | 45–51 | `boss` HUD off (wide from b45, crash lands b47) | crash zoom on b47 + impact shake | "THE HOLLOW KING" | roar, impact |
| S8b | 51–55 | `boss-fight` HUD on | boss slam shockwave | "TAKE HIM DOWN BEFORE SUNRISE." | boom |
| S9 | 55–63 | `perks` (b55–59, slow push 1→1.38) → `dawn` (b59–63, blast on b62) | perk cards; strike beam; b63 flash cut | "PICK YOUR PERKS." / eyebrow "X · DAWNBREAKER" + "CALL DOWN THE SUN." | chime / riser → hit |
| S10 | 63–74 | `sunrise` HUD off → lockup over the dimmed sunrise | crane-out; lockup starts b67.4, DAWN hard-fills on b70 (frame 1321), eyebrow + CTA rise after, hold to the end | "HOLD UNTIL DAWN." → HOLLOW DAWN · "PLAY IN YOUR BROWSER" | dawn bed, rush-in whoosh, metal hit + low on ignite, shimmer tail |

## As built (after the independent review)

Film: 1404 frames (46.8 s). Cuts measured on the rendered BGM stem: max error 0.78 f (≤3 f pass). Mix: −16.5 LUFS integrated, −1.2 dBTP;
no-BGM version −19.3 LUFS, −2.7 dBTP, no silent stretch after the 5-frame fade-in. Output AAC offset +1.29 f measured and compensated.

Audio: ambience beds (day / night / dawn) under everything so the no-BGM cut is never silent; BGM ducks −5 dB for ~1 s under the
three slams (b23, b47, Dawnbreaker blast) so the crash impact is the loudest moment of the film without clipping. All SFX CC0 (see
public/audio/sfx/FREESOUND-CREDITS.md); derived files (trims, beds) recorded in audio-manifest.json. Music: "G Eazy NBA type" by Arulo
(Mixkit Stock Music Free License) — not committed; copy from the skill's assets/audio/bgm/g-eazy-nba-type.mp3 to public/audio/bgm.mp3
and run analysis/make-bgm.py.

Further recorded deviations:
- tension-camera-moves B: used as an in-engine crane pull-back with the tagline landing on it; no sibling-by-sibling isolation
  (there are no sibling elements in a game world) and no 40 f stillness — the stillness moves to the lockup hold (R1).
- quad-split: no brightness checkerboard of contrasting colours (all four cells are night footage); instead night/steel panel tones
  and two mirrored cells to separate four takes of one farmyard.
- Q8 (outro as energy peak): deliberately inverted. The film's peak is the Dawnbreaker slam at b62–b63; the lockup sits in the
  track's breakdown (from b64) as the calm after the night, which is the game's own promise. Ignition on b70 is its single accent.
- Scavenging is not filmed as an action (loot markers are visible in S1/S2); the S1 caption says "scout" to match the aerial.
- Spitters are spawned in the horde shots but are not individually identifiable at trailer distance.
