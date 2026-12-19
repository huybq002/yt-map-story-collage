import json,wave,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel("base.en",device="cpu",compute_type="int8")
sp=json.load(open('spans.json')); out=[]
for i,s,e in sp:
    w=wave.open(f"vo/l{i:02d}.wav"); raw=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768; sr=w.getframerate()
    a=np.interp(np.arange(0,len(raw)/sr,1/16000),np.arange(len(raw))/sr,raw).astype(np.float32)
    segs,_=m.transcribe(a,word_timestamps=True,language="en",beam_size=3)
    for g in segs:
        for x in g.words: out.append({"w":x.word.strip(),"t":round(s+x.start,3),"line":i})
json.dump(out,open("words.json","w")); print(len(out)); print([ (x['w'],x['t']) for x in out])
