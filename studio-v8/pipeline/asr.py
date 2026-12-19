"""Pengenal suara (Whisper) untuk pemeriksa singkron. Pakai: python3 asr.py narasi.wav keluar.json
Hanya dipakai pemeriksa (tidak mengubah video). Gagal = pemeriksa melapor 'belum terperiksa'."""
import sys, json, subprocess
import numpy as np
from faster_whisper import WhisperModel
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
a = np.frombuffer(raw, dtype=np.float32)
m = WhisperModel('small', device='cpu', compute_type='int8')
segs, _ = m.transcribe(a, language='id', word_timestamps=True, beam_size=5, condition_on_previous_text=False)
json.dump([[round(w.start, 2), round(w.end, 2), w.word.strip()] for s in segs for w in s.words], open(sys.argv[2], 'w'), ensure_ascii=False)
