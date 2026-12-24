# imagem 3D de cada fase para a apostila (objetos e sombras com fundo transparente; a matriz entra depois, em compor.py)
# uso: python fases3d.py fases.json pasta amostras largura [1-12,2-15 ...]   (sem lista = as 100; pula as que já existem)
import sys, os, json, math, random, time
LV, OUTD, SPP, RW = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); SO = sys.argv[5].split(',') if len(sys.argv) > 5 else None
AQUI = os.path.dirname(os.path.abspath(__file__)); CENA = os.path.join(AQUI, 'cena.py' if not os.path.exists(os.path.join(AQUI, 'cena_v2.py')) else 'cena_v2.py')
sys.argv = [CENA, 'fase', 'x', sys.argv[4], '1', sys.argv[3]]; __file__ = CENA
exec(open(CENA).read().split('# ---------- folha ----------')[0])  # peças: contêiner, pneus, barril, caixa, sacos, bandeira
from bpy_extras.object_utils import world_to_camera_view as wcv
U = 3.1; GW, GH = 10, 8; X = lambda x: (x-(GW-1)/2)*U; Y = lambda y: ((GH-1)/2-y)*U
W = json.load(open(LV))
def area(loc, tgt, size, pw, col=(1, 1, 1)):
    l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = pw; l.color = col; o = bpy.data.objects.new('a', l); COL.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area((-34, -16, 46), (0, 0, 0), 10, 36000, (1, .985, .96)); area((36, -24, 22), (0, 0, 0), 26, 4600, (.93, .96, 1)); area((4, 44, 30), (0, 0, 0), 28, 6800)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .66
bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, 0)); bpy.context.object.is_shadow_catcher = True
c = bpy.data.cameras.new('c'); c.lens = 88; cam = bpy.data.objects.new('c', c); COL.objects.link(cam); S.camera = cam
EL = math.radians(60); T = Vector((0, .55, 0)); D = 84.5; cam.location = T+Vector((0, -math.cos(EL)*D, math.sin(EL)*D)); cam.rotation_euler = (T-cam.location).to_track_quat('-Z', 'Y').to_euler()
RH = round(RW*.74); S.render.resolution_x = RW; S.render.resolution_y = RH; bpy.context.view_layer.update()
pj = lambda x, y, z=0: (lambda v: (v.x, 1-v.y))(wcv(S, cam, Vector((x, y, z))))
json.dump({'cantos': [pj(a*GW*U/2, b*GH*U/2) for a, b in ((-1, 1), (1, 1), (1, -1), (-1, -1))], 'razao': RH/RW}, open(os.path.join(OUTD, 'camera.json'), 'w'))
print('cantos', [tuple(round(v, 3) for v in pj(a*GW*U/2, b*GH*U/2)) for a, b in ((-1, 1), (1, 1), (1, -1), (-1, -1))])
S.render.engine = 'CYCLES'; C = S.cycles; C.samples = SPP; C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'; C.use_adaptive_sampling = True; C.adaptive_threshold = .05; C.adaptive_min_samples = 6; C.max_bounces = 5; C.device = 'CPU'
S.render.film_transparent = True; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Khronos PBR Neutral'; S.render.use_persistent_data = True
FIXOS = set(COL.objects)
mat('mastro', '#596070', .4, .2)  # mastro escuro: aparece no papel branco
def esc(e, sx, sz=None): e.scale = (sx, sx, sz or sx); return e
def torre(x, y):
    kind = (x*7+y*13) % 3; g = empty((X(x), Y(y), .01)); n0 = set(COL.objects)
    if kind == 0:
        col = ('#d9382c', '#f3a81c', '#1f63d8')[(x+y) % 3]
        for k in range(2): esc(empty((0, 0, k*1.41), (0, 0, k*.5), g), .92, .612); barrel((0, 0, 0), col, COL.objects[-1])
    elif kind == 1: h = esc(empty((0, 0, 0), (0, 0, .3), g), .88); tires((0, 0, 0), 4, h)
    else: crate((0, 0, 0), 2.2, g); crate((.09, .06, 2.2), 1.55, g, -.35)
def muro(w):
    L = w['len']*U; h = w['o'] == 'h'; x0, y0 = (X(w['x'])-U/2, Y(w['y'])+U/2) if h else (X(w['x'])-U/2, Y(w['y'])+U/2)
    g = empty((x0, y0, .02), (0, 0, 0 if h else -math.pi/2)); n = 3*w['len']
    for r in range(3):
        k = n-(r % 2)
        for i in range(k): bag((((i+.5+(r % 2)*.5)*L/n), random.uniform(-.04, .04), .2+r*.33), g, random.uniform(-.06, .06), None, L/n*1.04, .64)
def fase(w, i):
    for o in list(COL.objects):
        if o not in FIXOS: bpy.data.objects.remove(o, do_unlink=True)
    for m in list(bpy.data.meshes):
        if not m.users: bpy.data.meshes.remove(m)
    random.seed(w*100+i); l = W[w]['levels'][i]; (sx_, sy_), (gx, gy) = l['s'], l['g']; n = math.hypot(gx-sx_, gy-sy_)
    container((X(sx_), Y(sy_), .01), 0, 2.56, None, ((gx-sx_)/n*.34, -(gy-sy_)/n*.3+.05))
    fl = empty((X(gx)-.85, Y(gy)+.75, .01)); n0 = set(COL.objects); flag((0, 0, 0), fl)
    for o in set(COL.objects)-n0:
        if o.type == 'MESH' and len(o.data.vertices) == 49: o.scale = (1.5, 1.5, 1)  # mastro mais grosso
    for t in l.get('towers') or []: torre(*t)
    for m in l.get('walls') or []: muro(m)
    P = []
    def q(x, y, h, m=.6): P.extend([pj(X(x)+a*U, Y(y)+b*U, z) for a in (-m, m+.75) for b in (-m, m+.75) for z in (0, h)])
    q(sx_, sy_, 2.6); q(gx, gy, 4); [q(*t, 4) for t in l.get('towers') or []]
    for m in l.get('walls') or []: q(m['x'], m['y'], 1.2, .8); q(m['x']+(m['len']-1 if m['o'] == 'h' else 0), m['y']+(0 if m['o'] == 'h' else m['len']-1), 1.2, .8)
    xs, ys = [p[0] for p in P], [p[1] for p in P]; R = S.render; R.use_border = True; R.use_crop_to_border = False
    R.border_min_x, R.border_max_x, R.border_min_y, R.border_max_y = max(0, min(xs)), min(1, max(xs)), max(0, 1-max(ys)), min(1, 1-min(ys))
    t0 = time.time(); R.filepath = os.path.join(os.path.abspath(OUTD), f'm{w+1}-f{i+1:02d}.png'); bpy.ops.render.render(write_still=True); print(f'FASE {w+1}.{i+1} {time.time()-t0:.1f}s area {(R.border_max_x-R.border_min_x)*(R.border_max_y-R.border_min_y):.2f}', flush=True)
for w in range(len(W)):
    for i in range(len(W[w]['levels'])):
        if SO and f'{w+1}-{i+1}' not in SO: continue
        if not SO and os.path.exists(os.path.join(OUTD, f'm{w+1}-f{i+1:02d}.png')): continue
        fase(w, i)
print('FIM', flush=True)
