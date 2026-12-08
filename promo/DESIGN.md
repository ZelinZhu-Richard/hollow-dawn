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
| S1 | 6.5–15 | `day-crane` HUD off | crane rise over Harrow Farm | eyebrow "ISLAND 7 · QUARANTINE ZONE" types in b8; caption "SCAVENGE BY DAY." b11 | wind amb, soft whoosh |
| S2 | 15–19 | `day-build` HUD on | turret placed, loot | "BUILD BEFORE DARK." | build thunk |
| S3 | 19–23 | `dusk` HUD off | sun sinks in 2.8 s | card "WHEN THE SUN GOES DOWN" | riser into b23 |
| S4 | 23–31 | `horde` HUD off | b23 hard cut (slam #1 bass hit, frame unchanged — no flash), slow low push on eyes in the treeline | "THEY COME OUT OF THE TREELINE." | groans, impact |
| S5 | 31–35 | quad: shotgun / rifle / SMG / Gatling | staggered quadrant opens, TR punch-in on b33 | weapon tags; caption "AIRDROPS. GATLINGS." | gunfire |
| S6 | 35–39 | `flamer` HUD on | hero | "BURN THROUGH THE NIGHT." | flame |
| S7 | 39–47 | `dash`, `slam`, `frag`, `flare` | cut each 2 beats | ability tag (key + name) | whoosh/impact/explosion |
| S8 | 47–55 | `boss` HUD off → `boss-fight` HUD on (b51) | crash zoom on b47 + impact shake | "THE HOLLOW KING" | roar, impact |
| S9 | 55–63 | `perks` (b55–59) → `dawn` (b59–63) | perk cards; strike beam; b63 flash cut | "PICK YOUR PERKS." / "DAWNBREAKER." | riser → impact |
| S10 | 63–73.5 | `sunrise` HUD off → stage | pull-back; lockup shrink b67, ignition b69, CTA b70, hold | "HOLD UNTIL DAWN." → HOLLOW DAWN · "PLAY IN YOUR BROWSER" | impact on ignite, sparkle tail |
