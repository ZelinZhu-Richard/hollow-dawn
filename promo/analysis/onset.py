import sys, subprocess, numpy as np
for f in sys.argv[1:]:
    raw = subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout
    y = np.frombuffer(raw, np.float32); w = 480
    r = np.sqrt(np.convolve(y*y, np.ones(w)/w, 'valid')[::w]); db = 20*np.log10(r+1e-9); pk = db.max()
    on = np.argmax(db > pk-12) * 0.01; p = np.argmax(db) * 0.01
    print(f"{f.split('/')[-1]:16s} onset(-12dB)={on:.2f}s ({on*30:.1f}f) peak={p:.2f}s ({p*30:.1f}f) len={len(y)/48000:.2f}s")
