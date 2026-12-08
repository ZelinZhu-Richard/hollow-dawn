# HOLLOW DAWN — promo trailer

46.8 s, 1920×1080 @ 30 fps, Remotion 4. Design record: [DESIGN.md](DESIGN.md).

## Rebuild

```bash
cd promo && npm install
# 1. footage (not committed, ~120 MB): serve the game, then capture every shot frame-exact (~10 min, uses the GPU)
python3 -m http.server 5173 --directory ../workspace &
node capture/shots.mjs all                      # → public/footage/*.mp4   (PREVIEW=1 for 4 stills per shot)
# 2. music (Mixkit licence, not committed): copy the bundled track, then bake the cut + ducks
cp ~/.claude/skills/video-shotcraft/assets/audio/bgm/g-eazy-nba-type.mp3 public/audio/bgm.mp3
npx esbuild analysis/dump.ts --bundle --format=esm --platform=node | node --input-type=module > analysis/timeline.json
uv run --with numpy python analysis/make-bgm.py && uv run --with numpy python analysis/make-beds.py
# 3. render both versions
npm run render && npm run render:nobgm
```

Checks: `analysis/beatcheck.py <bgm.mp4> <nobgm.mp4>` (cut error vs the rendered beat grid), `analysis/peaks.py`, `analysis/xcorr.py`.
Sound credits: `public/audio/sfx/FREESOUND-CREDITS.md` (all CC0).
