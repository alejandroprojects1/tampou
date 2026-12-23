# coloca os pesos novos (pesos.json) dentro do aplicativo: python3 pesos.py ../index.html
import re,sys
f=sys.argv[1];s=open(f,encoding='utf-8').read();n=open('pesos.json').read().replace(' ','')
s,k=re.subn(r'const M=\{"l":.*?\};if\(!M\)',lambda m:'const M='+n+';if(!M)',s,count=1);assert k==1,'não achei os pesos no arquivo'
open(f,'w',encoding='utf-8').write(s);print('ok')
