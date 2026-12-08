# Bake ambience beds (derived from CC0 Freesound previews): exact length, 15 f fades, RMS normalised to -30 dBFS.
#   bed-day.wav   ← fs-523374 (open field: wind + birdsong)   film 0 → dusk end
#   bed-night.wav ← fs-746365 (summer evening crickets)        horde → dawn cut
#   bed-dawn.wav  ← fs-523378 (woods at morning: birds, wind)  sunrise → end
import json, subprocess, numpy as np, hashlib, datetime
tl = json.load(open('analysis/timeline.json')); S = tl['SHOTS']; D = tl['DURATION']
beds = [('bed-day.wav', 'fs-523374.mp3', 0, S['horde']['from']),
        ('bed-night.wav', 'fs-746365.mp3', S['horde']['from'] - 8, S['sunrise']['from'] + 10),
        ('bed-dawn.wav', 'fs-523378.mp3', S['sunrise']['from'] - 6, D)]
sr = 48000; out = {}
for name, src, a, b in beds:
    raw = subprocess.run(['ffmpeg','-v','error','-i',f'public/audio/sfx/{src}','-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout
    y = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    n = int((b - a) / 30 * sr); y = y[:n]
    assert len(y) == n, (name, len(y), n)
    rms = np.sqrt((y ** 2).mean()); y *= 10 ** (-30 / 20) / rms
    f = int(15 / 30 * sr); ramp = np.linspace(0, 1, f)[:, None]; y[:f] *= ramp; y[-f:] *= ramp[::-1]
    y = np.clip(y, -1, 1)
    pcm = (y * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(sr),'-ac','2','-i','-','public/audio/sfx/' + name], input=pcm, check=True)
    out[name] = dict(src=src, from_frame=a, frames=b - a, peak_dbfs=float(round(20*np.log10(np.abs(y).max()+1e-9),2)))
    print(name, out[name])
json.dump(out, open('analysis/beds.json', 'w'), indent=1)
