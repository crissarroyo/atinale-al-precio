import cv2,numpy as np,os
D='/tmp/w/s2/';I=lambda n:cv2.imread(D+f'o/{n}.png')[:,:,:3];M=lambda n:cv2.imread(D+f'm/{n}.png',0);W=lambda n,m:cv2.imwrite(D+f'mm/{n}.png',m)
def comps(m,t=100):return cv2.connectedComponentsWithStats((m>t).astype(np.uint8))
# kleenex: rectángulo completo (fondo blanco)
n='kleenex';a=I(n);c=(255-a.min(2)>14).astype(np.uint8);p=cv2.findNonZero(cv2.morphologyEx(c,cv2.MORPH_OPEN,np.ones((5,5))));h=cv2.convexHull(p);r=np.zeros(c.shape,np.uint8);cv2.fillConvexPoly(r,h,255);r=cv2.erode(r,np.ones((3,3)),iterations=1);W(n,cv2.GaussianBlur(r,(0,0),.9))
# solo el coche; sin caja en el game boy; sin gaviota en la camioneta
n='lego-rayo-mcqueen';m=M(n);k,l,s,_=comps(m,60);q=max(range(1,k),key=lambda i:s[i,1]+s[i,3]);print(n,s[1:]);m[cv2.dilate((l!=q).astype(np.uint8)*(l>0).astype(np.uint8),np.ones((5,5)))>0]=0;W(n,m)
n='lego-game-boy';m=M(n);k,l,s,_=comps(m,60);print(n,s[1:])
n='lego-camioneta-playa';m=M(n);k,l,s,_=comps(m,60);print(n,s[1:])
# bici: rayos por diferencia con el fondo gris
n='bicicleta-turbo';a=I(n).astype(int);m=M(n);print(a.shape,np.median(a[:20],(0,1)));
def poli(sh,p,s=1.2):
    r=np.zeros((sh[0]*4,sh[1]*4),np.uint8);cv2.fillPoly(r,[(np.array(p,np.float32)*4).round().astype(np.int32)],255);return cv2.GaussianBlur(cv2.resize(r,(sh[1],sh[0]),interpolation=cv2.INTER_AREA),(0,0),s)
