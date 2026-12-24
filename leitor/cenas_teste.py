import sys;from cena import *
# cenas_teste.py <n> <pasta> : 32 fotos em pé + 8 viradas, com tampinhas de qualquer cor
w,D=int(sys.argv[1]),sys.argv[2];os.makedirs(D,exist_ok=True);cv2.setNumThreads(1);T=[]
for j in range(40):
    s=930000+w*1000+j;style=NOVOS[(j+w)%5];hard=[.15,.5,.9][j%3];tr=0 if j<32 else [90,180,270][j%3]
    im,t,P,info=scene(s,style,hard if not tr else .5,turn=tr,bg='folha' if tr else None);f=f'{D}/c{w}_{j:02d}{style}.jpg';save(f,im,random.Random(s).randint(62,88));T.append(dict(file=f,truth=t,pts=P,hard=tr or hard,**info))
json.dump(T,open(f'{D}/t{w}.json','w'))
