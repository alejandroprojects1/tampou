import sys;from cena import *
w=int(sys.argv[1]);cv2.setNumThreads(1);os.makedirs('teste',exist_ok=True);T=[];G=[];st=['pet','caneta','eva','verde','mix']
for j in range(30):
    s=70000+w*1000+j;style=st[(j+w)%5];hard=[.15,.5,.9][j%3];im,t,P,info=scene(s,style,hard);f=f'teste/n{w}_{j:02d}{style}.jpg';save(f,im,random.Random(s).randint(62,88));T.append(dict(file=f,truth=t,pts=P,hard=hard,**info))
for j in range(12):
    s=80000+w*1000+j;style=st[(j+w)%5];tr=[90,180,270][j%3];im,t,P,info=scene(s,style,.5,turn=tr,bg='folha');f=f'teste/g{w}_{j:02d}{style}.jpg';save(f,im,78);G.append(dict(file=f,truth=t,pts=P,hard=tr,**info))
json.dump(T,open(f'teste/t{w}.json','w'));json.dump(G,open(f'teste/g{w}.json','w'))
