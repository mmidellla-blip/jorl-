"""The five lesson films. Every beat follows the narration timing in films-voiced/manifest.json.

  blender -b --factory-startup -P films.py -- <seq|num|ko|en|make> <outdir> [--still 1.0,4.5] [--scale 50] [--samples 64] [--from N --to N]

Finished frames are skipped, so an interrupted render resumes with the same command.
"""
import argparse, pathlib, random, sys, time
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import felt as F
from felt import *

FONT = HERE.parent / 'local' / 'film' / 'font.ttf'
CUR = [0]
CAMS, EXTRA = [], []           # (start second, camera); objects animated besides dolls


# ---------- prop library ----------
def proto(name, build):
    """Build once in a hidden collection; instance many times."""
    sc = bpy.context.scene.collection; before = set(sc.objects); build()
    col = bpy.data.collections.new(name)
    for o in [o for o in sc.objects if o not in before]: sc.objects.unlink(o); col.objects.link(o)
    return col


def put(col, loc, scale=1, rot=0, tilt=0, parent=None):
    e = empty(col.name, parent, loc); e.instance_type = 'COLLECTION'; e.instance_collection = col
    e.scale = (scale,) * 3; e.rotation_euler = (tilt, 0, rot)
    return e


def height(x, y):
    d = max(0, abs(x) - 5.5) + max(0, y - 3.5)
    return .05 * math.sin(.9 * x + 1) * math.cos(.7 * y) * min(1, d) + .035 * d * math.sin(.35 * x + .4 * y) ** 2


def ground(color, blade, length=.13):
    def grid(x0, x1, y0, y1, n, m):
        vs = [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * j / m) for j in range(m + 1) for i in range(n + 1)]
        me = bpy.data.meshes.new('ground'); me.from_pydata([(x, y, height(x, y)) for x, y in vs], [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)])
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); return me
    add('ground', grid(-40, 40, -14, 46, 160, 120), felt(color, 1.2))
    a = add('grass', grid(-8, 8, -7, 4.5, 60, 44), felt(blade, 1.6), loc=(0, 0, .002)); fuzz(a, 2300, length, .0075, 5, 1.6)
    b = add('grass-far', grid(-17, 17, 4.5, 16, 60, 24), felt(blade, 1.6), loc=(0, 0, .002)); fuzz(b, 420, length * 1.5, .014, 6, 1.6)


def hills(colors):
    rnd = random.Random(4)
    for i, (x, y, w, h) in enumerate([(-15, 27, 13, 5.2), (0, 33, 17, 6.4), (15, 28, 12, 4.8), (-7, 22, 9, 2.7), (9, 21, 9, 2.5)]):
        o = mesh('hill', ball((0, 0, 0), (w, 5, h)), felt(colors[i % len(colors)], .9), .3, None, (x, y, -.6), wobble=.08, seed=i)
        fuzz(o, 260, .16, .012, i)


def cloud_proto(color='#fbfaf6'):
    def b():
        o = mesh('cloud', union(ball((0, 0, 0), (1.2, .7, .62)), ball((-1, 0, -.15), (.75, .5, .42)), ball((1.05, 0, -.12), (.85, .55, .46)), ball((.35, 0, .42), (.72, .55, .5)), k=.3), felt(color, 2), .07, wobble=.04)
        fuzz(o, 900, .16, .006, 3, 2)
    return proto('cloud', b)


def tree_proto(leaf, name='tree', seed=1, poms=26):
    pom = proto(name + '-pom', lambda: fuzz(mesh('pom', ball((0, 0, 0), (.5, .5, .46)), felt(leaf, 3), .06, wobble=.04), 1500, .085, .006, 2, 1.6))
    pom2 = proto(name + '-pom2', lambda: fuzz(mesh('pom', ball((0, 0, 0), (.46, .46, .42)), felt(lighter(leaf), 3), .06, wobble=.04), 1500, .085, .006, 7, 1.6))

    def b():
        mesh('trunk', union(capsule((0, 0, -.3), (.05, 0, 1.5), .34, .2), capsule((.05, 0, 1.3), (-.75, .1, 2.4), .15, .08), capsule((.05, 0, 1.4), (.8, -.05, 2.5), .15, .08), capsule((.05, 0, 1.4), (.05, 0, 2.7), .15, .08), k=.15), felt('#7a5238', 4), .05)
        rnd = random.Random(seed)
        for i in range(poms):
            a = i * 2.399963; zz = 1 - 2 * (i + .5) / poms; r = math.sqrt(1 - zz * zz)
            put(pom if i % 3 else pom2, (1.3 * r * math.cos(a), 1.0 * r * math.sin(a), 3.1 + 1.05 * zz), rnd.uniform(.85, 1.2), rnd.uniform(0, 6))
    return proto(name, b)


def lighter(h, k=.22):
    h = h.lstrip('#'); return '#' + ''.join(f'{int(int(h[i:i + 2], 16) * (1 - k) + 255 * k):02x}' for i in (0, 2, 4))


def bush_proto(c, name):
    def b():
        o = mesh('bush', union(ball((0, 0, .3), (.8, .6, .62)), ball((-.65, 0, .2), (.5, .45, .42)), ball((.68, .05, .22), (.55, .45, .46)), k=.15), felt(c, 3), .06, wobble=.04); fuzz(o, 900, .1, .007, 4, 1.8)
    return proto(name, b)


def flower_proto(petal, name, centre='#f0bf3f'):
    def b():
        tube('stem', [(0, 0, -.05), (.02, 0, .2), (0, 0, .42)], .018, felt('#5f8a44'))
        for i in range(5):
            a = i * 2 * math.pi / 5; e = empty('p', None, (0, -.02, .5)); e.rotation_euler = (0, a, 0)
            o = mesh('petal', ball((0, 0, .1), (.075, .032, .105)), felt(petal, 6), .016, e, wobble=0); fuzz(o, 4000, .02, .0025, i)
        o = mesh('eye', ball((0, -.045, .5), (.06, .04, .06)), felt(centre, 6), .014, wobble=0); fuzz(o, 5000, .02, .0025)
        for s in (-1, 1): mesh('leaf', ball((s * .09, 0, .12), (.09, .02, .04)), felt('#6f9a50'), .014, wobble=0)
    return proto(name, b)


def scatter(protos, n, seed, region, avoid, scale=(.8, 1.3)):
    rnd = random.Random(seed); k = 0
    while k < n:
        x, y = rnd.uniform(*region[0]), rnd.uniform(*region[1])
        if avoid(x, y): continue
        put(rnd.choice(protos), (x, y, height(x, y)), rnd.uniform(*scale), rnd.uniform(-.5, .5)); k += 1


def star_shape(R=.62, r=.33, depth=.17):
    pts = [((R if i % 2 == 0 else r) * math.sin(i * math.pi / 5), (R if i % 2 == 0 else r) * math.cos(i * math.pi / 5)) for i in range(10)]
    dense = [tuple(np.array(pts[i]) * (1 - t) + np.array(pts[(i + 1) % 10]) * t) for i in range(10) for t in (0, .33, .67)]
    return cushion(dense, depth, .13, .02)


