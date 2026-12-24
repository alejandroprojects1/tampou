import sys,os;from tampinhas import *
LV=json.load(open(B+'../gerador/fases.json'));PAGES=sorted(glob.glob(B+'paginas/p-*.jpg'))
def pagefile(w,i):n=5+i if w==0 else 56+i;return B+f'paginas/p-{n:03d}.jpg'
MM=130/25.4
def table(W,H,rnd):
    base=np.array(rnd.choice([(.76,.62,.47),(.62,.46,.32),(.85,.84,.82),(.45,.45,.47),(.93,.93,.92),(.3,.22,.17),(.55,.68,.62)]),np.float32)
    a=np.ones((H,W,3),np.float32)*base
    if base[0]>base[2]+.08: # veios de madeira
        n=cv2.resize(np.random.normal(0,1,(max(2,H//4),max(2,W//160))).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC);n+=.6*cv2.resize(np.random.normal(0,1,(H//2,W//60+2)).astype(np.float32),(W,H));a*=(1+.07*n)[...,None]
    return np.clip(a+np.random.normal(0,.012,(H,W,1)),0,1).astype(np.float32)
def paste(img,c,cx,cy,rnd,sh=True):
    S=c.shape[0];x0,y0=int(round(cx-S/2)),int(round(cy-S/2));H,W=img.shape[:2]
    if sh:
        dx,dy=sh;P=S//3;a=np.pad(c[...,3],P);a=cv2.GaussianBlur(a,(0,0),S*.06)*.45;X0,Y0=x0-P+int(dx*S),y0-P+int(dy*S)
        xa,ya,xb,yb=max(0,X0),max(0,Y0),min(W,X0+a.shape[1]),min(H,Y0+a.shape[0])
        if xb>xa and yb>ya:img[ya:yb,xa:xb]*=(1-a[ya-Y0:yb-Y0,xa-X0:xb-X0])[...,None]
    xa,ya,xb,yb=max(0,x0),max(0,y0),min(W,x0+S),min(H,y0+S)
    if xb<=xa or yb<=ya:return
    k=c[ya-y0:yb-y0,xa-x0:xb-x0];al=k[...,3:];img[ya:yb,xa:xb]=img[ya:yb,xa:xb]*(1-al)+k[...,:3]*al
def degrade(img,rnd,hard,scale=1.):
    """luz, sombra, cor, foco, tremido, ruído"""
    H,W=img.shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32);a=rnd.uniform(0,6.3);g=((xx/W-.5)*math.cos(a)+(yy/H-.5)*math.sin(a))
    L=1+g*rnd.uniform(0,.55*hard)
    if rnd.random()<.25+.45*hard: # sombra da mão/celular
        c=np.array([rnd.uniform(0,W),rnd.uniform(0,H)]);n=rnd.randint(4,7);r=rnd.uniform(.25,.6)*max(W,H);P=[c+r*rnd.uniform(.6,1.1)*np.array([math.cos(t),math.sin(t)]) for t in np.linspace(0,6.28,n,endpoint=False)]
        s=np.zeros((H,W),np.float32);cv2.fillPoly(s,[np.array(P).astype(np.int32)],1.);s=cv2.GaussianBlur(s,(0,0),rnd.uniform(4,40)*scale);L=L*(1-s*rnd.uniform(.2,.2+.4*hard))
    img=img*L[...,None]
    wb=rnd.uniform(-1,1)*(.08+.22*hard);img=img*np.array([1+wb*.8,1+abs(wb)*.1,1-wb],np.float32)*rnd.uniform(.95-.4*hard,1.02+.12*hard)
    s=rnd.uniform(.4,.7+1.2*hard)*scale;img=cv2.GaussianBlur(img,(0,0),s)
    if rnd.random()<.45*hard: # tremido
        l=max(3,int(rnd.uniform(3,10)*scale));K=np.zeros((l,l),np.float32);an=rnd.uniform(0,3.14);c=(l-1)/2;cv2.line(K,(int(round(c-math.cos(an)*c)),int(round(c-math.sin(an)*c))),(int(round(c+math.cos(an)*c)),int(round(c+math.sin(an)*c))),1.);img=cv2.filter2D(img,-1,K/K.sum())
    sg=rnd.uniform(.005,.012+.022*hard);img=img+np.random.normal(0,sg,img.shape)+cv2.resize(np.random.normal(0,sg*.8,(H//3+1,W//3+1,3)),(W,H))
    img=np.clip(img,0,1);gm=rnd.uniform(.88,1.15);return img**gm
def scene(seed,style='pet',hard=.5,frame=None,turn=0,split='test',lw=None,out=(960,1280),bg=None,prog=None):
    rnd=random.Random(seed);np.random.seed(seed%2**31)
    w,i=(rnd.randrange(2),rnd.randrange(50)) if lw is None else lw
    if prog is None:
        prog=LV[w]['levels'][i]['sol']
        if rnd.random()<.45: # programa qualquer (certo ou errado)
            n=rnd.randint(2,12);prog=[]
            for _ in range(n):q=rnd.random();prog.append({'t':'A','d':rnd.choice('UDLR')} if q<.62 else {'t':'R'} if q<.8 else {'t':'N','v':rnd.randint(2,9)})
    use=bg or ('mesa' if rnd.random()<.18 else 'folha');D=int(28*MM);truth=[];pts=[]
    shd=(rnd.uniform(-.09,.09),rnd.uniform(.0,.1))
    if use=='folha':
        pg=cv2.imread(pagefile(w,i))[...,::-1].astype(np.float32)/255
        if rnd.random()<.45:pg=np.repeat((pg@np.array([.3,.59,.11],np.float32))[...,None],3,2)
        pg=pg*.95;M=int(60*MM);H,W=pg.shape[:2];img=table(W+2*M,H+2*M,rnd);img[M:M+H,M:M+W]=pg
        for j,t in enumerate(prog):
            r,c=divmod(j,6);cx=M+(27.5+31*c)*MM+rnd.gauss(0,1.6)*MM;cy=M+(228+31.1*r)*MM+rnd.gauss(0,1.6)*MM
            paste(img,cap(t,D,rnd,style,split,rnd.gauss(0,11)),cx,cy,rnd,shd);truth.append(t);pts.append((cx,cy))
        fr=frame or rnd.choice(['tamp','tamp','meia','cheia'])
        y0={'tamp':M+190*MM,'meia':M+95*MM,'cheia':M-10*MM}[fr];box=[M-8*MM,y0,M+W+8*MM,M+H+(10 if fr!='tamp' else 25)*MM]
    else:
        per=6 if len(prog)>6 else len(prog);rows=math.ceil(len(prog)/per);W,H=int((per*34+40)*MM),int((rows*38+60)*MM);W=max(W,int(120*MM));H=max(H,int(W*.7));img=table(W,H,rnd)
        for j,t in enumerate(prog):
            r,c=divmod(j,per);cx=W/2+(c-(per-1)/2)*32*MM+rnd.gauss(0,1.5)*MM;cy=H/2+(r-(rows-1)/2)*34*MM+rnd.gauss(0,2)*MM
            paste(img,cap(t,D,rnd,style,split,rnd.gauss(0,12)),cx,cy,rnd,shd);truth.append(t);pts.append((cx,cy))
        box=[0,0,W,H]
    if hard>.3 and rnd.random()<.35: # dedo / mão entrando na imagem
        sk=np.array(rnd.choice([(.87,.66,.53),(.62,.42,.3),(.4,.26,.18),(.93,.75,.64)]),np.float32);x=rnd.choice([box[0]+5*MM,box[2]-5*MM]);y=rnd.uniform(box[1],box[3]);ly=np.zeros(img.shape[:2],np.float32)
        cv2.ellipse(ly,(int(x),int(y)),(int(28*MM),int(9*MM)),rnd.uniform(-40,40),0,360,1.,-1,cv2.LINE_AA);P=np.array(pts)
        if not len(P) or np.min(np.hypot(P[:,0]-x,P[:,1]-y))>32*MM:
            ly=cv2.GaussianBlur(ly,(0,0),3)[...,None];img=img*(1-ly)+sk*ly
    # câmera: enquadra com folga, inclina e gira um pouco
    OW,OH=out;bw,bh=box[2]-box[0],box[3]-box[1];cx,cy=(box[0]+box[2])/2,(box[1]+box[3])/2;k=min(OW/bw,OH/bh)*rnd.uniform(.86,1.0)
    a=math.radians(rnd.gauss(0,3+5*hard)+turn);src=np.array([[0,0],[img.shape[1],0],[img.shape[1],img.shape[0]],[0,img.shape[0]]],np.float32)
    f=1.25*max(OW,OH);tx,ty=math.radians(rnd.gauss(0,4+9*hard)),math.radians(rnd.gauss(0,3+5*hard))
    Rz=np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]);Rx=np.array([[1,0,0],[0,math.cos(tx),-math.sin(tx)],[0,math.sin(tx),math.cos(tx)]]);Ry=np.array([[math.cos(ty),0,math.sin(ty)],[0,1,0],[-math.sin(ty),0,math.cos(ty)]]);RR=Rx@Ry@Rz
    if turn%180:k=min(OW/bh,OH/bw)*rnd.uniform(.86,1.)
    def pr(p):q=RR@np.array([(p[0]-cx)*k,(p[1]-cy)*k,0]);z=1+q[2]/f;return [q[0]/z+OW/2,q[1]/z+OH/2]
    HM=cv2.getPerspectiveTransform(src,np.array([pr(p) for p in src],np.float32));im=cv2.warpPerspective(img,HM,(OW,OH),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_CONSTANT,borderValue=(.12,.11,.1))
    im=degrade(im.astype(np.float32),rnd,hard);P=[pr(p) for p in pts]
    return im,truth,P,dict(w=w,i=i,use=use,style=style,k=k*D/2)
def save(p,im,q=80):cv2.imwrite(p,(np.clip(im,0,1)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,q])
