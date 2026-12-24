import jax,jax.numpy as jnp,optax,numpy as np,glob,sys,json,base64,time
from functools import partial
EP=int(sys.argv[1]) if len(sys.argv)>1 else 14;C1,C2,C3,DN=20,32,40,56
X=[];Y=[]
for f in sorted(glob.glob('dados/tr*.npz')):
    d=np.load(f);X.append(d['x']);Y.append(d['y'])
X=np.concatenate(X);Y=np.concatenate(Y).astype(np.int32)
import os
RP=int(os.environ.get('RP','2'))
FT=len(sys.argv)>2 and sys.argv[2]!='0'
if 1:
    k=np.random.default_rng(int(sys.argv[3]) if len(sys.argv)>3 else 5).random(len(Y))<(float(sys.argv[2]) if FT else 1);X,Y=X[k],Y[k];mb=sorted(glob.glob('dados/colhido*.bin'));MX=[np.fromfile(f,np.uint8).reshape(-1,3,28,28) for f in mb];MY=[np.fromfile(f[:-3]+'y',np.uint8).astype(np.int32) for f in mb];MX=np.concatenate(MX);MY=np.concatenate(MY);hv=np.arange(len(MY))%12==0;HX,HY=MX[hv],MY[hv];MX,MY=MX[~hv],MY[~hv];X=np.concatenate([X]+[MX]*RP);Y=np.concatenate([Y]+[MY]*RP)

rng=np.random.default_rng(0);p=rng.permutation(len(Y));X,Y=X[p],Y[p];nv=4000;XV,YV=X[:nv],Y[:nv];X,Y=X[nv:],Y[nv:]
print(len(Y),np.bincount(Y),flush=True)
w=1/np.sqrt(np.bincount(Y,minlength=15)+50.);cw=jnp.array(w/w[Y].mean(),jnp.float32)
def init(k):
    ks=jax.random.split(k,5);he=lambda k,s,f:jax.random.normal(k,s)*np.sqrt(2/f)
    return [he(ks[0],(C1,3,3,3),27),jnp.zeros(C1),he(ks[1],(C2,C1,3,3),9*C1),jnp.zeros(C2),he(ks[2],(C3,C2,3,3),9*C2),jnp.zeros(C3),he(ks[3],(DN,C3*9),C3*9),jnp.zeros(DN),he(ks[4],(15,DN),DN)*.5,jnp.zeros(15)]
def cp(x,W,b):
    x=jax.lax.conv_general_dilated(x,W,(1,1),'SAME',dimension_numbers=('NCHW','OIHW','NCHW'))+b[None,:,None,None];return jax.lax.reduce_window(jax.nn.relu(x),-jnp.inf,jax.lax.max,(1,1,2,2),(1,1,2,2),'VALID')
def net(P,x,k=None):
    x=cp(x,P[0],P[1]);x=cp(x,P[2],P[3]);x=cp(x,P[4],P[5]);x=x.reshape(len(x),-1)
    if k is not None:x=x*jax.random.bernoulli(k,.88,x.shape)/.88
    return jax.nn.relu(x@P[6].T+P[7])@P[8].T+P[9]
def aug(x,y):
    q=rng.integers(0,4,len(y));out=x.copy();yy=y.copy()
    for r in (1,2,3):
        m=(q==r)&((y<4)|(y==14));out[m]=np.rot90(x[m],-r,(2,3));a=m&(y<4);yy[a]=(y[a]+r)%4
    # desloca até 1 célula, varia contraste, apaga um canto
    s=rng.integers(-1,2,(len(y),2))
    for dy in(-1,0,1):
        for dx in(-1,0,1):
            m=(s[:,0]==dy)&(s[:,1]==dx)
            if dy or dx:out[m]=np.roll(out[m],(dy,dx),(2,3))
    out=out.astype(np.float32)/255;out*=rng.uniform(.75,1.1,(len(y),3,1,1)).astype(np.float32);out[:,2]*=np.where(rng.random(len(y))<.3,rng.random(len(y)),1).astype(np.float32)[:,None,None];out+=rng.normal(0,.03,out.shape).astype(np.float32);return np.clip(out,0,1),yy
def loss(P,x,y,k):
    z=net(P,x,k);t=optax.smooth_labels(jax.nn.one_hot(y,15),.04);return (optax.softmax_cross_entropy(z,t)*cw[y]).mean()+1e-5*sum((a**2).sum() for a in P)
P=init(jax.random.PRNGKey(1))
if FT:
    N=json.load(open('pesos.json'));q=np.frombuffer(base64.b64decode(N['b']),np.int8);o=0;P=[]
    for sh,sc in N['l']:n=int(np.prod(sh));P.append(jnp.array(q[o:o+n].astype(np.float32)*sc).reshape(sh));o+=n
BS=256;st=len(Y)//BS;opt=optax.adamw(optax.cosine_onecycle_schedule(EP*st,1.6e-3 if FT else 3.5e-3,.15),weight_decay=1e-4);S=opt.init(P)
@jax.jit
def stepf(P,S,x,y,k):
    l,g=jax.value_and_grad(loss)(P,x,y,k);u,S=opt.update(g,S,P);return optax.apply_updates(P,u),S,l
f=jax.jit(net);key=jax.random.PRNGKey(3)
for e in range(EP):
    t=time.time();p=rng.permutation(len(Y));L=0
    for i in range(st):
        j=p[i*BS:(i+1)*BS];x,y=aug(X[j],Y[j]);key,k=jax.random.split(key);P,S,l=stepf(P,S,x,y,k);L+=float(l)
    z=np.array(f(P,XV.astype(np.float32)/255));pr=z.argmax(1);print(e,round(L/st,4),'val',round((pr==YV).mean(),4),'s/ nada',round((pr==YV)[YV!=14].mean(),4),round(time.time()-t,1),*([] if 0 else ['colhidos',round(float((np.array(f(P,HX.astype(np.float32)/255)).argmax(1)==HY).mean()),4)]),flush=True)
# int8 por camada
b=b'';ls=[]
for a in P:
    a=np.array(a);s=float(np.abs(a).max()/127) or 1e-6;q=np.clip(np.round(a/s),-127,127).astype(np.int8);b+=q.tobytes();ls.append([list(a.shape),float(f'{s:.6g}')])
json.dump({'l':ls,'b':base64.b64encode(b).decode()},open(os.environ.get('SAIDA','pesos.json'),'w'));Q=[];o=0
for sh,s in ls:n=int(np.prod(sh));Q.append(jnp.array(np.frombuffer(b[o:o+n],np.int8).astype(np.float32)*s).reshape(sh));o+=n
pr=np.array(f(Q,XV.astype(np.float32)/255)).argmax(1);print('int8 val',(pr==YV).mean(),'bytes',len(b));M=np.zeros((15,15),int);np.add.at(M,(YV,pr),1);print(M)
