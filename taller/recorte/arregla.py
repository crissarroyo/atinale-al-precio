# mascaras corregidas a mano -> mm/ID.png ; y vidrio (transparencia real) -> g/ID.png (mapa: 1 = vidrio)
import cv2,numpy as np,os,glob
D='/tmp/w/seg/';os.makedirs(D+'mm',exist_ok=True);os.makedirs(D+'g',exist_ok=True)
I=lambda n:cv2.imread(D+f'o/{n}.png')[:,:,:3]
M=lambda n:cv2.imread(D+f'm/{n}.png',0)
HUECO='moto-italika motobici-electrica scooter-electrico aspiradora-koblenz aspiradora-koblenz-wd fabuloso-lavanda suavitel-primavera cafetera-oster calefactor-rca plancha-tfal hervidor-hamilton-beach karaoke-toy-story licuadora-oster-roja olla-presto ventilador-pedestal caja-truper tostador-oster batidora-hamilton-beach extractor-hamilton-beach bocina-jbl-partybox bocina-soundcore xbox-series-s playstation-5 pantalla-sansui pantalla-lg-55 barra-jbl estufa-mabe'.split()
def suave(b,s=1.1):return cv2.GaussianBlur((b*255).astype(np.uint8),(0,0),s)
def color(n,t=22):
    d=(255-I(n).min(2)).astype(int);b=(d>t).astype(np.uint8);b[:24]=0
    k,l,s,_=cv2.connectedComponentsWithStats(b);
    for i in range(1,k):
        if s[i,4]<60:b[l==i]=0
    return b
def casco(b):
    p=cv2.findNonZero(b);h=cv2.convexHull(p);r=np.zeros_like(b);cv2.fillConvexPoly(r,h,1,cv2.LINE_8);return r
def poli(p,e=1.702):
    r=np.zeros((1096*4,1096*4),np.uint8);cv2.fillPoly(r,[np.array([[x*e*4,y*e*4] for x,y in p],np.int32)],255);return cv2.resize(r,(1096,1096),interpolation=cv2.INTER_AREA)
W=lambda n,m:cv2.imwrite(D+f'mm/{n}.png',m)
for p in glob.glob(D+'m/*.png'):
    n=os.path.basename(p)[:-4]
    if n in HUECO or not os.path.exists(D+f'o/{n}.png'):continue
    m=M(n);inv=(m<128).astype(np.uint8);k,l,s,_=cv2.connectedComponentsWithStats(inv,connectivity=4)
    borde=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]));h=0
    for i in range(1,k):
        if i not in borde:h+=s[i,4];r=cv2.dilate((l==i).astype(np.uint8),np.ones((9,9)));m[r>0]=255
    if h:print('huecos tapados',n,h);W(n,m)
E3=np.ones((3,3),np.uint8)
for n in 'zucaritas nintendo-switch-2 galletas-marias galletas-chokis galletas-saladitas galletas-oreo galletas-principe galletas-canelitas galletas-emperador choco-krispis monopoly'.split():W(n,suave(cv2.erode(casco(color(n,40)),E3,iterations=2).astype(float)))
# caja del PS5: esquinas a mano; consola y control de la mascara
n='playstation-5';W(n,poli([(57.3,353.3),(113.3,324),(606.3,346.7),(606.3,766.3),(114.7,774.5),(57.3,762.7)],1))   # solo la caja, que se ve más grande
n='xbox-series-s';m=M(n);m[:,600:]=0;m[:540]=0
W(n,np.maximum(m,poli([(308.5,81.5),(450,53.5),(811.5,124.5),(808.5,580),(800,1001),(660,1049),(310.5,941)],1)))
# huevo: huevos y etiqueta opacos, plastico transparente alrededor
n='huevo-san-juan';c=color(n,9);z=cv2.morphologyEx(c,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)))
k,l,s,_=cv2.connectedComponentsWithStats(1-z);
for i in range(1,k):
    if s[i,4]<6000:z[l==i]=1
z=cv2.erode(z,E3);W(n,suave(z.astype(float),1.3))
d=(255-I(n).min(2)).astype(np.uint8);op=cv2.morphologyEx((d>38).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19)))
op=cv2.morphologyEx(op,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(71,71)))
op=cv2.morphologyEx(op,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(45,45)))
k,l,s,_=cv2.connectedComponentsWithStats(1-op)
for i in range(1,k):
    if not (l[0]==i).any():op[l==i]=1
cv2.imwrite(D+f'g/{n}.png',255-cv2.GaussianBlur(np.maximum(op*255,0).astype(np.uint8),(0,0),3))
# licuadora: el vaso es de vidrio
cv2.imwrite(D+'g/licuadora-oster-roja.png',cv2.GaussianBlur((poli([(318,95),(470,122),(675,95),(805,130),(790,420),(640,520),(600,540),(390,540),(360,440)],1)*.25).astype(np.uint8),(0,0),4))
W('galletas-macma',poli([(102.8,217.3),(1003,217.3),(1003,859),(102.8,859)],1))
m=M('leche-lala');W('leche-lala',np.maximum(m,poli([(374.5,165),(730.5,165),(730.5,1050),(375.5,1050)],1)))
for n in ['galaxy-a06','galaxy-s26']:W(n,suave(cv2.erode(casco(color(n,14)),E3,iterations=2).astype(float)))
n='hervidor-hamilton-beach';m=M(n);z=(I(n).min(2)>150);r=np.zeros_like(z);r[500:560,780:920]=1;q=cv2.dilate((z&r).astype(np.uint8),E3,iterations=2);m[q>0]=0;W(n,m)
for n,k in [('aceitunas-serpis',3),('bocina-soundcore',1)]:W(n,suave(cv2.erode((M(n)>128).astype(np.uint8),E3,iterations=k).astype(float),1.4))
n='leche-clavel';c=color(n,14);c[:210]=0;W(n,np.maximum(M(n),suave(cv2.erode(casco(c),E3,iterations=2).astype(float))))
# laptop: la tira de anuncio de la pantalla se cambia por la misma ola, estirada
L=cv2.imread(D+'o/laptop-hp.png')[:,:,:3]
if not os.path.exists(D+'o0/laptop-hp.png'):os.makedirs(D+'o0',exist_ok=True);cv2.imwrite(D+'o0/laptop-hp.png',L)
L=cv2.imread(D+'o0/laptop-hp.png');s=L.astype(int);az=(abs(s[:,:,0]-185)<30)&(abs(s[:,:,1]-115)<30)&(s[:,:,2]<60)
f=np.where(az[:,150:950].mean(1)>.5)[0];y0,y1=f.min(),f.max()+1;c=np.where(az[y0+2:y1-2].mean(0)>.8)[0];x0,x1=c.min(),c.max()+1
t=y0
while s[t-1,x0+20:x1-20].mean()>45 and t>0:t-=1
print('laptop',t,y0,y1,x0,x1);L[t:y1,x0:x1]=cv2.resize(L[t:y0-2,x0:x1],(x1-x0,y1-t),interpolation=cv2.INTER_CUBIC);cv2.imwrite(D+'o/laptop-hp.png',L)
