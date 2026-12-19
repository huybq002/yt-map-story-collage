import json,numpy as np,soundfile as sf
w=json.load(open('words.json'))
def T(line,word,n=0):
    return [x['t'] for x in w if x['line']==line and x['w'].lower().strip('.,?!').startswith(word)][n]
hits=[T(2,'half')-0.1, T(3,'not')+0.1, T(4,'drew')-0.2, T(5,'never'), T(3,'14')-0.15, T(1,'at')]
sr=44100; n=int(sr*29.2); fx=np.zeros(n); rs=np.random.RandomState(1)
for i,h in enumerate(hits):
    a=int(h*sr); L=int(0.5*sr); tt=np.arange(L)/sr; amp=0.9 if i<4 else 0.35
    fx[a:a+L]+=amp*np.exp(-tt*9)*np.sin(2*np.pi*(70-30*tt)*tt)+0.25*amp*np.exp(-tt*40)*rs.randn(L)*0.3
sf.write('fx.wav',np.stack([fx,fx],1),sr)
