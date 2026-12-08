import json, numpy as np, librosa
from scipy.signal import butter, sosfilt
y, sr = librosa.load('public/audio/bgm.mp3', sr=None, mono=True)
yp = librosa.effects.percussive(y, margin=2.0)
tempo, beats = librosa.beat.beat_track(y=yp, sr=sr, tightness=400, units='time')
i = np.arange(len(beats)); A = np.vstack([i, np.ones_like(i)]).T
(T, t0), *_ = np.linalg.lstsq(A, beats, rcond=None)
def band_env(lo, hi):
    sos = butter(4, [lo, hi], btype='band', fs=sr, output='sos')
    env = librosa.onset.onset_strength(y=sosfilt(sos, yp), sr=sr, hop_length=256)
    return env / env.max(), librosa.times_like(env, sr=sr, hop_length=256)
kick, tt = band_env(40, 160); snare, _ = band_env(1000, 3000); hat, _ = band_env(6000, 14000)
on_all = librosa.onset.onset_detect(y=yp, sr=sr, units='time', hop_length=256)
dur = len(y)/sr
def score(Tc, t0c):
    n = np.arange(int((dur - t0c)/Tc)); g = t0c + n*Tc
    # only score where music is loud enough
    d = np.array([np.min(np.abs(on_all - x)) for x in g])
    loud = np.array([kick[np.argmin(np.abs(tt-x))] + snare[np.argmin(np.abs(tt-x))] > 0.08 for x in g])
    m = d[loud] < 0.035
    return dict(match=float(m.mean()), mean_abs_ms=float(d[loud][m].mean()*1000), n=int(loud.sum()))
# t0 may be later than first beat: extend back
k0 = int(np.floor(t0 / T)); t0b = t0 - k0*T
cands = {'0.5x': (2*T, t0b), '1x': (T, t0b), '2x': (T/2, t0b)}
grid = {k: score(*v) for k, v in cands.items()}
res = beats - (t0 + i*T)
slope = np.polyfit(beats, res, 1)[0] * dur * 1000
print(f"BPM={60/T:.3f} T={T:.5f} t0(beat0)={t0b:.4f} resid max={np.abs(res).max()*1000:.0f}ms drift={slope:.1f}ms", grid)
nb = int((dur - t0b)/T)
rows = []
for n in range(nb):
    t = t0b + n*T; j = np.argmin(np.abs(tt - t))
    w = slice(max(0,j-3), j+4)
    rows.append(dict(n=n, t=round(t,4), kick=round(float(kick[w].max()),2), snare=round(float(snare[w].max()),2), hat=round(float(hat[w].max()),2)))
rms = librosa.feature.rms(y=y)[0]; rt = librosa.times_like(rms, sr=sr)
bar_rms = [round(float(rms[(rt>=t0b+b*4*T)&(rt<t0b+(b+1)*4*T)].mean()/rms.max()),2) for b in range(nb//4+1)]
# hits: real transients for strongest kicks
hits = []
for r in rows:
    if r['kick'] > 0.45:
        j0 = np.searchsorted(tt, r['t']-0.06); j1 = np.searchsorted(tt, r['t']+0.06)
        jj = j0 + int(np.argmax(kick[j0:j1])); hits.append(dict(t=round(float(tt[jj]),4), s=round(float(kick[jj]),2), k='kick', n=r['n']))
json.dump(dict(bpm=60/T, T=T, t0=t0b, beats=[r['t'] for r in rows], rows=rows, bar_rms=bar_rms, hits=hits, grid=grid, dur=dur), open('analysis/beat_data.json','w'), indent=1)
print('bar_rms (bar=4 beats):'); print(' '.join(f"{b}:{v}" for b, v in enumerate(bar_rms)))
print('beat rows (n t kick snare hat):')
for r in rows[:80]: print(r['n'], r['t'], r['kick'], r['snare'], r['hat'], '#' * int(r['kick']*10))
