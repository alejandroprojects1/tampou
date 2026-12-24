# png -> webp recortado para o site
import sys;from PIL import Image
for c in ['azul','verm','amar']:
    a=Image.open(f'cap_{c}.png').convert('RGBA');bb=a.split()[3].point(lambda v:255 if v>128 else 0).getbbox();print(c,bb);a=a.crop(bb).resize((132,134),Image.LANCZOS);a.save(f'web/cap_{c}.webp',quality=88,method=6)
F=lambda p,o,w,q:(lambda a:a.resize((w,round(a.height*w/a.width)),Image.LANCZOS).save(o,quality=q,method=6,alpha_quality=80))(Image.open(p))
import os
for n,w,q in [('hero',1700,82),('monta',760,80),('fone',760,80),('chega',760,80)]:
    p=f'{n}.png' if os.path.exists(f'{n}.png') else 'monta.png';F(p,f'web/{n}.webp',w,q);print(n,os.path.getsize(f'web/{n}.webp'))
