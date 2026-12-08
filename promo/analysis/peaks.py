import sys, subprocess, numpy as np
raw = subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','2','-ar','48000','-f','f32le','-'],capture_output=True).stdout
y = np.abs(np.frombuffer(raw, np.float32).reshape(-1,2)).max(1); sr=48000; w=int(sr/6)
pk = [ (i*w/sr*30, 20*np.log10(y[i*w:(i+1)*w].max()+1e-9)) for i in range(len(y)//w)]
hot = [p for p in pk if p[1] > -1.0]
print('windows > -1 dBFS (film frame, dBFS):', [(int(f), round(d,2)) for f,d in hot])
print('overall max', round(max(d for _,d in pk),2))
