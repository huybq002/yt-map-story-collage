import sys, numpy as np, cv2, mapscene as ms
ms.setup()
fr=[int(x) for x in sys.argv[1].split(",")]; cols=int(sys.argv[3]) if len(sys.argv)>3 else 3
tw,th=(640,360) if cols==3 else (480,270)
tiles=[]
for f in fr:
    im=cv2.cvtColor(ms.frame(f),cv2.COLOR_RGB2BGR); im=cv2.resize(im,(tw,th),interpolation=cv2.INTER_AREA)
    cv2.putText(im,f"{f} {f/30:.1f}s",(8,th-8),cv2.FONT_HERSHEY_SIMPLEX,0.6,(0,0,255),2); tiles.append(im)
while len(tiles)%cols: tiles.append(np.full_like(tiles[0],255))
cv2.imwrite(sys.argv[2],np.vstack([np.hstack(tiles[i:i+cols]) for i in range(0,len(tiles),cols)]))
