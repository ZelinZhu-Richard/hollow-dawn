# Bake public/audio/bgm-cut.wav: the BGM cut sample-exact at film frame 0 (= MUSIC_START_FRAME of the track),
# length = film DURATION, 8 f fade-in / 40 f fade-out, and a short −5 dB duck under the three slams so the hits
# read as the loudest moments without clipping. Re-run after any timeline change:
#   npx esbuild analysis/dump.ts --bundle --format=esm --platform=node | node --input-type=module > analysis/timeline.json
#   uv run --with numpy python analysis/make-bgm.py
import json, subprocess, numpy as np
tl = json.load(open('analysis/timeline.json')); dur = tl['DURATION']; sr = 44100; MUSIC_START_FRAME = 149
B = tl['beats']; S = tl['SHOTS']
slams = [B['23'], B['47'], S['dawn']['from'] + 62]
raw = subprocess.run(['ffmpeg','-v','error','-i','public/audio/bgm.mp3','-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout
y = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
start = MUSIC_START_FRAME * sr // 30; n = dur * sr // 30
y = y[start:start + n]
t = np.arange(n) / sr * 30  # film frames
g = np.ones(n)
fi, fo = 8, 40
g *= np.clip(t / fi, 0, 1) * np.clip((dur - t) / fo, 0, 1)
duck = np.ones(n); depth = 10 ** (-5 / 20)
for s in slams:  # 3 f in, hold 10 f, 14 f release
    env = np.interp(t, [s - 3, s, s + 10, s + 24], [1, depth, depth, 1], left=1, right=1)
    duck = np.minimum(duck, env)
y *= (g * duck)[:, None]
pcm = (np.clip(y, -1, 1) * 32767).astype('<i2').tobytes()
subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(sr),'-ac','2','-i','-','public/audio/bgm-cut.wav'], input=pcm, check=True)
print('bgm-cut.wav: start sample', start, 'samples', n, 'ducks at', slams)
