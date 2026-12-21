"""Mix short synthetic contact sounds with the untouched narration."""
from array import array
from pathlib import Path
import json
import math
import random
import wave

with wave.open('breadboard.wav', 'rb') as source:
    rate = source.getframerate()
    assert source.getnchannels() == 1 and source.getsampwidth() == 2
    samples = array('h', source.readframes(source.getnframes()))
shots = json.loads(Path('breadboard.timing.json').read_text())
rng = random.Random(42)
for cue in [2.38, 9.65, 12.83, 14.69, 15.65, 16.79, 17.74, 20.86, 21.29, 23.52, 24.06, 26.92, 31.85, 33.18]:
    i = int(cue)
    start = shots[i][0] + (cue-i)*(shots[i+1][0]-shots[i][0])
    pitch = rng.uniform(.92,1.08)
    for lag, level in [(0, .058), (.016, .026)]:
        offset = round((start+lag)*rate)
        for j in range(round(.086*rate)):
            t = j/rate
            snap = rng.uniform(-1,1)*math.exp(-t*690)
            body = sum(math.sin(2*math.pi*f*pitch*t)*math.exp(-t*d)*a
                       for f,d,a in [(585,112,.55),(1365,162,.32),(2580,236,.18)])
            value = samples[offset+j] + round(32767*level*(body+snap))
            samples[offset+j] = min(32767,max(-32768,value))
with wave.open('breadboard.mix.wav','wb') as out:
    out.setparams((1,2,rate,0,'NONE','not compressed'))
    out.writeframes(samples.tobytes())
