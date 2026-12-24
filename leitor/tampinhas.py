# desenha tampinhas realistas (PET com adesivo, PET com caneta, EVA com piloto) e símbolos à mão
import numpy as np, cv2, json, glob, math, random, os
from PIL import Image, ImageDraw, ImageFont
B=os.path.dirname(os.path.abspath(__file__))+'/'
SYS=['dejavu/DejaVuSans-Bold','dejavu/DejaVuSerif-Bold','freefont/FreeSansBold','liberation/LiberationSans-Bold','liberation/LiberationSerif-Bold','crosextra/Carlito-Bold','crosextra/Caladea-Bold','jetbrains-mono/JetBrainsMono-Bold']
ALL=sorted(glob.glob(B+'fontes/*.ttf'))+['/usr/share/fonts/truetype/'+s+'.ttf' for s in SYS]
# fontes reservadas só para o teste (o treino nunca vê)
HOLD=('gochi','schoolbell','short-stack','lato','Caladea','comic-neue')
FT=[f for f in ALL if not any(h in f for h in HOLD)]; FV=[f for f in ALL if any(h in f for h in HOLD)]
_mn={}
def mnist(d,split):
    if d not in _mn:
        a=np.array(json.load(open(B+f'node_modules/mnist/src/digits/{d}.json'))['data'],np.float32).reshape(-1,28,28); _mn[d]=a
    a=_mn[d];n=int(len(a)*.8);return a[:n] if split=='train' else a[n:]
def _fontmask(ch,S,font,rnd):
    f=ImageFont.truetype(font,int(S*rnd.uniform(.5,.78)));im=Image.new('L',(S,S));ImageDraw.Draw(im).text((S/2,S/2),ch,font=f,fill=255,anchor='mm');return np.asarray(im,np.float32)/255
def _stroke(polys,S,w,rnd):
    m=np.zeros((S,S),np.float32)
    for P in polys:
        P=np.array(P,np.float32);P=P+np.random.normal(0,.012,P.shape)
        # suaviza e treme como mão de criança
        Q=[];
        for a,b in zip(P[:-1],P[1:]):
            for t in np.linspace(0,1,7)[:-1]:Q.append(a+(b-a)*t)
        Q.append(P[-1]);Q=np.array(Q)+cv2.GaussianBlur(np.random.normal(0,.02,(len(Q),2)).astype(np.float32),(1,5),1.2)
        cv2.polylines(m,[np.round((Q*.5+.5)*S*16).astype(np.int32)],False,1.,max(2,int(w*S)),cv2.LINE_AA,4)
    return m
def arc(cx,cy,rx,ry,a0,a1,n=9):return [(cx+rx*math.cos(math.radians(a)),cy+ry*math.sin(math.radians(a))) for a in np.linspace(a0,a1,n)]
def handR(S,rnd):
    t=rnd.uniform(-.75,-.6);b=-t;l=rnd.uniform(-.45,-.3);r=rnd.uniform(.25,.45);mid=rnd.uniform(-.08,.12)
    bowl=[(l,t)]+arc(rnd.uniform(-.05,.1),(t+mid)/2,r+.05,(mid-t)/2,-90,90)+[(l+rnd.uniform(0,.05),mid)]
    return _stroke([[(l,t-rnd.uniform(0,.05)),(l+rnd.uniform(-.05,.05),b)],bowl,[(rnd.uniform(-.2,0),mid),(r+rnd.uniform(0,.12),b)]],S,rnd.uniform(.06,.13),rnd)
