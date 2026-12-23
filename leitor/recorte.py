import numpy as np
G=24;_o=(np.arange(G*3)+.5)/(G*3)*2-1   # 3 subamostras por célula
_c=(np.arange(G)+.5)/G*2-1;_RR=np.hypot(*np.meshgrid(_c,_c));IN=_RR<=.86;MK=(_RR<=.97)
def extract(img,cx,cy,r):
    """igual ao JS: grade 24x24 no quadrado da tampinha -> 3 canais (escuro, claro, perda de cor)"""
    H,W=img.shape[:2];xs=np.clip(np.floor(cx+_o*r).astype(int),0,W-1);ys=np.clip(np.floor(cy+_o*r).astype(int),0,H-1)
    p=img[ys][:,xs].reshape(G,3,G,3,3).mean((1,3))
    y=p@np.array([.3,.59,.11],np.float32);mx=p.max(2);s=(mx-p.min(2))/(mx+.03)
    y0=np.median(y[IN]);s0=np.median(s[IN]);D=np.clip((y0-y)/(y0+.04),0,1);L=np.clip((y-y0)/(1.04-y0),0,1)
    n=max(.22,np.percentile(np.maximum(D,L)[IN],95));C=np.clip((s0-s)/(s0+.08),0,1)
    o=np.stack([np.clip(D/n,0,1),np.clip(L/n,0,1),C]);return o*MK
