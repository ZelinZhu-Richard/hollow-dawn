import sys, subprocess, numpy as np, json
def load(f, sr=48000):
    raw = subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
video = load(sys.argv[1]); sr = 48000
for spec in sys.argv[2:]:
    src, design_from, trim = spec.split(':'); design_from = int(design_from); trim = int(trim)
    s = load('public/audio/sfx/' + src)[int(trim / 30 * sr):][: int(0.5 * sr)]
    a = int((design_from / 30 - 0.3) * sr); seg = video[a: a + int(1.2 * sr)]
    c = np.correlate(seg, s, 'valid') / (np.linalg.norm(s) * np.sqrt(np.convolve(seg ** 2, np.ones(len(s)), 'valid')) + 1e-9)
    k = int(np.argmax(c)); t = (a + k) / sr
    print(f"{src:16s} design from={design_from}f  measured={t*30:.2f}f  offset={(t*30-design_from):+.2f}f  ncc={c[k]:.2f}")