def handDigit(d,S,rnd):
    j=lambda a,b:rnd.uniform(a,b)
    if d==2:P=[arc(0,-.35,.4,.35,-170,20)+[(-.4,.65),(j(.35,.5),.65)]]
    elif d==3:P=[arc(-.05,-.35,.4,.33,-150,80)+arc(-.05,.33,.45,.37,-80,150)]
    elif d==4:P=[[(j(-.1,.15),-.7),(-.5,.2),(.5,.2)],[(j(.1,.25),j(-.7,-.2)),(j(.1,.2),.7)]]
    elif d==5:P=[[(.4,-.68),(-.32,-.68),(-.36,-.08)]+arc(-.05,.25,.42,.42,-110,140)]
    elif d==6:P=[[(j(.15,.35),-.72),(-.25,-.25)]+arc(0,.3,.38,.38,200,-170,14)]
    elif d==7:P=[[(-.42,-.66),(.42,-.66),(j(-.2,0),.7)]]+([[(-.2,0),(.32,0)]] if rnd.random()<.6 else [])
    elif d==8:P=[arc(0,-.34,.32,.33,90,450,14)+arc(0,.34,.4,.36,-90,270,14)]
    else:P=[arc(0,-.32,.36,.36,0,-360,14)+[(.36,-.3),(j(0,.3),.72)]]
    return _stroke(P,S,rnd.uniform(.06,.13),rnd)
def arrowMask(S,rnd,hand):
    """seta para cima"""
    m=np.zeros((S,S),np.float32)
    if not hand and rnd.random()<.75:
        k=S/24*rnd.uniform(.55,.85);o=S/2-12*k;p=[(12,2.5),(21,12),(15.5,12),(15.5,21.5),(8.5,21.5),(8.5,12),(3,12)]
        cv2.fillPoly(m,[np.round(np.array([(o+x*k,o+y*k) for x,y in p])*16).astype(np.int32)],1.,cv2.LINE_AA,4);return m
    top=rnd.uniform(-.88,-.55);bot=rnd.uniform(.4,.88);hw=rnd.uniform(.2,.42);hl=rnd.uniform(.3,.6);bx=rnd.uniform(-.06,.06);w=rnd.uniform(.05,.14)
    q=rnd.random()
    if q<.62: # cabeça cheia
        m=_stroke([[(0,top+hl*.6),(bx,bot)]],S,w,rnd);tri=np.array([(0,top),(hw*rnd.uniform(.8,1.2),top+hl*rnd.uniform(.85,1.1)),(-hw*rnd.uniform(.8,1.2),top+hl*rnd.uniform(.85,1.1))])
        cv2.fillPoly(m,[np.round((tri*.5+.5)*S*16).astype(np.int32)],1.,cv2.LINE_AA,4);cv2.polylines(m,[np.round((tri*.5+.5)*S*16).astype(np.int32)],True,1.,max(2,int(.03*S)),cv2.LINE_AA,4)
    elif q<.9: # cabeça em V
        m=_stroke([[(0,top),(bx,bot)],[(-hw,top+hl*rnd.uniform(.7,1)),(0,top),(hw,top+hl*rnd.uniform(.7,1))]],S,w,rnd)
    else: # triângulo só contornado
        m=_stroke([[(0,top+hl*.9),(bx,bot)],[(0,top),(hw,top+hl),(-hw,top+hl),(0,top)]],S,w*.8,rnd)
    return m
def warpMask(m,rnd,rot,scale,dx,dy,shear=.12):
    S=m.shape[0];a=math.radians(rot);c,s=math.cos(a)*scale,math.sin(a)*scale;sh=rnd.uniform(-shear,shear);sx=rnd.uniform(.88,1.12)
    A=np.array([[c,-s],[s,c]])@np.array([[sx,sh],[0,1]]);t=np.array([S/2+dx*S,S/2+dy*S])-A@np.array([S/2,S/2])
    return cv2.warpAffine(m,np.hstack([A,t[:,None]]).astype(np.float32),(S,S),flags=cv2.INTER_LINEAR)