# game boy sin caja, camioneta sin gaviota ni palita
n='lego-game-boy';m=M(n);k,l,s,_=comps(m,60);m[cv2.dilate((l==1).astype(np.uint8),np.ones((7,7)))>0]=0;W(n,m)
n='lego-camioneta-playa';m=M(n);k,l,s,_=comps(m,60)
for i in(2,3):m[cv2.dilate((l==i).astype(np.uint8),np.ones((7,7)))>0]=0
W(n,m)
n='funko-venom';a=I(n);m=M(n);P=[(208,10),(252,10),(262,70),(278,190),(304,243),(400,238),(427,254),(427,272),(380,282),(228,288),(80,282),(26,270),(26,254),(60,240),(150,238),(172,205),(192,110)];q=poli(a.shape,[(x+200,y+650) for x,y in P],.8)
osc=(a.max(2)<130);osc=cv2.dilate(osc.astype(np.uint8),np.ones((3,3)))>0;q2=q.copy();q2[osc]=0
cv2.imwrite(D+f'g/{n}.png',cv2.GaussianBlur(q2,(0,0),.8));W(n,np.maximum(np.where((m<250)&(q2>0),0,m).astype(np.uint8),q))
n='nespresso-vertuo';a=I(n);m=M(n);P=[(50,296),(60,288),(266,287),(268,420),(293,470),(296,740),(60,740),(55,715)];q=poli(a.shape,[(x+60,y) for x,y in P],.8);cv2.imwrite(D+f'g/{n}.png',q);W(n,np.maximum(m,q))
n='funko-venom';a=I(n);m=M(n);q=poli(a.shape,[(x+200,y+650) for x,y in [(208,10),(252,10),(262,70),(278,190),(304,243),(304,262),(150,262),(150,243),(172,205),(192,110)]],.8)
e=np.zeros((a.shape[0]*4,a.shape[1]*4),np.uint8);cv2.ellipse(e,(426*4,(650+253)*4),(201*4,18*4),0,0,360,255,-1);cv2.ellipse(e,(426*4,(650+269)*4),(201*4,18*4),0,0,360,255,-1);e[(650+253)*4:(650+269)*4,225*4:627*4]=255
q=np.maximum(q,cv2.resize(e,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA));osc=cv2.dilate((a.max(2)<120).astype(np.uint8),np.ones((3,3)))>0
q2=q.copy();q2[osc]=0;cl=(a.min(2)>200);cl[:650]=False;m[cl]=0;m[880:]=0;cv2.imwrite(D+f'g/{n}.png',cv2.GaussianBlur(q2,(0,0),.8));W(n,np.maximum(m,q))
n='rummy';a=I(n).astype(int);c=(np.abs(a-224).max(2)>14).astype(np.uint8);c=cv2.morphologyEx(c,cv2.MORPH_OPEN,np.ones((7,7)));k,l,s,_=cv2.connectedComponentsWithStats(c);i=1+np.argmax(s[1:,4]);c=(l==i).astype(np.uint8);h=cv2.convexHull(cv2.findNonZero(c));q=cv2.approxPolyDP(h,12,True)[:,0];print(n,s[i],q.tolist())
n='secadora-dyson';m=M(n);k,l,s,_=comps(m,60);print(n,s[1:]);i=1+np.argmax(s[1:,4]);m[cv2.dilate(((l!=i)&(l>0)).astype(np.uint8),np.ones((7,7)))>0]=0;W(n,m)
W('rummy',poli((992,868),[(41.5,107.5),(818.5,103),(820.5,875),(51,880)],.7))
for n in('uno-toy-story','lego-shrek'):
    a=I(n).astype(int);c=(np.abs(a-224).max(2)<7).astype(np.uint8);k,l,s,_=cv2.connectedComponentsWithStats(c,connectivity=4);b=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]));m=M(n)
    for i in range(1,k):
        if i not in b and s[i,4]>3000 and s[i,1]<300:print(n,s[i]);r=cv2.dilate((l==i).astype(np.uint8),np.ones((3,3)))*255;m=np.minimum(m,255-cv2.GaussianBlur(r,(0,0),.8))
    W(n,m)
# sin la caja que quedaba flotando atrás
n='lego-hamster';m=M(n);k,l,s,_=comps(m,60);i=min(range(1,k),key=lambda i:s[i,0] if s[i,4]>400 else 9999);m[cv2.dilate((l==i).astype(np.uint8),np.ones((7,7)))>0]=0;W(n,m)
n='lego-camioneta-playa';m=cv2.imread(D+f'mm/{n}.png',0);k,l,s,_=comps(m,230);G=[i for i in range(1,k) if s[i,4]>50000];G.sort(key=lambda i:s[i,1]);c=cv2.dilate((l==G[0]).astype(np.uint8),np.ones((9,9)));v=cv2.dilate((l==G[1]).astype(np.uint8),np.ones((3,3)));m[(c>0)&(v==0)]=0;W(n,m)
n='lego-catrina';m=M(n);yy,xx=np.mgrid[:m.shape[0],:m.shape[1]];m[xx<384]=0;m[(xx<396)&((yy<303)|(yy>392))]=0;W(n,m)
n='lego-catrina';m=M(n);P=[(85,650),(140,680),(180,705),(135,570),(155,565),(190,610),(150,540),(165,450),(200,440),(262,450),(262,700),(245,845),(200,842),(110,790),(85,745),(110,742),(150,760),(110,720)]
q=poli(m.shape,[(365+x/10,285+y/10) for x,y in P],.6);m[xx<364]=0;z=(xx<391.5);m[z]=np.minimum(m,q)[z];W(n,m)