def arrow_card(name, color='#5fa08c'):
    e = empty(name); o = mesh('card', box((0, 0, .36), (.62, .07, .36), .07), felt('#f7efdf', 5), .03, e); fuzz(o, 5000, .016, .0025)
    a = [(-.38, .27), (.06, .27), (.06, .12), (.44, .36), (.06, .60), (.06, .45), (-.38, .45)]
    o = mesh('arrow', cushion(a, .05, .035, .0, smooth=False), felt(color, 6), .014, e, (0, -.075, 0), wobble=0); fuzz(o, 5000, .022, .0025)
    EXTRA.append(e); return e


def apple(name, size=1):
    e = empty(name)
    pr = [ball((0, 0, .36), (.42, .4, .36)), ball((-.13, 0, .4), (.3, .34, .32)), ball((.13, 0, .4), (.3, .34, .32))]
    o = mesh('apple', cut(union(*pr, k=.1), ball((0, 0, .8), (.13, .13, .11))), felt('#cf3a32', 5), .025, e); fuzz(o, 3200, .032, .003)
    tube('stem', [(0, 0, .62), (.02, 0, .76), (.07, 0, .86)], .026, felt('#6b4630'), e)
    l = mesh('leaf', ball((0, 0, 0), (.16, .03, .08)), felt('#6d9c46'), .016, e, (.2, 0, .82), wobble=0); l.rotation_euler.y = -.45; fuzz(l, 4000, .02, .0025)
    e.scale = (size,) * 3; EXTRA.append(e); return e


def text(body, size, mat, parent, loc):
    c = bpy.data.curves.new('text', 'FONT'); c.body = body; c.size = size; c.align_x = 'CENTER'; c.align_y = 'CENTER'
    c.font = bpy.data.fonts.load(str(FONT)); c.extrude = .02; c.bevel_depth = .006
    o = add('text', c, mat, parent, loc); o.rotation_euler.x = math.pi / 2; return o


def card(name, w, h, body=None, size=.6, back='#f7efdf', ink='#3b3230'):
    e = empty(name); o = mesh('card', box((0, 0, h / 2), (w / 2, .07, h / 2), .07), felt(back, 5), .03, e); fuzz(o, 5000, .015, .0025)
    if body: text(body, size, felt(ink, 8), e, (0, -.105, h / 2))
    EXTRA.append(e); return e


def pop(o, t, at, scale=1):
    s = max(.0001, spring(t, at) * scale); o.scale = (s,) * 3


def sparkles(n, centre, radius, at, colors, seed=1, size=.055):
    """Felt confetti burst; returns an updater."""
    rnd = random.Random(seed); bits = []
    for i in range(n):
        o = mesh('bit', ball((0, 0, 0), size) if i % 2 else star_shape(size * 1.6, size * .8, size * .5), felt(colors[i % len(colors)]), size * .28, wobble=0)
        a, b = rnd.uniform(0, 2 * math.pi), rnd.uniform(.1, 1); bits.append((o, math.cos(a) * radius * rnd.uniform(.6, 1.2), rnd.uniform(-.5, .3), b * radius, rnd.uniform(-6, 6))); EXTRA.append(o)

    def up(t):
        for o, dx, dy, up_, spin in bits:
            u = t - at; g = 1 - math.exp(-3.2 * max(0, u)); s = clamp(u / .12) * (1 - ease(u, 1.5, 2.3))
            o.location = (centre[0] + dx * g, centre[1] + dy * g, centre[2] + up_ * g * 1.2 - .42 * max(0, u) ** 2); o.rotation_euler = (spin * u * .3, spin * u * .4, 0); o.scale = (max(.0001, s),) * 3
    return up


def cam(start, name, loc, target, lens=50, fstop=4, to=None, dur=3, focus=None):
    c = camera(name, loc, target, lens, focus, fstop); CAMS.append((start, c, Vector(loc), Vector(target), Vector(to or loc), dur)); return c


def outdoor(leafs, bushes, flowers, sky=('#4a9fe0', '#cfe8f2'), hill=('#8fb85a', '#a3c768', '#7fae6a'), soil=('#86a648', '#9aba50'), clouds=True, seed=2, avoid=None):
    world(*sky, .8); ground(*soil); hills(hill)
    if clouds:
        c = cloud_proto()
        for i, (x, y, z, s) in enumerate([(-9, 26, 9.6, 1.5), (3.4, 30, 11.4, 1.9), (12, 27, 9.0, 1.35), (-19, 30, 12, 1.8)]): put(c, (x, y, z), s, i * .4)
    trees = [tree_proto(l, 'tree%d' % i, i + 1) for i, l in enumerate(leafs)]
    for i, (x, y, s) in enumerate([(-6.6, 5.2, 1.25), (7.6, 7.2, 1.2), (-11, 11, 1.3), (12, 12, 1.4), (3.4, 14.5, 1.05), (-3.6, 16, 1.0)]): put(trees[i % len(trees)], (x, y, height(x, y)), s, i * 1.3)
    bs = [bush_proto(b, 'bush%d' % i) for i, b in enumerate(bushes)]
    for i, (x, y, s) in enumerate([(-4.4, 5.4, .95), (5.2, 5.2, 1.05), (-8.4, 6.4, 1.2), (9.6, 5.6, 1.2), (.8, 8.6, 1.0), (-1.6, 9.2, .9), (3.1, 7.6, .8)]): put(bs[i % len(bs)], (x, y, height(x, y)), s, i)
    fl = [flower_proto(p, 'flower%d' % i) for i, p in enumerate(flowers)]
    av = avoid or (lambda x, y: abs(x) < 4.8 and y < 1.7)
    scatter(fl, 60, seed, ((-8, 8), (-3.6, 6)), av)
    return fl


