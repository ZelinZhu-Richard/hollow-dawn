import sys, numpy as np, librosa, glob, os
for f in sorted(glob.glob(os.path.expanduser('~/.claude/skills/video-shotcraft/assets/audio/bgm/*.mp3'))):
    y, sr = librosa.load(f, sr=22050, mono=True)
    dur = len(y)/sr
    tempo, beats = librosa.beat.beat_track(y=y, sr=sr, tightness=400, units='time')
    i = np.arange(len(beats)); A = np.vstack([i, np.ones_like(i)]).T
    (T, t0), *_ = np.linalg.lstsq(A, beats, rcond=None)
    res = np.abs(beats - (t0 + i*T)).max()*1000
    rms = librosa.feature.rms(y=y)[0]; tt = librosa.times_like(rms, sr=sr)
    # rms per 4s block
    blocks = [float(rms[(tt>=s)&(tt<s+4)].mean()) for s in np.arange(0, dur, 4)]
    mx = max(blocks)
    cent = librosa.feature.spectral_centroid(y=y, sr=sr)[0].mean()
    print(f"{os.path.basename(f):24s} dur={dur:5.1f}s bpm={60/T:6.2f} t0={t0:.3f} res={res:4.0f}ms centroid={cent:5.0f}Hz")
    print("   rms/4s:", ' '.join(f"{b/mx:.1f}" for b in blocks))
