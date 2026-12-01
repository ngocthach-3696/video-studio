# usage: python -I -X utf8 kiem.py s005 s015 ...  -> transcript + trailing silence for each clip
import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
for id in sys.argv[1:]:
    raw = subprocess.run(["ffmpeg","-v","error","-i",f"audio/{id}.mp3","-ac","1","-ar","16000","-f","s16le","-"],capture_output=True).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32)/32768
    loud = np.where(np.abs(a) > 0.02)[0]; tail = (len(a)-loud[-1])/16000 if len(loud) else 0
    hyp = " ".join(s.text.strip() for s in m.transcribe(a, language="vi")[0])
    ref = open(f"audio-v3/txt/{id}.txt", encoding="utf-8").read().strip()
    print(f"{id} tail={tail:.2f}s\n  REF: {ref}\n  HYP: {hyp}")