# ---------- films: each returns (seconds, update(t)) ----------
def seq():
    outdoor(['#e79aa8', '#8fb35f'], ['#6f9a50', '#85ab5a'], ['#f3a7a8', '#fbf6ea', '#f0c657', '#b79bd0'])
    sun((50, 0, -42), 4.2); area((3, -8, 5), (0, 0, 1), 6, 260, '#fff1dc')
    X = [-2.7, 0, 2.7]; tiles = []
    for x, c in zip(X, ['#9dc48a', '#8fbcd4', '#eba38f']):
        o = mesh('tile', box((0, 0, .07), (1.12, .82, .16), .12), felt(c, 4), .035, None, (x, 0, .03)); fuzz(o, 2400, .035, .0035); tiles.append(o); EXTRA.append(o)
    path = mesh('path', box((0, 0, 0), (4.35, 1.12, .08), .07), felt('#ead9b8', 3), .05, None, (0, 0, .02)); fuzz(path, 1300, .04, .004)
    d = iti(.72); a1, a2 = arrow_card('a1'), arrow_card('a2'); base = .24
    for a, x in ((a1, -1.35), (a2, 1.35)): a.location = (x, -1.28, .06); a.rotation_euler.x = -.16
    st = empty('star'); o = mesh('star', star_shape(), felt('#f2b632', 5), .022, st, wobble=0); fuzz(o, 3600, .035, .0032); EXTRA.append(st)
    glow = bpy.data.lights.new('glow', 'POINT'); glow.color = srgb('#ffd27a')[:3]; glow.shadow_soft_size = .5; glow.energy = 25; add('glow', glow, None, st, (0, -.7, 0))
    b1 = sparkles(16, (2.7, -.3, 2.2), 1.7, 8.75, ['#f2b632', '#eba38f', '#8fbcd4', '#9dc48a'])
    cam(0, 'A', (-1.7, -7.4, 1.8), (-1.3, 0, 1.45), 42, 4, (-1.4, -6.8, 1.8), 1.8, (-2.7, -.4, 1.2))
    cam(1.7083, 'B', (.1, -11.2, 2.7), (.0, 0, 1.6), 42, 5.6, (-.1, -10.6, 2.6), 2.6, (-1, -.6, 1))
    cam(4.1667, 'C', (-.3, -7.4, 1.85), (-.5, 0, 1.3), 42, 4, (-.4, -7.0, 1.8), 2.2, (0, -.4, 1.2))
    cam(6.2917, 'D', (.3, -11.2, 2.7), (.4, 0, 1.6), 42, 5.6, (.6, -10.6, 2.6), 2.3, (1, -.6, 1))
    cam(8.5, 'E', (1.0, -10.8, 2.1), (1.25, 0, 1.95), 42, 4.5, (1.2, -10.0, 2.1), 4, (2.7, -.4, 1.5))

    def up(t):
        p1, z1, q1 = hop(t, 3.25, 4.12, .85); p2, z2, q2 = hop(t, 7.35, 8.3, .85)
        cheer = 0; cz = cq = 0
        for a in (9.35, 10.2):
            _, z, q = hop(t, a, a + .5, .38, .16, .3)
            if a - .16 < t < a + .8: cz += z; cq += q
        x = X[0] + 2.7 * (p1 + p2); air = z1 + z2
        breath = .012 * math.sin(t * 3.4)
        lookx = .9 if t < 1.9 else .7 * (1 - ease(t, 4.2, 4.5)) + .8 * ease(t, 6.4, 6.6) * (1 - ease(t, 8.5, 8.8))
        lookz = .6 if t < 1.8 else -.7 * bump(t, 1.9, 3.1) - .7 * bump(t, 6.3, 7.2) + .9 * ease(t, 8.6, 8.9)
        wave = .25 * math.sin(t * 9) * ease(t, 8.8, 9.1)
        up_ = 2.3 * ease(t, 8.7, 9.0); point = 1.5 * ease(t, .5, .8) * (1 - ease(t, 1.5, 2.0))
        fly = 1.5 * (bump(t, 3.1, 4.3) + bump(t, 7.2, 8.5)); nod = .5 * bump(t, 4.2, 5.4)
        m = 'o' if t < 1.0 else 'smile' if t < 3.2 else 'o' if t < 4.15 else 'open' if t < 5.6 else 'smile' if t < 7.3 else 'o' if t < 8.3 else 'open'
        d.pose(x, 0, base + air + cz, q1 + q2 + cq + breath, .1 * (bump(t, 3.0, 4.1) + bump(t, 7.1, 8.3)) + .05 * math.sin(t * 5) * ease(t, 9, 9.4), -.18 * bump(t, .2, 4) + .1 * ease(t, 9, 10),
               (.25 + fly + up_ + wave + nod, .25 + fly + up_ - wave + point + nod), (lookx, lookz), blinks(t, [1.25, 2.9, 5.3, 6.9, 10.9]), .5 + .7 * bump(t, .2, 1.5) + .6 * ease(t, 8.5, 8.8),
               0, m, [(-.05 * air, .12 * air), (.05 * air, .02 * air)])
        d.extra['hat'].location.z = 1.76 + .16 * max(0, bump(t, 3.55, 4.3)) + .16 * max(0, bump(t, 7.7, 8.5)) + .12 * bump(t, 9.5, 10) + .12 * bump(t, 10.35, 10.85)
        pop(a1, t, 1.85); pop(a2, t, 6.4)
        for i, (o, at) in enumerate(zip(tiles, (-9, 4.12, 8.3))): o.location.z = .03 - .07 * bump(t, at, at + .35); s = 1 + .05 * bump(t, at, at + .6); o.scale = (s, s, 1)
        k = ease(t, 8.6, 9.2); st.location = (2.7 + .55 * (1 - k), .1 - .55 * k, 2.75 + .08 * math.sin(t * 2.2) + .1 * k); st.rotation_euler = (0, .13 * math.sin(t * 1.7), .3 * math.sin(t * 1.1)); s = .85 + .18 * bump(t, 8.7, 9.3) + .1 * k; st.scale = (s,) * 3
        b1(t)
    return 12.5, d, up


def table(w, dpt, h):
    e = empty('table'); mesh('top', box((0, 0, h), (w, dpt, .09), .07), wood('#a8713f'), .035, e)
    for x in (-w + .3, w - .3):
        for y in (-dpt + .2, dpt - .2): mesh('leg', capsule((x, y, 0), (x * .97, y * .95, h), .12, .14), wood('#8f5c33'), .035, e)
    return e


