# Bake public/audio/bgm-cut.wav: the BGM cut sample-exact at film frame 0 (= MUSIC_START_FRAME of the track),
# length = film DURATION, 8 f fade-in / 40 f fade-out. Re-run after any timeline change:
#   npx esbuild analysis/dump.ts --bundle --format=esm --platform=node | node --input-type=module > analysis/timeline.json
#   python3 analysis/make-bgm.py
import json, subprocess
tl = json.load(open('analysis/timeline.json')); dur = tl['DURATION']; sr = 44100; MUSIC_START_FRAME = 149
start = MUSIC_START_FRAME * sr // 30; n = dur * sr // 30
af = (f"atrim=start_sample={start}:end_sample={start+n},asetpts=PTS-STARTPTS,"
      f"afade=t=in:ss=0:ns={8*sr//30},afade=t=out:ss={n-40*sr//30}:ns={40*sr//30}")
subprocess.run(['ffmpeg','-y','-v','error','-i','public/audio/bgm.mp3','-af',af,'-ar',str(sr),'-c:a','pcm_s16le','public/audio/bgm-cut.wav'], check=True)
print('bgm-cut.wav: start sample', start, 'samples', n)
