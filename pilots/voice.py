"""Generate speech, then fit the animation to the recorded phrases."""
import json
import sys
from pathlib import Path
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

assets = Path(sys.argv[1])
voice = Kokoro(str(assets/'model.onnx'), str(assets/'voices.bin'))

def stamp(seconds):
    return f'00:{int(seconds//60):02d}:{seconds%60:06.3f}'

for name in sys.argv[2:]:
    cues = json.loads(Path(name+'.json').read_text())
    rate = 24000
    chunks = [np.zeros(round(.24*rate))]
    captions = ['WEBVTT\n']
    shots = []
    position = len(chunks[0])
    for key,line in cues[:-1]:
        audio, hz = voice.create(line, voice='af_heart', speed=.94)
        assert hz == rate
        start = position/rate
        chunks.append(audio)
        position += len(audio)
        end = position/rate
        text = line.replace('G N D','GND').replace('U S B','USB').replace('L E D','LED').replace('three hundred and thirty ohm','330 Ω').replace('three volt battery','3 V battery')
        shots.append([start,key,text])
        print(name,key,round(start,2),round(end-start,2),flush=True)
        pause = 1.15 if line.endswith('?') and (name not in ('charge','breadboard') or key in (5,18,23,25,32,63)) else .43
        if key == cues[-2][0]:
            pause = .9
        position += round(pause*rate)
        chunks.append(np.zeros(round(pause*rate)))
        captions.append(f'{stamp(start)} --> {stamp(end+pause)}\n{text}\n')
    shots.append([position/rate,cues[-1][0],''])
    sf.write(name+'.wav',np.concatenate(chunks),rate)
    Path(name+'.vtt').write_text('\n'.join(captions))
    Path(name+'.timing.json').write_text(json.dumps(shots,indent=2,ensure_ascii=False)+'\n')
