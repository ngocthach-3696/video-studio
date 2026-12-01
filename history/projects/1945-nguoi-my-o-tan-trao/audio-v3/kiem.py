# usage: python -I -X utf8 kiem.py <project dir>  -> audio-v3/kiem.txt (duration, trailing silence, last word, REF/HYP per clip)
import sys, subprocess, re, unicodedata, numpy as np, os
from faster_whisper import WhisperModel
P = sys.argv[1]; m = WhisperModel("small", device="cpu", compute_type="int8")
lines = open(os.path.join(P, "tts-ngat-nhip.txt"), encoding="utf-8").read().strip().splitlines()
n = lambda s: re.sub(r"[^\w]+", " ", unicodedata.normalize("NFC", s).lower()).split()
out = open(os.path.join(P, "audio-v3", "kiem.txt"), "w", encoding="utf-8")
for i, ref in enumerate(lines, 1):
    if "GIỌNG BÁC" in ref: continue
    f = os.path.join(P, "audio", f"s{i:03d}.mp3")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    dur = len(a) / 16000
    loud = np.where(np.abs(a) > 0.02)[0]; tail = dur - (loud[-1] / 16000 if len(loud) else 0)
    hyp = " ".join(s.text for s in m.transcribe(a, language="vi")[0]).strip()
    r, h = n(ref), n(hyp)
    lr, lh = (r[-1] if r else ""), (h[-1] if h else "")
    flag = "  <-- KIỂM" if lr != lh or tail < 0.12 else ""
    out.write(f"s{i:03d} dur {dur:.2f} tail {tail:.2f} last {lr}/{lh}{flag}\n  REF: {ref}\n  HYP: {hyp}\n"); out.flush()
out.write("XONG\n")
