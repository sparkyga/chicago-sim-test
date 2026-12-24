# Levels every half second and a spectrogram of sound files from hear.cjs, one above the other:   python3 .v2/tools/hear.py out.png a.wav b.wav
import sys, wave, numpy as np
from PIL import Image, ImageDraw
rows=[]
for f in sys.argv[2:]:
    w=wave.open(f); a=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; sr=w.getframerate()
    db=[10*np.log10(np.mean(a[i:i+sr//2]**2)+1e-9) for i in range(0,len(a)-sr//2+1,sr//2)]
    print(f.split('/')[-1], 'peak %.2f'%np.abs(a).max(), ' dB each half second:', ' '.join('%d'%d for d in db))
    n=1024; hop=sr//50; win=np.hanning(n); S=np.array([np.abs(np.fft.rfft(a[i:i+n]*win))[:n//4] for i in range(0,len(a)-n,hop)]).T
    L=np.clip((20*np.log10(S+1e-4)+30)/70,0,1); im=Image.fromarray((np.flipud(L)*255).astype(np.uint8)).resize((int(L.shape[1]*2),300)); d=ImageDraw.Draw(im); d.text((6,6),f.split('/')[-1]+'  0..%d Hz'%(sr/8*2),fill=255); rows.append(im)
W=max(r.width for r in rows); o=Image.new('L',(W,306*len(rows))); y=0
for r in rows: o.paste(r,(0,y)); y+=306
o.save(sys.argv[1])
