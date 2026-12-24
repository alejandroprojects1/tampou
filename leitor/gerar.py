import sys;from cena import *;from recorte import extract
CL={'U':0,'R':1,'D':2,'L':3}
def lab(t):return CL[t['d']] if t['t']=='A' else 4 if t['t']=='R' else 3+t['v']   # 2..9 -> 5..12 ; 13 girado ; 14 nada
def rsym(rnd):
    q=rnd.random();return {'t':'A','d':rnd.choice('UDLR')} if q<.25 else {'t':'R'} if q<.4 else {'t':'N','v':rnd.randint(2,9)}
STY=['pet','caneta','eva','eva','verde','mix','branca','branca','cinza','preta','livre','livre','livre','papel','papel']
def sombra(im,rnd):
    if rnd.random()>.6:return im
    H,W=im.shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32);a=rnd.uniform(0,6.3);o=rnd.uniform(-.24,.24)*W;d=(xx-W/2)*math.cos(a)+(yy-H/2)*math.sin(a)-o
    m=1/(1+np.exp(-np.clip(d/rnd.uniform(.5,4),-30,30)));return im*(1-m*rnd.uniform(.25,.68))[...,None]
def direct(rnd):
    S=rnd.randint(40,92);N=int(S*1.7);t=rsym(rnd);st=rnd.choice(STY);base=np.array(rnd.choice([(.95,.95,.95),(.95,.95,.95),(.76,.62,.47),(.45,.45,.47)]),np.float32)
    im=np.ones((N,N,3),np.float32)*base;y=lab(t)
    turn=0
    if t['t']!='A' and rnd.random()<.3:
        turn=rnd.choice([90,180,270]);sym180=t['t']=='N' and t['v'] in(8,6,9,2,5)
        if turn==180 and sym180:turn=rnd.choice([90,270])
        y=13
    rot=turn+(rnd.gauss(0,13) if rnd.random()<.7 else rnd.uniform(-34,34));rot=turn+max(-36,min(36,rot-turn))
    sh=(rnd.uniform(-.09,.09),rnd.uniform(0,.1));c=N/2
    for _ in range(rnd.choice([0,1,1,2])):
        a=rnd.choice([0,90,180,270])+rnd.uniform(-12,12);d=S*rnd.uniform(1.0,1.2);paste(im,cap(rsym(rnd),S,rnd,st,'train',rnd.gauss(0,12)),c+d*math.cos(math.radians(a)),c+d*math.sin(math.radians(a)),rnd,sh)
    if rnd.random()<.05:
        k=cap(t,S,rnd,st,'train',rot) # tampinha sem desenho
        k2=cap({'t':'R'},S,rnd,st,'train',0);yy,xx=np.mgrid[0:S,0:S];f=np.median(k2[S//2-3:S//2+3,2:S//5,:3],(0,1));k[...,:3]=f*(1-.1*(xx/S-.5))[...,None];y=14
    else:k=cap(t,S,rnd,st,'train',rot)
    paste(im,k,c,c,rnd,sh)
    # achatamento por perspectiva
    a=rnd.uniform(0,3.14);q=rnd.uniform(.84,1);R=np.array([[math.cos(a),-math.sin(a)],[math.sin(a),math.cos(a)]]);A=R@np.diag([1,q])@R.T;T=np.array([c,c])-A@np.array([c,c])
    im=cv2.warpAffine(im,np.hstack([A,T[:,None]]).astype(np.float32),(N,N),borderMode=cv2.BORDER_REPLICATE);im=degrade(sombra(im,rnd),rnd,rnd.uniform(.1,1),S/75)
    if rnd.random()<.15:im=np.repeat((im@np.array([.3,.59,.11],np.float32))[...,None],3,2)
    r=S/2*rnd.uniform(.84,1.08)*(.5+.5*q);return extract(im,c+rnd.gauss(0,.05)*S,c+rnd.gauss(0,.05)*S,r),y
def fromscene(seed):
    rnd=random.Random(seed);st=rnd.choice(STY);im,t,P,info=scene(seed,st,rnd.uniform(0,1),split='train',out=(540,720),turn=0);k=info['k'];o=[]
    for a,p in zip(t,P):
        for _ in range(3):o.append((extract(im,p[0]+rnd.gauss(0,.07)*k*2/2,p[1]+rnd.gauss(0,.07)*k,k*rnd.uniform(.86,1.1)),lab(a)))
    Q=np.array(P);mx=im.max(2);sat=(mx-im.min(2))/(mx+.05);n=0;tr=0
    while n<14 and tr<400:
        tr+=1;r=k*rnd.uniform(.5,1.4)
        if rnd.random()<.35:b=P[rnd.randrange(len(P))];an=rnd.uniform(0,6.3);d=k*rnd.uniform(.75,1.6);x,y=b[0]+d*math.cos(an),b[1]+d*math.sin(an)
        else:x,y=rnd.uniform(0,539),rnd.uniform(0,719)
        x,y=min(539,max(0,x)),min(719,max(0,y));
        if np.min(np.hypot(Q[:,0]-x,Q[:,1]-y))<k*.72:continue
        o.append((extract(im,x,y,r),14));n+=1
    if info['use']=='folha': # lugares vazios da folha: círculo tracejado com número impresso
        E=[(M,(27.5+31*c)*MM,(228+31.1*r)*MM) for r in range(2) for c in range(6) for M in [0]][len(t):];rnd.shuffle(E)
        if len(P)>=3 and E:
            j=np.arange(len(P));src=np.array([(27.5+31*(a%6),228+31.1*(a//6)) for a in j]);Am=np.hstack([src,np.ones((len(P),1))]);B=np.array(P);S,_,rk,_=np.linalg.lstsq(Am,B,rcond=None)
            if rk==3:
                for _,x,y in E[:5]:
                    q=np.array([x/MM,y/MM,1])@S
                    if 0<q[0]<540 and 0<q[1]<720:
                        for _ in range(2):o.append((extract(im,q[0]+rnd.gauss(0,.08)*k,q[1]+rnd.gauss(0,.08)*k,k*rnd.uniform(.86,1.14)),14))
    return o
if __name__=='__main__':
    w,nd,ns=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]);cv2.setNumThreads(1);X=[];Y=[];rnd=random.Random(w*7919+5);np.random.seed(w+77)
    for i in range(nd):
        x,y=direct(rnd);X.append((x*255).astype(np.uint8));Y.append(y)
    for i in range(ns):
        for x,y in fromscene(500000+w*100000+i):X.append((x*255).astype(np.uint8));Y.append(y)
    np.savez_compressed(f'dados/tr{w}.npz',x=np.array(X),y=np.array(Y,np.uint8));print(w,len(Y),np.bincount(Y))
