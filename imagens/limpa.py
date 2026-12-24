# tira a névoa das sombras e prepara as imagens da apostila: python limpa.py pasta_de_saida
import cv2, numpy as np, os, sys
D = sys.argv[1]; os.makedirs(D, exist_ok=True)
def le(f, forca=.72, corte=.09):
    a = cv2.imread(f, -1).astype(np.float32); al = a[..., 3:]/255; s = (a[..., :3].max(-1, keepdims=True) < 26) & (al < .995); al = np.where(s, np.clip((al-corte)/(1-corte), 0, 1)*forca, al)
    x = np.linspace(0, 1, al.shape[1])[None, :, None]; borda = np.clip(np.minimum(x, 1-x)/.05, 0, 1); al = np.where(s, al*borda, al)  # a sombra some antes da margem
    return a[..., :3], al
def fundo(f, o, cor=(255, 255, 255), w=None, q=88, **k):
    if not os.path.exists(f): return print('falta', f)
    c, al = le(f, **k); im = (c*al+np.float32(cor)*(1-al)).clip(0, 255).astype(np.uint8)
    if w: im = cv2.resize(im, (w, round(im.shape[0]*w/im.shape[1])), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(D, o), im, [cv2.IMWRITE_JPEG_QUALITY, q]); print(o, im.shape, os.path.getsize(os.path.join(D, o)))
def alfa(f, o, w=None, recorta=False, **k):
    if not os.path.exists(f): return print('falta', f)
    c, al = le(f, **k); im = np.dstack([c, al*255]).clip(0, 255).astype(np.uint8)
    if recorta: ys, xs = np.where(im[..., 3] > 128); im = im[ys.min():ys.max()+1, xs.min():xs.max()+1]
    if w: im = cv2.resize(im, (w, round(im.shape[0]*w/im.shape[1])), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(D, o), im); print(o, im.shape, os.path.getsize(os.path.join(D, o)))
alfa('capa.png', 'capa.png', 1800); fundo('obst.png', 'obst.jpg'); fundo('ades.png', 'adesivos.jpg')
for n in ('monta', 'fone', 'chega'): fundo(n+'.png', n+'.jpg', (244, 243, 242), 820)
for n in ('m1', 'm2'): alfa(n+'.png', n+'.png', forca=.6)
for n in ('azul', 'verm', 'amar'): alfa(f'cap_{n}.png', f'cap_{n}.png', recorta=True)
