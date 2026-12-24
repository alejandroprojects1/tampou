# ícones do aplicativo a partir do contêiner do estúdio
from PIL import Image,ImageDraw;import numpy as np
S='../';a=np.asarray(Image.open('ico.png').convert('RGBA')).astype(float)
rgb,al=a[...,:3],a[...,3:]/255
sombra=(rgb.max(-1,keepdims=True)<70)&(al<.97);n0=a.shape[0];ax=np.minimum(np.arange(n0),n0-1-np.arange(n0))/(n0*.2);f1=np.clip(ax,0,1)**1.2;borda=np.minimum.outer(f1,f1)[...,None]
al=np.where(sombra|(al<.6),al*.6*borda,al) # sombra mais leve, some antes da borda
def q(t,e,fundo=(255,194,26)):  # t: tamanho, e: quanto do quadro o render ocupa
    n=round(t*e);im=Image.fromarray(np.dstack([rgb,al[...,0]*255]).astype('uint8')).resize((n,n),Image.LANCZOS);b=Image.new('RGBA',(t,t),fundo+(255,));
    if n<=t: b.alpha_composite(im,((t-n)//2+t//50*(n<t),(t-n)//2))
    else: k=(n-t)//2;b.alpha_composite(im.crop((k,k,k+t,k+t)))
    return b
def redondo(im,r=.225):
    t=im.width;m=Image.new('L',(t*4,t*4),0);ImageDraw.Draw(m).rounded_rectangle((0,0,t*4-1,t*4-1),t*4*r,fill=255);im.putalpha(m.resize((t,t),Image.LANCZOS));return im
redondo(q(512,1.0)).save(S+'icon-512.png',optimize=True);redondo(q(192,1.0)).save(S+'icon-192.png',optimize=True)
q(512,.84).convert('RGB').save(S+'icon-maskable.png',optimize=True);q(180,1.0).convert('RGB').save(S+'apple-touch-icon.png',optimize=True)
redondo(q(64,1.14)).save(S+'favicon.png',optimize=True)
b=Image.new('RGB',(1300,540),(200,200,200))
x=0
for f in ('icon-512','icon-maskable','apple-touch-icon','favicon'):
    i=Image.open(S+f+'.png').convert('RGBA');b.paste(i,(x,10),i);x+=i.width+10
b.save('ab.png')