def num():
    outdoor(['#e08a35', '#d2683a', '#e6ab3f'], ['#b98a3d', '#8f9a4c'], ['#e79a44', '#f4e6c8', '#c9573d'], ('#62ade2', '#f7e6cd'), ('#c79a4c', '#b98d48', '#a89a50'), ('#a59a4c', '#b1a552'))
    leaf = proto('fallen', lambda: fuzz(mesh('leaf', ball((0, 0, .03), (.13, .09, .02)), felt('#d9702f'), .018, wobble=.01), 3000, .025, .0028)); scatter([leaf], 60, 9, ((-7, 7), (-4, 5)), lambda x, y: abs(x) < 3 and -1.4 < y < 1, (.7, 1.4))
    sun((50, 0, -38), 4.2, '#ffdfae'); area((3, -8, 5), (0, 0, 1.4), 6, 240, '#ffeed8')
    H = .72; table(2.75, .85, H); top = H + .09
    cloth = mesh('cloth', box((0, 0, top + .015), (2.2, .72, .02), .015), felt('#f1e4c9', 4), .012, wobble=0); fuzz(cloth, 1500, .025, .003); top += .035
    # basket with exactly two places
    bx = empty('basket', None, (1.15, -.12, top)); W = '#c18a52'
    for c, h in [((0, 0, .05), (1.12, .52, .05)), ((0, .5, .24), (1.12, .05, .24)), ((0, -.5, .16), (1.12, .05, .16)), ((-1.1, 0, .22), (.05, .52, .22)), ((1.1, 0, .22), (.05, .52, .22)), ((0, 0, .19), (.04, .5, .19))]: mesh('b', box(c, h, .035), wood(W), .022, bx, wobble=0)
    for x in (-.55, .55): o = mesh('pad', box((x, 0, .12), (.47, .42, .04), .04), felt('#f3d9a0', 5), .025, bx); fuzz(o, 2200, .03, .003)
    A = [apple('ap1', .82), apple('ap2', .82)]; start = [(-1.62, -.38, top), (-.72, -.38, top)]; end = [(.6, -.12, top + .15), (1.7, -.12, top + .15)]
    lab = []
    for i, x in enumerate((.6, 1.7)):
        e = empty('n%d' % i, None, (x, -.72, top + .02)); o = mesh('disc', cushion([(.27 * math.cos(a), .27 + .27 * math.sin(a)) for a in np.linspace(0, 6.283, 12, endpoint=False)], .05, .04), felt('#fff6e2', 6), .018, e, wobble=0); fuzz(o, 3000, .02, .0025)
        text(str(i + 1), .42, felt('#c14f33', 8), e, (0, -.075, .27)); EXTRA.append(e); lab.append(e)
    mesh('bench', box((0, 1.3, .2), (2.5, .5, .2), .07), wood('#8f5c33'), .05, None)
    d = pogae(.8); up1 = sparkles(14, (1.15, -.3, 1.7), 1.6, 9.45, ['#f2b632', '#cf3a32', '#8fbcd4', '#9dc48a'], 3)
    cam(0, 'A', (.1, -9.2, 2.7), (.05, 0, 1.6), 42, 5, (.05, -8.6, 2.6), 2.2, (-.6, -.2, 1.4))
    cam(2.25, 'B', (.4, -7.9, 2.7), (.1, 0, 1.55), 42, 4.5, (.6, -7.4, 2.65), 3.6, (.2, -.3, 1.2))
    cam(5.6, 'C', (.0, -7.9, 2.65), (.35, 0, 1.55), 42, 4.5, (.6, -7.4, 2.6), 3.6, (.6, -.3, 1.2))
    cam(9.25, 'D', (.5, -9.0, 2.7), (.35, 0, 1.65), 42, 5, (.7, -7.9, 2.55), 3.2, (.8, -.3, 1.3))
    T = [(2.75, 3.95), (6.4, 7.66)]

    def up(t):
        go = [ease(t, a, b) for a, b in T]
        body = -1.25 + 1.35 * ease(t, 2.6, 3.9) - 1.0 * ease(t, 4.9, 5.9) + 1.75 * ease(t, 6.5, 7.6) - 1.35 * ease(t, 8.5, 9.3)
        step = sum(bump(t, *w) for w in ((2.6, 3.9), (4.9, 5.9), (6.5, 7.6), (8.5, 9.3))); wob = step * math.sin(t * 13)
        reach = sum(bump(t, a - .5, b + .35) for a, b in T)
        cheer = ease(t, 9.3, 9.6); _, cz, cq = hop(t, 9.55, 10.05, .35);
        look = -.5 * bump(t, .2, 2.4) + .9 * (go[0] - ease(t, 4.8, 5.2)) - .4 * bump(t, 5.2, 6.4) + .9 * (go[1] - ease(t, 9.2, 9.5))
        lz = -.8 + .8 * ease(t, 9.4, 9.8) + .5 * bump(t, 4.2, 5.0)
        m = 'smile' if t < 2.6 else 'o' if t < 3.95 else 'open' if t < 5.2 else 'smile' if t < 6.4 else 'o' if t < 7.66 else 'open'
        d.pose(body, 1.3, .42 + abs(wob) * .07 + (cz if t > 9.3 else 0), .012 * math.sin(t * 3.2) + (cq if t > 9.3 else 0) + .08 * bump(t, 3.95, 4.3) + .08 * bump(t, 7.66, 8.0), .05 * wob + .06 * reach, .08 * math.sin(t * .9),
               (.3 + 2.0 * cheer + .3 * cheer * math.sin(t * 9), .35 + .75 * reach + 2.0 * cheer - .3 * cheer * math.sin(t * 9)), (look, lz), blinks(t, [1.0, 4.6, 5.8, 8.7, 11.2]), .4 + .7 * cheer + .4 * bump(t, 3.9, 5), 0, m, armf=(0, .9 * reach))
        for i, a in enumerate(A):
            p = go[i]; s, e = Vector(start[i]), Vector(end[i]); q = s.lerp(e, p); land = T[i][1]
            q.z += .45 * 4 * p * (1 - p); q.y -= .62 * 4 * p * (1 - p) + .1 * abs(math.sin((t - land) * 9)) * math.exp(-5 * (t - land)) * (t > land)
            a.location = q; k = .82 * (1 + .05 * bump(t, land, land + .3)); a.scale = (k, k, .82 * (1 - .1 * bump(t, land, land + .25))); a.rotation_euler = (0, .35 * bump(t, *T[i]), .2 * i)
        for i, at in enumerate((4.05, 7.76)):
            pop(lab[i], t, at, .74); lab[i].scale *= 1 + .22 * bump(t, 9.35 + i * .35, 9.8 + i * .35)
        up1(t)
    return 12.5, d, up


def room(wall, floor, light=.25):
    world('#26304a', '#3a3f55', light)
    fl = mesh('floor', box((0, 3, -.1), (12, 9, .1), .02), wood(floor), .12, wobble=0)
    w = mesh('wall', cut(box((0, 6.2, 4), (12, .2, 4.4), .05), ball((0, 6.2, 3.6), (1.95, 3, 1.95))), felt(wall, 1.4), .1, wobble=0) if wall else None
    return w


def books(x, y, z, w, seed, h=.8):
    rnd = random.Random(seed); u = x; cols = ['#b85a43', '#d39a4a', '#4f7f86', '#7c5b86', '#6e8b57', '#c98d7a', '#3f5590']
    while u < x + w - .2:
        b = rnd.uniform(.12, .22); hh = h * rnd.uniform(.7, 1)
        o = mesh('book', box((0, 0, hh / 2), (b / 2 - .008, .28, hh / 2), .03), felt(rnd.choice(cols), 5), .03, None, (u + b / 2, y, z), wobble=.004); fuzz(o, 700, .025, .0035); u += b


def shelf(cx, y=5.55, w=1.5, fill=True, seed=1, color='#8a5a35', levels=3):
    for i in range(levels + 1): mesh('board', box((cx, y, .15 + i * 1.25), (w, .42, .06), .03), wood(color), .04, wobble=0)
    for s in (-1, 1): mesh('side', box((cx + s * w, y, .1 + levels * .62), (.07, .44, levels * .65), .03), wood(color), .04, wobble=0)
    if fill:
        for i in range(levels): books(cx - w + .12, y - .05, .21 + i * 1.25, 2 * w * (.95 if i % 2 else .8), seed + i)


