import soundfile as sf, numpy as np, json, wave
from kokoro_onnx import Kokoro
K="/tmp/claude-0/s/457321122165/scratchpad/kk/"
k=Kokoro(K+"kokoro-v1.0.onnx",K+"voices-v1.0.bin")
L=[l.strip() for l in open('script.txt') if l.strip()]
sr=24000; out=[]; t=0; spans=[]
for i,l in enumerate(L,1):
    a,s=k.create(l,voice="am_michael",speed=1.0,lang="en-us")
    idx=np.where(np.abs(a)>0.01)[0]; a=a[idx[0]:idx[-1]+1]
    gap=0.45 if l.endswith('.') else 0.25
    spans.append([i,round(t,3),round(t+len(a)/sr,3)])
    out+=[a,np.zeros(int(sr*gap),dtype=a.dtype)]; t+=len(a)/sr+gap
    sf.write(f"vo/l{i:02d}.wav",a,sr)
sf.write("vo.wav",np.concatenate(out),sr); json.dump(spans,open("spans.json","w")); print(spans,t)
