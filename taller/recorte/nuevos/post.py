import cv2,numpy as np
D='/tmp/w/s2/';n='bicicleta-turbo';I=cv2.imread(D+f'o/{n}.png')[:,:,:3].astype(np.float32);F=cv2.imread(D+f'f/{n}.png',-1).astype(np.float32);a=F[...,3]/255
B=224.;d=np.abs(I-B).max(2);ad=np.clip((d-5)/60,0,1);yy,xx=np.mgrid[:I.shape[0],:I.shape[1]];z=np.zeros(a.shape,np.float32)
for cx,cy in((221,560),(648,560)):z=np.maximum(z,np.clip(121-np.hypot(xx-cx,yy-cy),0,1))
ad*=z;gr=(I.min(2)>232);ad[gr]=0;A=np.where(z>0,np.maximum(np.where(d<9,0,a),ad),a);A=np.maximum(A,ad)
C=np.where((z>0)[...,None]&(A<.98)[...,None],np.clip((I-(1-A[...,None])*B)/np.maximum(A[...,None],.05),0,255),F[...,:3]);cv2.imwrite(D+f'f/{n}.png',np.dstack([C,A*255]).round().astype(np.uint8))
