# Horodate chaque mot d'une voix off enregistrée (Whisper en local) → mots.json à côté du MP3, base du calage des scènes et des sons.
# pip install faster-whisper ; python3 aligner.py voix/voix-off.mp3 (ou statut/voix-off.mp3)
import json, os, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
# ffmpeg décode lui-même : évite les incompatibilités de versions du lecteur audio de faster-whisper
pcm = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout, np.float32)
segs, _ = WhisperModel('small', compute_type='int8').transcribe(pcm, language='fr', word_timestamps=True, vad_filter=False,
    initial_prompt="Pour la Joie de Marie. Immaculée Conception. pourlajoiedemarie point com.")
M = [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for s in segs for w in s.words]
json.dump(M, open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), 'mots.json'), 'w'), ensure_ascii=False, indent=0)
print('\n'.join(f'{a:6.2f} {b:6.2f} {w}' for w, a, b in M))
