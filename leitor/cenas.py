import sys;from cena import *
w,n=int(sys.argv[1]),int(sys.argv[2]);rnd=random.Random(w+321);os.makedirs('treino',exist_ok=True);T=[];cv2.setNumThreads(1)
for i in range(n):
    s=1200000+w*10000+i;st=rnd.choice(['pet','caneta','eva','verde','mix','branca','branca','cinza','preta','livre','livre','papel']);turn=rnd.choice([0,0,0,0,90,180,270]);im,t,P,info=scene(s,st,rnd.uniform(.1,1.05),split='train',turn=turn,out=rnd.choice([(720,960),(600,800)]))
    if rnd.random()<.12:im=np.repeat((im@np.array([.3,.59,.11],np.float32))[...,None],3,2)
    f=f'treino/m{w}_{i:03d}.jpg';save(f,im,rnd.randint(65,90));T.append(dict(file=f,truth=t,pts=P,turn=turn,**info))
json.dump(T,open(f'treino/t{w}.json','w'))
