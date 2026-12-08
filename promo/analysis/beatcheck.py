# Post-render check (music-beat-sync §5): fit the grid on the rendered BGM, compare every designed cut.
import json, subprocess, sys, numpy as np, librosa
# argv: <with-bgm render> <no-bgm render>; the difference is the BGM exactly as rendered (codec + offsets included)
def L(f):
    raw = subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
a, b = L(sys.argv[1]), L(sys.argv[2]); n = min(len(a), len(b)); y = (a[:n] - b[:n]).copy(); sr = 22050
yp = librosa.effects.percussive(y, margin=2.0)
_, beats = librosa.beat.beat_track(y=yp, sr=sr, tightness=400, start_bpm=86.7, units='time')
i = np.arange(len(beats)); (T, t0), *_ = np.linalg.lstsq(np.vstack([i, np.ones_like(i)]).T, beats, rcond=None)
tl = json.load(open('analysis/timeline.json'))
grid = lambda t: t0 + np.round((t - t0) / T) * T
rows = []
for k, s in tl['SHOTS'].items():
    if s['from'] == 0: continue
    t = s['from'] / 30; fr = s['beat'] % 1  # designed fractional beat (0, .5 or .4)
    g = t0 + (np.round((t - t0) / T - fr) + fr) * T; rows.append((k, s['from'], (t - g) * 30))
err = np.array([abs(r[2]) for r in rows])
print(f"render grid: BPM={60/T:.3f} t0={t0:.4f}s")
for (k, fr, e) in rows: print(f"  {k:10s} b{tl['SHOTS'][k]['beat']:<5} cut@{fr:5d}  err={e:+.2f}f")
print(f"max |err| = {err.max():.2f}f  mean = {err.mean():.2f}f  -> {'PASS' if err.max() <= 3 else 'FAIL'} (≤3f)")