def ko():
    room('#8a6757', '#a06a42', .5)
    bpy.ops.mesh.primitive_plane_add(size=9, location=(0, 8.6, 3.6), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(plain('#24407e', .9, .55))
    for i in range(26):
        r = random.Random(i); mesh('st', ball((0, 0, 0), r.uniform(.02, .045)), plain('#fff0bf', .5, 6), .012, None, (r.uniform(-2.3, 2.3), 8.3, r.uniform(2, 5.6)), wobble=0)
    mo = mesh('moon', cut(ball((0, 0, 0), (.62, .2, .62)), ball((-.3, 0, .16), (.55, .6, .55))), plain('#ffe6a6', .6, 2.2), .04, None, (.75, 8.1, 4.35), wobble=0)
    ring = [(1.98 * math.cos(a), 0, 1.98 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 40)]
    tube('frame', ring, .16, wood('#7a4b2a'), loc=(0, 5.95, 3.6)); tube('bar', [(-1.9, 0, 0), (0, 0, 0), (1.9, 0, 0)], .06, wood('#7a4b2a'), loc=(0, 5.98, 3.6)); tube('bar', [(0, 0, -1.9), (0, 0, 0), (0, 0, 1.9)], .06, wood('#7a4b2a'), loc=(0, 5.98, 3.6))
    shelf(-4.4, seed=3); shelf(4.4, seed=30)
    for s in (-1, 1):
        cur = mesh('curtain', union(*[capsule((s * (2.35 + .2 * i), 5.7, .5), (s * (2.25 + .22 * i), 5.7, 6.4), .17) for i in range(3)], k=.05), felt('#3f7478', 3), .06); fuzz(cur, 700, .05, .005)
    for i, c in enumerate(['#5fa09e', '#79b8b0', '#5fa09e', '#94cabd', '#5fa09e', '#79b8b0']):
        r = 4.6 - i * .75; o = mesh('rug', ball((0, 0, 0), (r, r * .62, .075 + i * .012)), felt(c, 3), .07 if i < 3 else .05, None, (0, .1, .0), wobble=0); fuzz(o, 650, .05, .006, i)
    lamp = bpy.data.lights.new('lamp', 'POINT'); lamp.energy = 900; lamp.color = srgb('#ffb765')[:3]; lamp.shadow_soft_size = .35; add('lamp', lamp, loc=(-3.4, 3.2, 4.6))
    mesh('shade', ball((-3.4, 3.4, 5.9), .36), plain('#ffcf8a', .6, 5), .04, wobble=0)
    area((3.5, -6.5, 5.5), (0, 0, 1.2), 4, 760, '#ffe3c0'); area((-5, -4, 3), (-1, 0, 1.3), 3, 190, '#ffd8ae'); area((1.5, 5, 5.5), (0, 0, 1.4), 2, 260, '#9fc0ff')
    d = puru(.78); c1 = card('pic', 1.65, 1.65); c2 = card('word', 1.75, 1.65, '사과', .74); ap = apple('apple', .98); ap.parent = c1; ap.location = (0, -.12, .36); ap.scale = (.98, .32, .98)
    led = mesh('stand', box((0, 0, .1), (2.35, .34, .1), .06), wood('#a06a3c'), .04, None, (1.55, .1, .05))
    N = 26; P0, P1 = Vector((1.05, -.42, .52)), Vector((2.0, -.42, .52)); beads = []
    for i in range(9):
        o = mesh('bead', ball((0, 0, 0), .062), felt('#efb23a', 8), .015, wobble=0); fuzz(o, 4000, .02, .0025); EXTRA.append(o); beads.append(o)
    b = sparkles(12, (1.55, -.4, 1.7), 1.5, 8.3, ['#efb23a', '#cf3a32', '#8fbcd4'], 5)
    cam(0, 'A', (-.1, -9.4, 2.4), (.15, 0, 1.6), 42, 4.5, (.1, -8.7, 2.3), 3.5, (-1, -.4, 1.4))
    cam(3.5833, 'B', (.6, -9.2, 2.1), (.4, 0, 1.5), 42, 5, (.7, -8.7, 2.0), 3, (1.4, -.2, 1.1))
    cam(6.5833, 'C', (.2, -8.9, 2.3), (.35, 0, 1.5), 42, 5, (.4, -8.3, 2.2), 2.6, (.6, -.3, 1.2))
    cam(9.0, 'D', (-.1, -9.2, 2.1), (.3, 0, 1.55), 42, 4, (-.1, -8.5, 2.0), 3, (-2.0, -.5, 1.5))

    def up(t):
        pop(c1, t, .35); c1.location = (.62, .1, .25); pop(c2, t, 3.5); c2.location = (2.5, .1, .25); c2.rotation_euler.z = 1.4 * (1 - ease(t, 3.45, 3.95)); c1.scale *= 1 + .06 * bump(t, 3.6, 4.1);
        k = 1 + .07 * bump(t, 6.9, 7.4) ; c1.rotation_euler.y = .03 * math.sin(t * 9) * bump(t, 7.9, 8.8); c2.rotation_euler.y = -.03 * math.sin(t * 9) * bump(t, 7.9, 8.8)
        for i, o in enumerate(beads):
            u = i / 8; o.location = (.62 + 1.88 * u, -.3, .52 - .16 * math.sin(math.pi * u) + .1 * bump(t, 7.9 + u * .2, 8.4 + u * .2)); pop(o, t, 6.75 + i * .13)
        _, z, q = hop(t, 8.3, 8.75, .3, .15, .3); wv = ease(t, 9.1, 9.4)
        point = 1.5 * bump(t, .3, 2.4) + 1.35 * bump(t, 3.3, 5.6) + 1.3 * ease(t, 6.5, 6.8) * (1 - ease(t, 8.0, 8.3))
        look = (.9 * (1 - ease(t, 8.9, 9.15)), -.1 - .5 * bump(t, 6.6, 8.2) + .1 * wv)
        m = 'o' if t < 1.3 else 'smile' if t < 3.5 else 'open' if t < 5 else 'smile' if t < 8.2 else 'open'
        d.pose(-1.95, -.15, .12 + z, .013 * math.sin(t * 3) + q, .05 * math.sin(t * 1.5) + .06 * bump(t, 3.4, 5.4) + .06 * math.sin(t * 5) * wv, .28 * (1 - ease(t, 8.9, 9.3)) - .05,
               (.3 + .15 * math.sin(t * 2) + 1.6 * bump(t, 8.2, 9.1), .3 + point + wv * (2.1 + .45 * math.sin(t * 10))), look, blinks(t, [1.6, 4.6, 6.2, 8.95, 10.8]), .4 + .7 * bump(t, .3, 1.6) + .5 * wv, 0, m)
        d.extra['charm'].rotation_euler.y = .22 * math.sin(t * 2.6) + .25 * bump(t, 8.3, 9.2) * math.sin(t * 11)
        b(t)
    return 12, d, up


def car(name, color):
    e = empty(name); body = union(box((0, 0, .34), (.78, .4, .2), .15), box((-.06, 0, .62), (.42, .35, .22), .16), k=.1); o = mesh('car', body, felt(color, 5), .028, e); fuzz(o, 2800, .03, .003)
    for y in (-.36, .36): mesh('win', box((-.06, y, .64), (.28, .03, .11), .03), felt('#dceaf0', 6), .018, e, wobble=0)
    mesh('lite', ball((.77, -.2, .36), .07), plain('#fff1c0', .4, 1), .015, e, wobble=0)
    ws = []
    for x in (-.46, .46):
        for y in (-.4, .4):
            w = empty('w', e, (x, y, .19)); o = mesh('wheel', cushion([(.19 * math.cos(a), .19 * math.sin(a)) for a in np.linspace(0, 6.283, 14, endpoint=False)], .07, .05), felt('#3a3431', 8), .018, w, wobble=0); fuzz(o, 3000, .018, .0025)
            mesh('hub', ball((0, 0, 0), (.09, .085, .09)), felt('#f0c657'), .014, w, wobble=0); ws.append(w); EXTRA.append(w)
    EXTRA.append(e); return e, ws


def en():
    room(None, '#b98352', .5); world('#bfe0e0', '#cfe6e2', .45)
    w = mesh('wall', box((0, 6.2, 4), (13, .2, 5), .05), felt('#5fb0ab', 1.4), .12, wobble=0)
    shelf(-4.6, fill=False, color='#d9a566', levels=3); shelf(4.8, fill=False, color='#d9a566', levels=3)
    # toys are neutral / non-red, non-blue so that the lesson answer stays unambiguous
    tc = ['#efc04e', '#8fb86f', '#f1e3c4', '#b99acb', '#e9a86a']; rnd = random.Random(6)
    for cx in (-4.6, 4.8):
        for lv in range(3):
            for i in range(4):
                x = cx - 1.1 + i * .73; z = .21 + lv * 1.25; c = tc[(i * 3 + lv * 2 + (cx > 0)) % 5]; k = (i + lv) % 3
                f = ball((0, 0, .28), .28) if k == 0 else box((0, 0, .25), (.25, .22, .25), .07) if k == 1 else union(ball((0, 0, .22), (.22, .2, .22)), ball((0, 0, .53), .16), ball((-.12, 0, .68), .06), ball((.12, 0, .68), .06), k=.05)
                o = mesh('toy', f, felt(c, 5), .03, None, (x, 5.4, z)); fuzz(o, 1600, .035, .0035)
    for i in range(9):
        c = tc[i % 5]; x = -5.2 + i * 1.3; o = mesh('flag', cushion([(-.3, 0), (.3, 0), (0, -.55)], .04, .03, smooth=False), felt(c, 5), .025, None, (x, 5.7, 5.35 - .35 * math.sin(math.pi * i / 8)), wobble=0); fuzz(o, 1500, .03, .003)
    tube('line', [(-5.8, 5.75, 5.45), (-2.5, 5.75, 5.0), (2.5, 5.75, 5.0), (5.8, 5.75, 5.45)], .02, felt('#f1e3c4'))
    mat = mesh('mat', box((0, 0, 0), (4.4, 1.9, .06), .05), felt('#f3e6c8', 2), .06, None, (.4, -.2, .02)); fuzz(mat, 1100, .05, .005)
    sun((46, 0, -34), 2.6, '#ffe9c8', 10); area((4, -7, 6), (0, 0, 1), 5, 420, '#fff0da'); area((-6, -3, 4), (-1, 0, 1), 3, 110, '#ffe2bd')
    d = bandi(.8); r, rw = car('red', '#d8322c'); b, bw = car('blue', '#3d6fc4')
    flag = card('red-card', 1.45, .85, 'Red', .62, '#fff4e4', '#d02a25'); mesh('stick', capsule((0, .03, -1.05), (0, .03, .1), .045), wood('#a8713f'), .02, flag, wobble=0)
    sp = sparkles(14, (1.5, -.6, 1.3), 1.5, 8.35, ['#d8322c', '#efc04e', '#f1e3c4'], 8)
    cam(0, 'A', (.4, -9.2, 2.5), (.5, 0, 1.3), 42, 5, (.5, -8.6, 2.35), 3.7, (-.6, -.3, 1.2))
    cam(3.7917, 'B', (.8, -8.9, 2.2), (.55, 0, 1.25), 42, 5, (.7, -8.4, 2.1), 2.7, (1.4, -.3, .7))
    cam(6.5, 'C', (.4, -9.0, 1.9), (.5, 0, 1.4), 42, 5, (.5, -8.6, 1.8), 1.7, (1, -.8, .8))
    cam(8.2083, 'D', (.3, -9.4, 2.2), (.45, 0, 1.4), 42, 4.5, (.45, -8.4, 2.0), 4.2, (0, -.8, 1))

    def up(t):
        roll = ease(t, 6.45, 7.7); rx = 1.35 - .2 * bump(t, 6.2, 6.55); r.location = (rx - .55 * roll, .35 - 1.75 * roll, .06 + .05 * abs(math.sin(t * 14)) * bump(t, 6.5, 7.6)); r.rotation_euler = (0, -.05 * bump(t, 6.45, 6.9), -.5 + .28 * roll)
        for w_ in rw: w_.rotation_euler.y = 11 * roll
        b.location = (3.2, .55, .06); b.rotation_euler.z = -.42
        for o, a in ((r, 4.3), (b, 5.1)): o.location.z += .16 * bump(t, a, a + .4)
        pop(flag, t, 8.25); flag.location = (1.0, -.75, 1.12 + .02 * math.sin(t * 3)); flag.rotation_euler = (0, .03 * math.sin(t * 2.4), 0)
        _, z, q = hop(t, 6.62, 7.1, .42); _, z2, q2 = hop(t, 8.6, 9.05, .35); wv = ease(t, 9.2, 9.5)
        scan = .95 * ease(t, .3, .6); look = (scan * (1 - ease(t, 9.0, 9.3)), -.55 + .35 * bump(t, 3.8, 6.4) * math.sin(t * 3) + .5 * wv)
        think = ease(t, 3.8, 4.1) * (1 - ease(t, 6.3, 6.5))
        m = 'smile' if t < 3.7 else 'o' if t < 6.45 else 'open'
        d.pose(-1.6, -.1, .08 + z + z2, .013 * math.sin(t * 3.5) + (q if t < 8 else q2), .1 * think * math.sin(t * 2.2) + .06 * math.sin(t * 5) * wv, .3 * (1 - ease(t, 9.0, 9.4)),
               (.5 + 1.4 * bump(t, 6.5, 7.6) + 1.6 * bump(t, 8.4, 9.4), .5 + 1.0 * bump(t, .3, 2.6) + 1.1 * think + 1.7 * bump(t, 6.5, 8) + .9 * ease(t, 8.3, 8.6) + .3 * math.sin(t * 9) * wv), look,
               blinks(t, [1.9, 3.5, 5.7, 8.1, 10.6]), .4 + .8 * think + .5 * bump(t, 6.4, 7.6), 0, m)
        d.extra['ant'].rotation_euler.y = .1 * math.sin(t * 3) + .3 * math.sin(t * 13) * (bump(t, 6.7, 8.0) + bump(t, 8.7, 9.8)); d.extra['ant'].scale.z = 1 + .12 * math.sin(t * 13) * (bump(t, 6.7, 8.0) + bump(t, 8.7, 9.8))
        sp(t)
    return 12.5, d, up


def umbrella():
    e = empty('umbrella'); cols = ['#e98f95', '#f8dfd2']; R, H = 1.95, .85; n = 8
    for i in range(n):
        vs, fs = [], []; J, K = 14, 10
        for j in range(J + 1):
            for k in range(K + 1):
                a = (i + k / K) * 2 * math.pi / n; u = j / J; sag = .1 * math.sin(math.pi * k / K) * u ** 2
                rr = R * math.sin(u * 1.45) / math.sin(1.45) * (1 - .06 * math.sin(math.pi * k / K) * u); vs.append((rr * math.cos(a), rr * math.sin(a), H * (math.cos(u * 1.45) - math.cos(1.45)) / (1 - math.cos(1.45)) + sag))
        for j in range(J):
            for k in range(K): q = j * (K + 1) + k; fs.append((q, q + 1, q + K + 2, q + K + 1))
        me = bpy.data.meshes.new('panel'); me.from_pydata(vs, [], fs); me.polygons.foreach_set('use_smooth', [True] * len(fs)); me.update()
        o = add('panel', me, felt(cols[i % 2], 4), e); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .04; fuzz(o, 1500, .03, .0032, i)
        a = i * 2 * math.pi / n; mesh('tip', ball((R * math.cos(a), R * math.sin(a), .0), .05), felt('#eab052'), .015, e, wobble=0)
    mesh('pole', capsule((0, 0, -1.75), (0, 0, .95), .04), wood('#9a6237'), .018, e, wobble=0); mesh('cap', ball((0, 0, .95), .09), felt('#eab052'), .02, e, wobble=0)
    EXTRA.append(e); return e


def make():
    outdoor(['#6f9a4e', '#7fa85a'], ['#5f8a4a', '#76a055'], ['#f2c94f', '#fbf3e0', '#e79aa8'], hill=('#6f9660', '#7da36a', '#688f5b'), soil=('#6f9549', '#7ca24f'), clouds=False)
    w = bpy.context.scene.world; ramp = next(n for n in w.node_tree.nodes if n.type == 'VALTORGB').color_ramp; bg = w.node_tree.nodes['Background'].inputs[1]
    white, grey = cloud_proto('#fbfaf6'), None
    grey = proto('grey', lambda: fuzz(mesh('cloud', union(ball((0, 0, 0), (1.6, .8, .6)), ball((-1.2, 0, -.1), (.9, .6, .45)), ball((1.3, 0, -.08), (1.0, .6, .5)), ball((.3, 0, .4), (.9, .6, .5)), k=.3), felt('#8d97a6', 2), .08, wobble=.04), 700, .17, .007, 3, 2))
    gc = [(put(grey, (x, y, z), s), x) for x, y, z, s in [(-9, 20, 7.8, 1.7), (-2.5, 22, 9.2, 2.0), (4.5, 21, 8.2, 1.8), (11, 22, 9.2, 2.0), (-15, 24, 10, 2.0)]]
    wc = [(put(white, (x, y, z), s), x) for x, y, z, s in [(-8, 26, 9.4, 1.4), (2.2, 28, 11.2, 1.4)]]; EXTRA.extend([c for c, _ in gc + wc])
    S = sun((46, 0, -40), .5, '#ffe2ae', 9); fill = area((3, -8, 6), (0, 0, 1.3), 7, 330, '#eef2ff')
    orb = mesh('sunball', ball((0, 0, 0), 1.25), plain('#ffc62e', .9, .9), .08); orb.data.materials[0]['color'] = '#ffc62e'; fuzz(orb, 260, .14, .007); EXTRA.append(orb)
    for x, y, sx in [(-3.1, -2.1, 1.0), (3.3, -1.5, .8), (.4, -3.0, .7)]:
        p = mesh('puddle', ball((0, 0, 0), (sx, sx * .42, .035)), plain('#86a5b5', .06), .03, None, (x, y, .085), wobble=0); EXTRA.append(p); p['s'] = 1
    puddles = [o for o in EXTRA if o.name.startswith('puddle')]
    rnd = random.Random(3); layers = []
    for li, (y0, y1, n) in enumerate([(-4.2, -2.3, 60), (2.4, 9, 230)]):
        vs, fs = [], []
        for i in range(n * 2):
            x, y, z = rnd.uniform(-9, 9), rnd.uniform(y0, y1), rnd.uniform(0, 9); q = len(vs); r = .008 if li == 0 else .013
            for zz in (0, 9.0):
                q = len(vs); vs += [(x - r, y, z + zz), (x + r, y, z + zz), (x + r + .03, y, z + zz + .34), (x - r + .03, y, z + zz + .34)]; fs.append((q, q + 1, q + 2, q + 3))
        me = bpy.data.meshes.new('rain'); me.from_pydata(vs, [], fs); o = add('rain', me, plain('#dfe9f2', .3, .35, .55)); layers.append(o); EXTRA.append(o)
    rings = []
    for i in range(12):
        x, y, sx = [(-3.1, -2.1, .75), (3.3, -1.5, .6), (.4, -3.0, .5)][i % 3]; a = rnd.uniform(0, 6.28); q = rnd.uniform(0, .75)
        bpy.ops.mesh.primitive_torus_add(major_radius=.16, minor_radius=.008, location=(x + sx * q * math.cos(a), y + sx * .4 * q * math.sin(a), .122)); o = bpy.context.object; o.data.materials.append(plain('#e8f1f6', .1)); rings.append((o, rnd.random())); EXTRA.append(o)
    m, g, u = moroo(.72), dungi(.72), umbrella(); G = .07
    b = sparkles(12, (.35, -.5, 1.6), 2.0, 11.4, ['#f2c94f', '#e98f95', '#f8dfd2', '#8fbcd4'], 4)
    cam(0, 'A', (1.5, -9.6, 2.1), (1.2, 0, 1.75), 42, 4.5, (1.4, -8.9, 2.0), 2.4, (1.5, -.4, 1.3))
    cam(2.4167, 'B', (-.4, -11.6, 2.3), (-.3, 0, 1.95), 42, 5.6, (.0, -11.0, 2.2), 2.4, (-.5, -.4, 1.3))
    cam(4.7917, 'C', (.3, -10.6, 2.1), (.45, 0, 2.0), 42, 5, (.45, -9.6, 2.0), 4.2, (.4, -.4, 1.4))
    cam(9.0, 'D', (.5, -11.0, 2.0), (.5, 0, 2.15), 40, 5.6, (.5, -10.2, 2.0), 2.3, (.5, -.4, 1.6))
    cam(11.2083, 'E', (.3, -10.4, 2.0), (.45, 0, 2.0), 42, 5, (.5, -9.4, 1.9), 3, (.4, -.4, 1.4))
    c0, c1 = [srgb(c) for c in ('#a9b4bf', '#76828f')], [srgb(c) for c in ('#f4f4e6', '#74b8ea')]

    def up(t):
        k = ease(t, 8.6, 10.2); dry = ease(t, 8.3, 9.1)
        for i in (0, 1): ramp.elements[i].color = [a * (1 - k) + b_ * k for a, b_ in zip(c0[i], c1[i])]; ramp.elements[i].keyframe_insert('color', frame=CUR[0])
        bg.default_value = .62 + .22 * k + .75 * (1 - k); bg.keyframe_insert('default_value', frame=CUR[0]); S.data.energy = .7 + 3.6 * k; S.data.keyframe_insert('energy', frame=CUR[0]); fill.data.energy = 760 - 500 * k; fill.data.keyframe_insert('energy', frame=CUR[0])
        for i, (c, x) in enumerate(gc): c.location.x = x + (1 if x > 0 else -1) * 19 * ease(t, 8.4, 10.2) + .1 * t
        for i, (c, x) in enumerate(wc): c.location.x = x + (1 if i else -1) * 8 * (1 - ease(t, 8.8, 11)) + .08 * t
        orb.location = (8.7, 25, -6 + 14.3 * ease(t, 8.6, 10.3)); orb.rotation_euler.y = t * .3
        for i, o in enumerate(layers): o.location = (0, 0, -((t * 11) % 9)); o.scale.x = 1; o.hide_render = dry > .6; o.keyframe_insert('hide_render', frame=CUR[0])
        for o, ph in rings: p = (t * 1.5 + ph) % 1; s = max(.0001, (.3 + 1.2 * p) * (1 - dry) * (1 - p) ** .4); o.scale = (s, s * .6, 1)
        for o in puddles: s = 1 - .35 * ease(t, 9, 12); o.scale = (s, s, 1)
        w0, w1 = 1.7, 4.4; p = ease(t, w0, w1); mx = -8.6 + 7.95 * p; walk = bump(t, w0 - .1, w1 + .1) ** .4 if w0 < t < w1 else 0; ph = p * 11 * math.pi
        safe = ease(t, 4.1, 4.6); happy = ease(t, 11.2, 11.5)
        sway = .035 * math.sin(t * 1.6)
        m.pose(mx, .05, G + .06 * walk * abs(math.sin(ph)), .012 * math.sin(t * 3), .07 * walk * math.sin(ph) + sway * safe, .22 * (1 - safe), (.3 + .4 * walk * math.sin(ph) + 1.5 * happy + .3 * happy * math.sin(t * 9), 1.55 + .05 * math.sin(t * 2)),
               (.8 * (1 - ease(t, 9.0, 9.3)) + .5 * bump(t, 9.2, 11), .1 + .8 * bump(t, 9.0, 11.2)), blinks(t, [1.1, 3.4, 6.2, 8.4, 10.8, 12.9]), .4 + .5 * ease(t, 9, 9.4), 0, 'smile' if t < 4.6 else 'open' if t < 6.4 else 'smile' if t < 8.9 else 'open',
               [(.0, .2 * walk * max(0, math.sin(ph))), (.0, .2 * walk * max(0, -math.sin(ph)))])
        shiver = .02 * math.sin(t * 38) * (1 - ease(t, 3.9, 4.6)); _, z, q = hop(t, 4.95, 5.35, .28); _, z2, q2 = hop(t, 11.5, 11.95, .3)
        g.pose(1.62 + shiver, .0, G + z + z2, .07 * (1 - safe) + .012 * math.sin(t * 2.8 + 1) + (q if t < 9 else q2), -sway * safe, -.2 * safe * (1 - ease(t, 9, 9.4)), (.55 * (1 - safe) + .3 + 1.7 * bump(t, 4.8, 6.0) + 1.0 * bump(t, 9.1, 10.8), .55 * (1 - safe) + .3 + 1.7 * bump(t, 4.8, 6.0) + 1.9 * happy - .3 * happy * math.sin(t * 9)),
               (-.9 * ease(t, 2.5, 2.8) * (1 - ease(t, 9, 9.3)), .65 * (1 - ease(t, 2.4, 2.8)) + .9 * bump(t, 9.0, 11.2)), blinks(t, [.9, 2.3, 4.4, 7.1, 9.6, 12.3]), .3 + .6 * safe, -.9 * (1 - safe),
               'sad' if t < 2.8 else 'o' if t < 4.6 else 'open' if t < 6.6 else 'smile' if t < 8.9 else 'o' if t < 9.7 else 'open')
        g.extra['ring'].rotation_euler = (.07 * math.sin(t * 1.7), .09 + .05 * math.sin(t * 2.1), t * .4)
        u.location = (mx + 1.02 + .1 * safe, -.12, 2.72 + m.root.location.z * .9); u.rotation_euler = (.02, .05 * math.sin(t * 1.6) + .1 * walk * math.sin(ph) * .5 + .02, t * 0)
        b(t)
    make.dolls = [m, g]
    return 14, m, up


FILMS = dict(seq=seq, num=num, ko=ko, en=en, make=make)
LOOKS = dict(seq=(.95,), num=(.95,), ko=(1.0,), en=(.8,), make=(.9,))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('film', choices=FILMS); ap.add_argument('out'); ap.add_argument('--still'); ap.add_argument('--scale', type=int, default=100); ap.add_argument('--samples', type=int, default=24); ap.add_argument('--step', type=int, default=1)
    ap.add_argument('--from', dest='a', type=int, default=0); ap.add_argument('--to', dest='b', type=int, default=99999)
    a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:]); t0 = time.time()
    reset(); sc = setup(samples=a.samples, exposure=LOOKS[a.film][0]); sc.render.resolution_percentage = a.scale
    if a.scale < 100: F.QUALITY['fur'] = .6
    secs, doll, up = FILMS[a.film](); dolls = getattr(FILMS[a.film], 'dolls', [doll]); n = round(secs * FPS)
    print('BUILD', round(time.time() - t0, 1), flush=True)
    out = pathlib.Path(a.out).resolve(); out.mkdir(parents=True, exist_ok=True)
    frames = [min(n - 1, round(float(x) * FPS)) for x in a.still.split(',')] if a.still else [f for f in range(max(0, a.a), min(n, a.b), a.step) if not (out / f'{f:04d}.jpg').exists()]
    bake = sorted({g for f in frames for g in (f - 1, f, f + 1) if 0 <= g < n}); objs = [o for d in dolls for o in d.tracked()] + EXTRA; last, mouths = {}, {}
    for f in bake:
        t = f / FPS; CUR[0] = f; up(t)
        for i, (s, c, p0, tgt, p1, dur) in enumerate(CAMS):
            c.location = p0.lerp(p1, ease(t, s - dur * .15, s + dur * 1.05)); aim(c, tgt)
        for o in objs + [c[1] for c in CAMS]:
            for path in ('location', 'rotation_euler', 'scale'):
                v = tuple(round(x, 5) for x in getattr(o, path))
                k = (o.name, path)
                old, seen, keyed = last.get(k, (None, None, None))
                if a.still or old != v:
                    if old is not None and keyed != seen:  # hold the resting pose until motion really starts
                        setattr(o, path, old); o.keyframe_insert(path, frame=seen); setattr(o, path, v)
                    o.keyframe_insert(path, frame=f); keyed = f
                last[k] = (v, f, keyed)
        for d in dolls:
            for k, e in d.mouths.items():
                for c in e.children: c.hide_render = k != d.cur; c.keyframe_insert('hide_render', frame=f)
    for act in bpy.data.actions:  # includes world, light and object actions
        for fc in act.fcurves:
            for kp in fc.keyframe_points: kp.interpolation = 'LINEAR' if fc.data_path != 'hide_render' else 'CONSTANT'
    print('BAKED', round(time.time() - t0, 1), flush=True)
    for f in frames:
        if not a.still and (out / f"{f:04d}.jpg").exists(): continue  # another renderer got here first
        t = f / FPS; sc.camera = [c[1] for c in CAMS if round(c[0] * FPS) <= f][-1]; sc.frame_set(f); t1 = time.time()
        final = out / f'{f:04d}.jpg'; tmp = out / f'tmp-{f:04d}-{a.a}.jpg'; sc.render.filepath = str(tmp); bpy.ops.render.render(write_still=True); tmp.replace(final)
        print('FRAME', f, round(time.time() - t1, 1), flush=True)
    print('DONE', round(time.time() - t0, 1), flush=True)


main()