def symbol(t,S,rnd,split='train',hand=None,rot=0):
    """máscara 0..1 do símbolo, girada (rot em graus, horário)"""
    hand=rnd.random()<.6 if hand is None else hand
    if t['t']=='A':
        m=arrowMask(S,rnd,hand);rot=rot+{'U':0,'R':90,'D':180,'L':270}[t['d']];sc=rnd.uniform(.8,1.05)
    else:
        ch='R' if t['t']=='R' else str(t['v']);F=FT if split=='train' else FV
        if hand and t['t']=='N' and rnd.random()<.6:
            a=mnist(t['v'],split);g=a[rnd.randrange(len(a))];g=g/ (g.max() or 1);pad=np.zeros((36,36),np.float32);pad[4:32,4:32]=g
            m=cv2.resize(pad,(S,S),interpolation=cv2.INTER_CUBIC);m=np.clip((cv2.GaussianBlur(m,(0,0),S*.008)-.35)*4,0,1)
            if rnd.random()<.5:k=int(S*rnd.uniform(.01,.045))|1;m=cv2.dilate(m,np.ones((k,k),np.uint8))
        elif hand:m=handR(S,rnd) if ch=='R' else handDigit(t['v'],S,rnd)
        else:m=_fontmask(ch,S,rnd.choice(F),rnd)
        sc=rnd.uniform(.72,1.1)
    return warpMask(m,rnd,rot,sc,rnd.uniform(-.05,.05),rnd.uniform(-.05,.05))
def hsv2rgb(h,s,v):
    return cv2.cvtColor(np.array([[[h%360,s,v]]],np.float32),cv2.COLOR_HSV2RGB)[0,0]
BODY=[(205,.75,.8),(215,.8,.75),(0,.85,.8),(20,.85,.9),(48,.85,.95),(95,.6,.7),(150,.7,.5),(185,.6,.8),(0,0,.92),(280,.5,.5),(0,0,.12)]
def capColor(t,style,rnd):
    j=lambda h,s,v:hsv2rgb(h+rnd.uniform(-7,7),np.clip(s+rnd.uniform(-.12,.1),0,1),np.clip(v+rnd.uniform(-.14,.1),0,1))
    if style=='verde':return j(152,.62,.48)            # tudo no mesmo EVA verde
    if style=='mix':h,s,v=rnd.choice([b for b in BODY if b[1]>.3]);return j(h,s,v) # qualquer cor
    if t['t']=='A':return j(*rnd.choice([(215,.8,.8),(205,.8,.85)])) if style!='eva' else j(*rnd.choice([(152,.62,.48),(215,.75,.75),(125,.55,.6)]))
    if t['t']=='R':return j(358,.85,.8)
    return j(47,.85,.96)
NEU=[(0,0,.93),(45,.06,.93),(0,0,.86),(0,0,.93),(210,.05,.62),(0,0,.45),(0,0,.12),(220,.12,.17),(0,0,.09),(40,.18,.72)]
INKS=[(.06,.06,.08),(.06,.06,.08),(.06,.06,.08),(.08,.14,.55),(.12,.25,.75),(.72,.08,.1),(.05,.4,.18),(.96,.96,.94),(.96,.96,.94),(.96,.96,.94),(.95,.82,.2),(.4,.1,.5)]
NOVOS=('branca','cinza','preta','livre','papel')
def corLivre(style,rnd):
    j=lambda h,s,v:hsv2rgb(h+rnd.uniform(-7,7),np.clip(s+rnd.uniform(-.05,.05),0,1),np.clip(v+rnd.uniform(-.06,.05),0,1))
    if style=='branca':return j(*rnd.choice(NEU[:4]))
    if style=='cinza':return j(0,rnd.uniform(0,.08),rnd.uniform(.35,.75))
    if style=='preta':return j(rnd.uniform(0,360),rnd.uniform(0,.2),rnd.uniform(.06,.24))
    q=rnd.random()
    return j(*rnd.choice(NEU)) if q<.45 else hsv2rgb(rnd.uniform(0,360),rnd.uniform(.15,.95),rnd.uniform(.2,.97))
def tinta(col,rnd):
    Y=lambda c:float(np.dot(c,[.3,.59,.11]));a=Y(col);o=[i for i in INKS if abs(Y(i)-a)>.3 or (abs(Y(i)-a)>.18 and np.abs(np.array(i)-col).max()>.5)]
    return np.array(rnd.choice(o or [INKS[0] if a>.5 else INKS[7]]),np.float32)
