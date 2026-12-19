"""Original ambient music bed (Am-F-C-G pads, sparse plucks, low pulse) - no samples, no licensing issues.
Usage: python3 make_music.py  -> music.wav (246 s). Then mix under the voice with sidechain ducking:
ffmpeg -i voice_sfx.wav -i music.wav -filter_complex "[1:a]aecho=0.8:0.7:90|180:0.25|0.15,volume=0.55[m];[0:a]apad=whole_dur=242,asplit=2[v][k];[m][k]sidechaincompress=threshold=0.02:ratio=9:attack=30:release=500[md];[v][md]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95,loudnorm=I=-16:TP=-1.5:LRA=7[o]" -map "[o]" -ar 48000 -c:a aac -b:a 192k full_mix.m4a
"""
import numpy as np, wave
sr=44100; dur=246; n=sr*dur; t=np.arange(n)/sr
def midi(m): return 440*2**((m-69)/12)
chords=[(57,60,64),(53,57,60),(48,55,60),(55,59,62)]
out=np.zeros(n); bar=8.0
for k in range(int(dur/bar)+1):
    ch=chords[k%4]; a=int(k*bar*sr); b=min(n,int((k+1)*bar*sr+sr*2)); tt=np.arange(b-a)/sr
    env=np.minimum(1,tt/2.5)*np.minimum(1,(bar+2-tt)/2.5)
    for m in ch:
        for det in (-0.12,0.0,0.12):
            f=midi(m)*2**(det/12); out[a:b]+=0.05*env*(np.sin(2*np.pi*f*tt)+0.3*np.sin(2*np.pi*2*f*tt))
    out[a:b]+=0.07*env*np.sin(2*np.pi*midi(ch[0]-12)*tt)
for k in range(int(dur/bar)):
    ch=chords[k%4]
    for j in range(4):
        a=int((k*bar+j*2+(0.0 if (k+j)%3 else 1.0))*sr); L=int(1.6*sr)
        if a+L>=n: continue
        tt=np.arange(L)/sr; m=ch[(j+k)%3]+12*(1+(j%2))
        out[a:a+L]+=0.05*np.exp(-tt*2.6)*np.sin(2*np.pi*midi(m)*tt)*(1 if (k+j)%5 else 0)
for s_ in np.arange(0,dur,1.0):
    a=int(s_*sr); L=int(0.35*sr)
    if a+L>=n: break
    tt=np.arange(L)/sr; out[a:a+L]+=0.04*np.exp(-tt*14)*np.sin(2*np.pi*52*tt)
out/=np.abs(out).max(); out*=0.8*np.minimum(1,t/3)*np.minimum(1,(dur-t)/6)
st=np.stack([out,np.roll(out,int(0.012*sr))],1)
w=wave.open('music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
