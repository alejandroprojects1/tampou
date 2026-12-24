# junta a matriz (linhas nítidas, em perspectiva) com os objetos renderizados: python compor.py pasta saida fases.json [largura]
import sys, os, json, glob, numpy as np, cv2
SRC, DST, LV = sys.argv[1:4]; os.makedirs(DST, exist_ok=True); W = json.load(open(LV)); cam = json.load(open(os.path.join(SRC, 'camera.json')))
COR = [((227, 102, 18), (253, 240, 226))]*2  # BGR: linha e fundo da casa da bandeira (igual ao jogo)
for f in sorted(glob.glob(os.path.join(SRC, 'm*-f*.png'))):
    n = os.path.basename(f)[:-4]; w, i = int(n[1])-1, int(n[4:])-1; a = cv2.imread(f, -1).astype(np.float32); H, L = a.shape[:2]; K = 3
    if a.dtype != np.float32: a = a.astype(np.float32)
    M = cv2.getPerspectiveTransform(np.float32([(0, 0), (10, 0), (10, 8), (0, 8)]), np.float32([(x*L*K, y*H*K) for x, y in cam['cantos']]))
    p = lambda x, y: tuple(int(round(v)) for v in cv2.perspectiveTransform(np.float32([[(x, y)]]), M)[0, 0])
    q = lambda P, c, g: cv2.fillPoly(g, [np.int32([p(*t) for t in P])], c, cv2.LINE_AA)
    g = np.full((H*K, L*K, 3), 255, np.uint8); r = lambda x0, y0, x1, y1, c: q([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], c, g)
    r(-.02, -.02, 10.02, 8.02, (248, 249, 249)); t = .0125; cz = (201, 193, 186)
    for x in range(1, 10): r(x-t, 0, x+t, 8, cz)
    for y in range(1, 8): r(0, y-t, 10, y+t, cz)
    gx, gy = W[w]['levels'][i]['g']; c1, c0 = COR[w]; r(gx+.03, gy+.03, gx+.97, gy+.97, c1); r(gx+.09, gy+.09, gx+.91, gy+.91, c0)
    b = .03; esc = (150, 137, 127)
    for z in ((-b, -b, 10+b, b), (-b, 8-b, 10+b, 8+b), (-b, -b, b, 8+b), (10-b, -b, 10+b, 8+b)): r(*z, esc)
    g = cv2.resize(g, (L, H), interpolation=cv2.INTER_AREA).astype(np.float32); al = a[..., 3:]/255; som = (a[..., :3].max(-1, keepdims=True) < 26) & (al < .995)  # só sombra: mais leve e sem a névoa em volta
    leve = np.clip((al-.09)/.91, 0, 1)*.72; al = np.where(som, leve, al); o = a[..., :3]*al+g*(1-al)
    cv2.imwrite(os.path.join(DST, n+'.jpg'), np.clip(o, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 82])
