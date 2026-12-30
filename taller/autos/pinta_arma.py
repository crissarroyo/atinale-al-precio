# pintura: rearma color de seis vistas por hoja usando la transparencia ya conocida
import sys,numpy as np,cv2
from PIL import Image
a,k,n=sys.argv[1],sys.argv[2],int(sys.argv[3]);W,H=1120,390
for h in range((n+5)//6):
    s=np.asarray(Image.open(f'/tmp/w/pl/{a}.{k}-{h}.png').convert('RGB')).astype(np.float32)
    for r in range(2):
        Y=s[392*r:392*r+H,0:W]
        q=[cv2.resize(s[yy:yy+130,1132:1132+373],(W,H),interpolation=cv2.INTER_CUBIC)-128 for yy in(r*272,r*272+134)]
        for c in range(3):
            i=h*6+r*3+c+1
            if i>n:continue
            A=np.asarray(Image.open(f'/tmp/w/vi/{a}-{i:02d}.png'))[...,3].astype(np.float32)/255
            y,b,R=Y[...,c],q[0][...,c],q[1][...,c]
            p=np.stack([y+1.402*R,y-.344136*b-.714136*R,y+1.772*b],-1)
            p=np.clip(p/np.maximum(A,1/255)[...,None],0,255)*(A[...,None]>.004)
            Image.fromarray(np.dstack([p,A*255]).round().astype(np.uint8),'RGBA').save(f'/tmp/w/vi/{a}.{k}-{i:02d}.png')
