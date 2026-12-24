# outras imagens da apostila: python extras3d.py capa|m1|m2|obst|adesivos saida.png largura altura amostras
import sys, os, math, random
QUAL, OUT, RW, RH, SPP = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
AQUI = os.path.dirname(os.path.abspath(__file__)); CENA = os.path.join(AQUI, 'cena_v2.py' if os.path.exists(os.path.join(AQUI, 'cena_v2.py')) else 'cena.py')
sys.argv = [CENA, 'x', OUT, str(RW), str(RH), str(SPP)]; __file__ = CENA
exec(open(CENA).read().split('# ---------- folha ----------')[0])
random.seed(7); rd = math.radians
def adesivo(loc, sym, color, rot=0):
    e = cap(loc, '', color, rot); zt = CAPH-.034; pt = mat('tinta_p', '#0e1014', .5)
    lathe([(1.12, zt), (1.12, zt+.018), (1.115, zt+.022), (.01, zt+.022)], 96, mat('papel', '#ffffff', .7), e, None, 'adesivo', 40)
    if sym in 'UDLR': g = empty((0, 0, 0), (0, 0, rd({'U': 0, 'L': 90, 'D': 180, 'R': -90}[sym])), e); poly([(x*.076, y*.076) for x, y in ARROW], zt+.022, .012, pt, g, .004)
    else: text('R' if sym == 'Q' else sym, 1.5, zt+.026, pt, e)
def esc(e, k): e.scale = (k, k, k); return e
if QUAL == 'capa':
    container((0, 0, 0), rd(-20), 2.62, esc(empty((0, 0, 0)), 6.4/2.62), (.12, .12))
    cap((-5.9, 1.4, 0), '', 'preta', 5); cap((-5.8, 1.45, 1.23), '', 'laranja', 25); cap((-5.95, 1.35, 2.46), '', 'branca', 60); cap((-5.85, 1.4, 3.69), 'U', 'verde', -14)
    h = esc(empty((6.3, 2.4, 0)), 1.12); barrel((0, 0, 0), '#d9382c', h, .4)
    h = esc(empty((8.6, .1, 0)), .98); tires((0, 0, 0), 3, h)
    h = empty((-9.1, 2.9, 0)); crate((0, 0, 0), 3.0, h, .3)
    h = esc(empty((3.6, 5.6, 0)), 1.75); flag((0, 0, 0), h)
    for i, (t, c) in enumerate([('Q', 'preta'), ('3', 'laranja'), ('R', 'branca'), ('U', 'verde'), ('Q', 'verm')]): cap((-6.6+i*3.05, -6.3-.12*math.sin(i*2), 0), t, c, random.uniform(-7, 7))
    cap((9.0, -4.2, 0), 'R', 'azul', 14, (0, 0)); cap((-9.6, -3.0, 0), '', 'amar', 0); cap((-9.5, -3.1, 1.23), 'L', 'amar', 12)
    P, T, LENS = (0, -46, 24), (-.2, -.7, 2.75), 78; KEY = (-24, -20, 32)
elif QUAL in ('m1', 'm2'):
    pr = [('R', 'azul'), ('R', 'verde'), ('U', 'amar'), ('U', 'laranja')] if QUAL == 'm1' else []  # no Mundo 2 as tampinhas do exemplo entram na página
    for i, (t, c) in enumerate(pr): cap((-6.6+i*3.12, -2.5, 0), t, c, random.uniform(-6, 6))
    container((0, 0, 0), rd(-16), 2.62, esc(empty((4.7, 2.5, 0)), 4.4/2.62), (-.25, -.2))
    P, T, LENS = (0, -40, 27), (-.4, -.2, 1.2), 74; KEY = (-24, -20, 32)
elif QUAL == 'obst':
    barrel((-6.4, 0, 0), '#d9382c'); tires((-3.2, 0, 0), 3); crate((0, 0, 0), 2.2, None, .18)
    for r in range(3):
        for i in range(4-(r % 2)): bag((3.6+(i+.5*(r % 2))*1.12, random.uniform(-.03, .03), .2+r*.34), None, random.uniform(-.06, .06), None, 1.16, .66)
    P, T, LENS = (0, -40, 26), (.2, 0, .9), 92; KEY = (-20, -18, 30)
elif QUAL == 'adesivos':
    for i, (t, c) in enumerate([('U', 'verm'), ('R', 'branca'), ('Q', 'preta'), ('2', 'verde'), ('D', 'amar'), ('Q', 'azul')]): adesivo(((i-2.5)*3.25, 0, 0), t, c, random.uniform(-6, 6))
    P, T, LENS = (0, -34, 34), (.15, 0, .5), 80; KEY = (-20, -18, 30)
bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, 0)); bpy.context.object.is_shadow_catcher = True
def area(loc, tgt, size, pw, col=(1, 1, 1)):
    l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = pw; l.color = col; o = bpy.data.objects.new('a', l); COL.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area(KEY, (0, 0, 0), 9, 17500, (1, .985, .96)); area((26, -18, 16), (0, -2, 0), 20, 2900, (.93, .96, 1)); area((4, 34, 22), (0, 0, 0), 22, 3800)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .64
c = bpy.data.cameras.new('c'); c.lens = LENS; o = bpy.data.objects.new('c', c); COL.objects.link(o); o.location = P; o.rotation_euler = (Vector(T)-Vector(P)).to_track_quat('-Z', 'Y').to_euler(); S.camera = o
S.render.engine = 'CYCLES'; C = S.cycles; C.samples = SPP; C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'; C.use_adaptive_sampling = True; C.adaptive_threshold = .02; C.max_bounces = 6; C.device = 'CPU'
S.render.film_transparent = True; S.render.resolution_x = RW; S.render.resolution_y = RH; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Khronos PBR Neutral'
S.render.filepath = os.path.abspath(OUT); bpy.ops.render.render(write_still=True)
