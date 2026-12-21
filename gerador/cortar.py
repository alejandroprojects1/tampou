# Corta o branco em volta de cada imagem 3D (deixa só a matriz) e salva em jpg.
# Uso: python3 cortar.py fotos3d fotos3d-jpg
import sys, os, glob
from PIL import Image, ImageChops
src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
for f in sorted(glob.glob(os.path.join(src, '*.png'))):
    im = Image.open(f).convert('RGB'); bg = Image.new('RGB', im.size, (255, 255, 255))
    bb = ImageChops.difference(im, bg).convert('L').point(lambda v: 255 if v > 6 else 0).getbbox()
    p = 16; bb = (max(0, bb[0] - p), max(0, bb[1] - p), min(im.width, bb[2] + p), min(im.height, bb[3] + p))
    c = im.crop(bb); c = c.resize((1700, round(c.height * 1700 / c.width)), Image.LANCZOS) if c.width > 1700 else c
    c.save(os.path.join(dst, os.path.basename(f)[:-4] + '.jpg'), quality=80, optimize=True)
print('ok', dst)