def cap(t,S,rnd,style='pet',split='train',rot=0):
    """RGBA float (0..1) de uma tampinha de diâmetro ~S; style: pet, caneta, eva, verde, mix"""
    yy,xx=np.mgrid[0:S,0:S].astype(np.float32);u=(xx+.5)/S*2-1;v=(yy+.5)/S*2-1;rr=np.hypot(u,v);th=np.arctan2(v,u)
    aa=lambda d:np.clip(d*S/2+.5,0,1)
    novo=style in NOVOS;col=corLivre(style,rnd) if novo else capColor(t,style,rnd);eva=style in('eva','verde') or (style=='mix' and rnd.random()<.6) or (novo and style!='papel' and rnd.random()<.3)
    out=np.zeros((S,S,4),np.float32)
    body=col if not eva else hsv2rgb(*rnd.choice(BODY))
    R=.97;ridge=.94+.06*np.cos(th*60)
    out[...,:3]=body*(.62+.2*np.clip(-(u+v)*.5,-1,1))[...,None]*ridge[...,None];out[...,3]=aa(R-rr)
    if eva: # disco de EVA recortado à mão, meio torto, com textura
        k=rnd.randint(2,5);ph=rnd.uniform(0,6.3);er=rnd.uniform(.84,.95)*(1+.025*np.cos(k*th+ph)+.012*np.cos((k+4)*th+2*ph));ox,oy=rnd.uniform(-.07,.07),rnd.uniform(-.07,.07)
        r2=np.hypot(u-ox,v-oy);a=aa(er-r2)[...,None];tx=1+cv2.GaussianBlur(np.random.normal(0,.35,(S,S)).astype(np.float32),(0,0),max(.6,S/170))*.35
        face=np.clip(col*tx[...,None],0,1);out[...,:3]=out[...,:3]*(1-a)+face*a;hand=True
    else:
        a=aa(rnd.uniform(.86,.9)-rr)[...,None];face=np.clip(col*(1.02-.1*(u+v)*.5)[...,None],0,1);out[...,:3]=out[...,:3]*(1-a)+face*a
        hand=(style in('caneta','mix') and rnd.random()<.8) or (novo and rnd.random()<.75)
    m=symbol(t,S,rnd,split,hand,rot);Y=col@np.array([.3,.59,.11])
    if eva or (hand and (t['t']=='N' or Y>.55 or rnd.random()<.5)):ink=np.array([.07,.07,.08])*rnd.uniform(.6,1.8)
    elif t['t']=='N' and Y>.45:ink=np.array([.1,.1,.11])
    else:ink=np.array([.96,.96,.94])*rnd.uniform(.9,1.03)
    inkn=1-(.12*np.abs(cv2.GaussianBlur(np.random.normal(0,1,(S,S)).astype(np.float32),(0,0),S/50))*4 if hand else 0)
    if novo:
        ink=tinta(col,rnd)*rnd.uniform(.9,1.1)
        if style=='papel': # rodela de papel colada, com o desenho nela
            pr=rnd.uniform(.66,.86);k=rnd.randint(2,5);ph=rnd.uniform(0,6.3);ox,oy=rnd.uniform(-.05,.05),rnd.uniform(-.05,.05);r2=np.hypot(u-ox,v-oy)
            if rnd.random()<.8:a=aa(pr*(1+.02*np.cos(k*th+ph))-r2)[...,None]
            else:a=(np.maximum(np.abs(u-ox),np.abs(v-oy))<pr*.75).astype(np.float32)[...,None]
            pc=hsv2rgb(rnd.uniform(0,360),rnd.choice([0,0,0,.1,.5]),rnd.uniform(.88,.98));out[...,:3]=out[...,:3]*(1-a)+pc*a;ink=tinta(pc,rnd);m=warpMask(m,rnd,0,pr*.95,ox/2,oy/2,.01)
    m=m*(rr<.93);mm=np.clip(m*inkn,0,1)[...,None];out[...,:3]=out[...,:3]*(1-mm)+np.clip(ink,0,1)*mm
    if not eva and rnd.random()<.65: # brilho do plástico
        gx,gy=rnd.uniform(-.5,.5),rnd.uniform(-.6,.3);sg=rnd.uniform(.08,.25);gl=np.exp(-(((u-gx)/sg)**2+((v-gy)/(sg*rnd.uniform(.4,1)))**2))*rnd.uniform(.2,.85)
        out[...,:3]=np.clip(out[...,:3]+gl[...,None],0,1)
    return out
