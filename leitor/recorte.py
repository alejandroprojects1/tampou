import numpy as np
G=28;RX=7/6;_o=((np.arange(G*3)+.5)/(G*3)*2-1)*RX   # 3 subamostras por célula
_c=((np.arange(G)+.5)/G*2-1)*RX;IN=np.hypot(*np.meshgrid(_c,_c))<=.86
def extract(img,cx,cy,r):
    """igual ao JS: grade 28x28 em volta da tampinha -> 3 canais (mais escuro, mais claro, cor diferente do fundo)"""
    H,W=img.shape[:2];xs=np.clip(np.floor(cx+_o*r).astype(int),0,W-1);ys=np.clip(np.floor(cy+_o*r).astype(int),0,H-1)
    p=img[ys][:,xs].reshape(G,3,G,3,3).mean((1,3));y=p@np.array([.3,.59,.11],np.float32);u=p[...,0]-p[...,1];v=.5*(p[...,0]+p[...,1])-p[...,2]
    y0,u0,v0=np.median(y[IN]),np.median(u[IN]),np.median(v[IN]);q=.12+.6*min(1,y0+.35*np.hypot(u0,v0))
    D=np.clip((y0-y)/(y0+.04),0,1);L=np.clip((y-y0)/(1.04-y0),0,1);C=np.clip(np.hypot(u-u0,v-v0)/q,0,1)
    n=max(.22,np.percentile(np.maximum(np.maximum(D,L),C*.8)[IN],95));return np.stack([np.clip(D/n,0,1),np.clip(L/n,0,1),C])
