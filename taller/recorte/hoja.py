# hoja.py SALIDA ids...: cada foto grande sobre oscuro, rojo y claro (f/)
import sys
from PIL import Image,ImageDraw
F=[(18,20,42),(176,24,36),(238,232,214)]
L=sys.argv[2:];c=640;H=Image.new('RGB',(c*3,c*len(L)))
for k,n in enumerate(L):
    I=Image.open(f'/tmp/w/seg/f/{n}.png');I=I.crop(I.getchannel('A').point(lambda v:255*(v>8)).getbbox());I.thumbnail((c-12,c-12),Image.LANCZOS)
    for j,f in enumerate(F):
        B=Image.new('RGB',(c,c),f);B.paste(I,((c-I.width)//2,(c-I.height)//2),I);H.paste(B,(j*c,k*c))
    ImageDraw.Draw(H).text((6,k*c+4),n,fill='white')
H.save(sys.argv[1],quality=88)
