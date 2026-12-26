"""Felt-doll film kit for Blender 4.5 (Cycles). Original characters and sets only.

Shapes are modelled as signed distance fields and meshed with OpenVDB, then covered with
short fibres, so characters, props and scenery share one needle-felt look and real shadows.
Axes: X right, Y away from the camera, Z up. Units: about 1 = 100 px of the design sheet.
"""
import math, random
import bpy, numpy as np
from mathutils import Vector, Matrix
try:
    import openvdb as vdb
except ImportError:
    import pyopenvdb as vdb

FPS = 24
QUALITY = {'fur': 1.0}


def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


# ---------- materials ----------
_mats = {}


def felt(color, scale=9, name=None):
    key = ('felt', color, scale)
    if key in _mats: return _mats[key]
    m = bpy.data.materials.new(name or 'felt' + color); m.use_nodes = True; m['color'] = color
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Roughness'].default_value = .95
    b.inputs['Specular IOR Level'].default_value = .15
    b.inputs['Sheen Weight'].default_value = .25
    b.inputs['Sheen Roughness'].default_value = .6
    tc = n.new('ShaderNodeTexCoord')
    noise = n.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = scale; noise.inputs['Detail'].default_value = 8
    noise.inputs['Roughness'].default_value = .75
    l.new(tc.outputs['Object'], noise.inputs['Vector'])
    ramp = n.new('ShaderNodeValToRGB'); c = srgb(color)
    ramp.color_ramp.elements[0].position = .3; ramp.color_ramp.elements[1].position = .7
    ramp.color_ramp.elements[0].color = tuple(x * .82 for x in c[:3]) + (1,)
    ramp.color_ramp.elements[1].color = tuple(min(1, x * 1.16 + .006) for x in c[:3]) + (1,)
    l.new(noise.outputs['Fac'], ramp.inputs['Fac']); l.new(ramp.outputs['Color'], b.inputs['Base Color'])
    fine = n.new('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value = scale * 9; fine.inputs['Detail'].default_value = 4
    l.new(tc.outputs['Object'], fine.inputs['Vector'])
    bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .35; bump.inputs['Distance'].default_value = .02
    l.new(fine.outputs['Fac'], bump.inputs['Height']); l.new(bump.outputs['Normal'], b.inputs['Normal'])
    _mats[key] = m
    return m


def fibre(color, scale=2.2):
    """Soft fibre shading: matte with some light passing through, gentle colour drift."""
    key = ('fibre', color, scale)
    if key in _mats: return _mats[key]
    m = bpy.data.materials.new('fibre' + color); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links
    n.remove(n['Principled BSDF']); c = srgb(color)
    tc = n.new('ShaderNodeTexCoord'); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 3
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7
    r.color_ramp.elements[0].color = tuple(x * .98 for x in c[:3]) + (1,); r.color_ramp.elements[1].color = tuple(min(1, x * 1.35 + .01) for x in c[:3]) + (1,)
    a, b, mx = n.new('ShaderNodeBsdfDiffuse'), n.new('ShaderNodeBsdfTranslucent'), n.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .42
    l.new(tc.outputs['Object'], nz.inputs['Vector']); l.new(nz.outputs['Fac'], r.inputs['Fac'])
    for x in (a, b): l.new(r.outputs['Color'], x.inputs['Color'])
    l.new(a.outputs[0], mx.inputs[1]); l.new(b.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], n['Material Output'].inputs[0])
    _mats[key] = m
    return m


def plain(color, rough=.4, emit=0, alpha=1, transmission=0, metal=0):
    key = ('plain', color, rough, emit, alpha, transmission, metal)
    if key in _mats: return _mats[key]
    m = bpy.data.materials.new('plain' + color); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(color); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = srgb(color); b.inputs['Emission Strength'].default_value = emit
    b.inputs['Alpha'].default_value = alpha
    b.inputs['Transmission Weight'].default_value = transmission
    _mats[key] = m
    return m


def wood(color='#8a5a3a'):
    key = ('wood', color)
    if key in _mats: return _mats[key]
    m = bpy.data.materials.new('wood'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.5, 16, 16)
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 9; nz.inputs['Distortion'].default_value = 1.2
    rp = n.new('ShaderNodeValToRGB'); c = srgb(color)
    rp.color_ramp.elements[0].position = .3; rp.color_ramp.elements[1].position = .72
    rp.color_ramp.elements[0].color = tuple(x * .45 for x in c[:3]) + (1,); rp.color_ramp.elements[1].color = tuple(min(1, x * 1.35) for x in c[:3]) + (1,)
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .02
    l.new(tc.outputs['Object'], mp.inputs['Vector']); l.new(mp.outputs['Vector'], nz.inputs['Vector']); l.new(nz.outputs['Fac'], rp.inputs['Fac'])
    l.new(rp.outputs['Color'], b.inputs['Base Color']); l.new(nz.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = .55
    _mats[key] = m
    return m


# ---------- signed distance fields: callables taking (x, y, z) arrays ----------
def spline(pts, n=10):
    """Closed Catmull-Rom outline."""
    p = np.array(pts, float); out = []
    for i in range(len(p)):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % len(p)], p[(i + 2) % len(p)]
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out)


def _poly2(poly, x, z):
    d = np.full(x.shape, 1e9); s = np.ones(x.shape)
    for i in range(len(poly)):
        ax, az = poly[i]; bx, bz = poly[i - 1]
        ex, ez = bx - ax, bz - az; wx, wz = x - ax, z - az
        t = np.clip((wx * ex + wz * ez) / (ex * ex + ez * ez + 1e-12), 0, 1)
        d = np.minimum(d, (wx - ex * t) ** 2 + (wz - ez * t) ** 2)
        c1, c2, c3 = z >= az, z < bz, ex * wz > ez * wx
        s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
    return s * np.sqrt(d)


def cushion(outline, half, r, shrink=0, smooth=True, holes=()):
    """Puffy extruded outline in the XZ plane."""
    poly = spline(outline) if smooth else np.array(outline, float)
    hs = [spline(h) for h in holes]

    def f(x, y, z):
        d2 = _poly2(poly, x[:, 0, :], z[:, 0, :]) + shrink
        for h in hs: d2 = np.maximum(d2, -_poly2(h, x[:, 0, :], z[:, 0, :]))
        d2 = np.repeat(d2[:, None, :], x.shape[1], 1)
        a, b = d2 + r, np.abs(y) - half + r
        return np.sqrt(np.maximum(a, 0) ** 2 + np.maximum(b, 0) ** 2) + np.minimum(np.maximum(a, b), 0) - r
    p = poly
    f.bounds = ((p[:, 0].min(), -half, p[:, 1].min()), (p[:, 0].max(), half, p[:, 1].max()))
    return f


def ball(c, r):
    c = np.array(c, float); r = np.array(r if hasattr(r, '__len__') else (r, r, r), float)

    def f(x, y, z):
        k = np.sqrt(((x - c[0]) / r[0]) ** 2 + ((y - c[1]) / r[1]) ** 2 + ((z - c[2]) / r[2]) ** 2)
        return (k - 1) * r.min()
    f.bounds = (tuple(c - r), tuple(c + r))
    return f


def capsule(a, b, r, r2=None):
    a, b = np.array(a, float), np.array(b, float); r2 = r if r2 is None else r2

    def f(x, y, z):
        e = b - a; w = (x - a[0], y - a[1], z - a[2])
        t = np.clip((w[0] * e[0] + w[1] * e[1] + w[2] * e[2]) / max(1e-9, e @ e), 0, 1)
        return np.sqrt(sum((w[i] - e[i] * t) ** 2 for i in range(3))) - (r + (r2 - r) * t)
    m = max(r, r2)
    f.bounds = (tuple(np.minimum(a, b) - m), tuple(np.maximum(a, b) + m))
    return f


def box(c, h, r):
    c, h = np.array(c, float), np.array(h, float)

    def f(x, y, z):
        q = [np.abs(v - c[i]) - h[i] + r for i, v in enumerate((x, y, z))]
        return np.sqrt(sum(np.maximum(v, 0) ** 2 for v in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r
    f.bounds = (tuple(c - h), tuple(c + h))
    return f


def union(*fs, k=.08):
    def f(x, y, z):
        d = fs[0](x, y, z)
        for g in fs[1:]:
            e = g(x, y, z); h = np.clip(.5 + .5 * (e - d) / k, 0, 1)
            d = e * (1 - h) + d * h - k * h * (1 - h)
        return d
    f.bounds = (tuple(np.min([g.bounds[0] for g in fs], 0)), tuple(np.max([g.bounds[1] for g in fs], 0)))
    return f


def cut(a, b):
    f = lambda x, y, z: np.maximum(a(x, y, z), -b(x, y, z))
    f.bounds = a.bounds
    return f


def mesh(name, sdf, mat, voxel=.03, parent=None, loc=(0, 0, 0), wobble=.012, seed=0):
    lo, hi = np.array(sdf.bounds[0]) - voxel * 4, np.array(sdf.bounds[1]) + voxel * 4
    ax = [np.arange(lo[i], hi[i] + voxel, voxel) for i in range(3)]
    x, y, z = np.meshgrid(*ax, indexing='ij')
    d = sdf(x, y, z)
    if wobble:                                    # tiny hand-made irregularity
        d = d + wobble * (np.sin(3.1 * x + seed) * np.sin(2.7 * z + 1.3 * seed) + np.sin(5.3 * y + 2 * z + seed) * .5)
    g = vdb.FloatGrid(1.0); g.copyFromArray(np.clip(d, -1, 1).astype('float32'))
    v, q = g.convertToQuads(isovalue=0.0)
    me = bpy.data.meshes.new(name); me.from_pydata((np.array(v) * voxel + lo).tolist(), [], np.array(q).tolist()); me.update()
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me)
    for _ in range(3): bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return add(name, me, mat, parent, loc)


def add(name, data, mat=None, parent=None, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, data); bpy.context.scene.collection.objects.link(o)
    if mat: data.materials.append(mat)
    if parent: o.parent = parent
    o.location = loc
    return o


def empty(name, parent=None, loc=(0, 0, 0)):
    return add(name, None, None, parent, loc)


def fuzz(o, density=2600, length=.045, radius=.0032, seed=1, curl=.6):
    """Cover an object with short random fibres (needle felt / grass).

    Fibres are real curve geometry parented to the object, so they follow any scale animation."""
    me = o.data; me.calc_loop_triangles(); nt = len(me.loop_triangles)
    tri = np.empty(nt * 3, 'i4'); me.loop_triangles.foreach_get('vertices', tri); tri = tri.reshape(-1, 3)
    co = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    no = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('normal', no); no = no.reshape(-1, 3)
    A, B, C = co[tri[:, 0]], co[tri[:, 1]], co[tri[:, 2]]
    ar = np.linalg.norm(np.cross(B - A, C - A), axis=1) / 2; n = max(40, int(ar.sum() * density * QUALITY['fur']))
    rg = np.random.default_rng(seed * 7919 + n); k = rg.choice(nt, n, p=ar / ar.sum())
    u, v = rg.random(n), rg.random(n); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]; w = 1 - u - v
    P = A[k] * w[:, None] + B[k] * u[:, None] + C[k] * v[:, None]
    N = no[tri[k, 0]] * w[:, None] + no[tri[k, 1]] * u[:, None] + no[tri[k, 2]] * v[:, None]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
    L = (length * rg.uniform(.45, 1.1, n))[:, None]
    d1 = N + rg.normal(0, .55 * curl, (n, 3)); d1 /= np.linalg.norm(d1, axis=1)[:, None]
    d2 = d1 + rg.normal(0, .75 * curl, (n, 3)); d2 /= np.linalg.norm(d2, axis=1)[:, None]
    pts = np.stack([P - N * .004, P + d1 * L * .5, P + d1 * L * .5 + d2 * L * .5], 1).astype('f4')
    c = bpy.data.hair_curves.new('fuzz'); c.add_curves([3] * n)
    c.attributes['position'].data.foreach_set('vector', pts.ravel())
    ra = c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT')
    ra.data.foreach_set('value', np.tile(np.array([1, .8, .3], 'f4') * radius, n))
    h = bpy.data.objects.new('fuzz', c); bpy.context.scene.collection.objects.link(h); h.parent = o
    if me.materials: c.materials.append(fibre(me.materials[0]['color']))
    return o


def tube(name, pts, r, mat, parent=None, loc=(0, 0, 0), taper=None):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 4; c.use_fill_caps = True
    sp = c.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for i, q in enumerate(pts):
        sp.points[i].co = (*q, 1); sp.points[i].radius = taper[i] if taper else 1
    sp.use_endpoint_u = True; sp.order_u = min(4, len(pts)); sp.resolution_u = 6
    return add(name, c, mat, parent, loc)


# ---------- characters ----------
INK = '#1f1a18'


class Doll:
    """Rig: root (moves) > squash (scale/lean about the feet) > body, face, arms, extras; feet hang on root."""

    def __init__(s, name, size=1.0):
        s.name = name; s.root = empty(name); s.root.scale = (size,) * 3; s.size = size
        s.sq = empty(name + '-sq', s.root); s.parts = []; s.arms = {}; s.feet = []; s.eyes = []; s.brows = []; s.mouths = {}
        s.front = []; s.extra = {}

    def felt(s, name, sdf, color, parent=None, loc=(0, 0, 0), front=False, density=2600, length=.04, voxel=.03):
        o = mesh(s.name + '-' + name, sdf, felt(color), voxel, parent or s.sq, loc, seed=len(s.parts))
        fuzz(o, density, length, seed=len(s.parts) + 3); s.parts.append(o)
        if front: s.front.append(o)
        return o

    def y_at(s, x, z):
        best = 9
        for o in s.front:
            hit, p, *_ = o.ray_cast((x - o.location.x, -8, z - o.location.z), (0, 1, 0))
            if hit: best = min(best, p.y + o.location.y)
        return best if best < 9 else -.5

    def face(s, x, z, gap=.36, eye=.088, brow='#1f1a18', tilt=0):
        """x,z is the centre between the eyes."""
        s.fc = empty(s.name + '-face', s.sq); ink = plain(INK, .16)
        ct, st = math.cos(tilt), math.sin(tilt)
        at = lambda dx, dz: (x + dx * ct - dz * st, z + dx * st + dz * ct)
        for i in (-1, 1):
            ex, ez = at(i * gap, 0); y = s.y_at(ex, ez)
            e = empty(s.name + '-eye', s.fc, (ex, y - .012, ez)); e['x'] = ex; e['z'] = ez
            mesh('eye', ball((0, 0, 0), (eye, eye * .55, eye * 1.28)), ink, .012, e, wobble=0)
            mesh('glint', ball((0, 0, 0), eye * .3), plain('#ffffff', .3, 1.2), .007, e, (-eye * .3, -eye * .52, eye * .5), wobble=0)
            mesh('glint2', ball((0, 0, 0), eye * .14), plain('#ffffff', .3, .8), .005, e, (eye * .32, -eye * .5, -eye * .45), wobble=0)
            s.eyes.append(e)
            bx, bz = at(i * gap * 1.08, eye * 2.55); by = s.y_at(bx, bz)
            b = empty(s.name + '-brow', s.fc, (bx, by - .03, bz)); b['z'] = bz
            w = .13
            tube('brow', [(-w, 0, -.035), (-w * .4, -.004, .03), (w * .4, -.004, .03), (w, 0, -.035)], .02, plain(brow, .7), b)
            b.rotation_euler.y = -tilt - i * .12; b['r'] = b.rotation_euler.y; b['side'] = i
            s.brows.append(b)
            kx, kz = at(i * gap * 1.62, -eye * 1.9); ky = s.y_at(kx, kz)
            if ky != -.5:
                blush = mesh('blush', ball((0, 0, 0), (.13, .022, .085)), felt('#e98f86'), .015, s.fc, (kx, ky + .004, kz), wobble=0)
                fuzz(blush, 3500, .03, seed=8)
        mx, mz = at(0, -.27); my = s.y_at(mx, mz) - .012
        def m(name): e = empty(s.name + '-m-' + name, s.fc, (mx, my, mz)); e.rotation_euler.y = -tilt; s.mouths[name] = e; return e
        inkm = plain(INK, .55)
        tube('smile', [(-.13, 0, .035), (-.075, -.008, -.04), (.075, -.008, -.04), (.13, 0, .035)], .021, inkm, m('smile'))
        tube('sad', [(-.11, 0, -.035), (-.06, -.008, .03), (.06, -.008, .03), (.11, 0, -.035)], .021, inkm, m('sad'))
        mesh('o', ball((0, 0, 0), (.075, .03, .092)), plain('#5b1f22', .6), .012, m('o'), wobble=0)
        op = m('open')
        half = [(-.17, .055), (0, .035), (.17, .055), (.14, -.06), (.06, -.135), (-.06, -.135), (-.14, -.06)]
        mesh('open', cushion(half, .035, .03), plain('#5b1f22', .6), .012, op, wobble=0)
        mesh('tongue', cut(ball((0, -.012, -.12), (.095, .035, .075)), box((0, 0, -.27), (.3, .3, .13), .01)), felt('#e8857f'), .01, op, wobble=0)
        s.mouth('smile')

    def mouth(s, name):
        for k, e in s.mouths.items():
            for c in e.children: c.hide_render = k != name
        s.cur = name

    def limbs(s, color, shoulders, feet, arm=.58, r=.125, foot=(.25, .3, .15), fy=0):
        for side, (x, z) in zip((-1, 1), shoulders):
            y = -.05
            piv = empty(s.name + '-arm', s.sq, (x, y, z))
            shape = union(capsule((0, 0, 0), (side * .05, -.02, -arm * .55), r * .92), capsule((side * .05, -.02, -arm * .55), (side * .02, -.05, -arm), r, r * 1.08), k=.1)
            s.felt('arm', shape, color, piv, voxel=.022); s.arms[side] = piv
        for x in feet:
            f = empty(s.name + '-foot', s.root, (x, fy - .06, foot[2] * .93)); f['x'] = x; f['z'] = foot[2] * .93
            s.felt('foot', ball((0, 0, 0), foot), color, f, voxel=.025); s.feet.append(f)
        s.lift = foot[2] * 1.72

    # per-frame controls
    def pose(s, x=None, y=None, z=0, squash=0, lean=0, yaw=0, arms=(0, 0), look=(0, 0), blink=0, brow=0, frown=0, mouth=None, feet=None, tip=0, armf=(0, 0)):
        if x is not None: s.root.location.x = x
        if y is not None: s.root.location.y = y
        s.root.location.z = z; s.root.rotation_euler = (0, 0, yaw)
        k = 1 - squash; w = 1 / math.sqrt(max(.3, k))
        s.sq.scale = (w, w, k); s.sq.rotation_euler = (tip, lean, 0); s.sq.location.z = s.lift
        for side, a, f in zip((-1, 1), arms, armf): s.arms[side].rotation_euler = (-f, -side * a, 0)
        for e in s.eyes:
            e.location.x = e['x'] + look[0] * .05; e.location.z = e['z'] + look[1] * .045
            e.scale = (1 + blink * .12, 1, max(.09, 1 - blink))
        for b in s.brows:
            b.location.z = b['z'] + brow * .07 - blink * .02; b.rotation_euler.y = b['r'] - b['side'] * frown * .5
        for i, f in enumerate(s.feet):
            dx, dz = feet[i] if feet else (0, 0)
            f.location.x = f['x'] + dx; f.location.z = f['z'] + dz
        if mouth: s.mouth(mouth)

    def tracked(s):
        out = [s.root, s.sq, *s.arms.values(), *s.eyes, *s.brows, *s.feet, *s.extra.values()]
        return out


def px(pts, cx, base): return [((x - cx) / 100, (base - y) / 100) for x, y in pts]


def iti(size=1):
    s = Doll('iti', size); g = '#8fa878'
    body = [(-1.45, .06), (-1.42, .55), (-1.25, 1.06), (-.9, 1.5), (-.42, 1.76), (.03, 1.82), (.48, 1.75), (.95, 1.45), (1.28, 1.0), (1.43, .5), (1.47, .06),
            (1.36, -.01), (.76, -.01), (.62, .06), (.5, .42), (.26, .72), (0, .8), (-.28, .72), (-.52, .42), (-.65, .06), (-.78, -.01), (-1.36, -.01)]
    s.felt('body', cushion(body, .52, .4), g, front=True)
    hat = px([(140, 105), (150, 98), (178, 98), (184, 78), (200, 70), (225, 71), (240, 80), (244, 98), (268, 100), (276, 112), (275, 142), (262, 150), (232, 147), (226, 122), (209, 111), (192, 122), (187, 147), (155, 149), (140, 140)], 208, 149)
    h = empty('iti-hat', s.sq, (.02, 0, 1.76)); s.extra['hat'] = h
    s.felt('hat', cushion(hat, .3, .17), '#dd7a60', h, voxel=.022)
    s.limbs(g, [(-1.33, .95), (1.33, .95)], [-1.02, 1.02]); s.face(.0, 1.3, .36)
    return s


def pogae(size=1):
    s = Doll('pogae', size); o, w = '#cf6238', '#eab052'
    top = px([(484, 235), (480, 170), (483, 110), (500, 75), (565, 54), (640, 45), (665, 65), (685, 125), (695, 185), (688, 205), (655, 205), (640, 195), (645, 175), (620, 163), (585, 165), (574, 182), (588, 210), (590, 235), (570, 244), (500, 246)], 603, 327)
    bot = px([(495, 247), (570, 245), (590, 236), (589, 212), (575, 184), (586, 166), (620, 164), (644, 176), (640, 195), (655, 205), (700, 205), (711, 225), (709, 295), (690, 324), (600, 328), (515, 326), (493, 305), (490, 270)], 603, 327)
    s.felt('top', cushion(top, .56, .3, .022), o, front=True); s.felt('bottom', cushion(bot, .56, .3, .022), w, front=True)
    s.limbs(o, [(-1.16, 1.5), (.98, 1.5)], [-.55, .42]); s.face(-.02, 2.18, .36)
    for f in s.feet:
        for c in f.children:
            c.data.materials[0] = felt(w)
            for q in c.children: q.data.materials[0] = fibre(w)
    return s


def puru(size=1):
    s = Doll('puru', size); n = '#3f5590'
    b = px([(1077, 38), (1050, 25), (990, 35), (930, 85), (893, 165), (886, 230), (908, 290), (955, 325), (1010, 332), (1070, 320), (1105, 280), (1113, 235), (1095, 200), (1052, 170), (1030, 130), (1036, 85), (1062, 54)], 1003, 332)
    s.felt('body', cushion(b, .58, .42), n, front=True)
    m = px([(1028, 190), (985, 200), (955, 235), (953, 280), (985, 313), (1030, 314), (1065, 297), (1081, 278), (1045, 275), (1018, 250), (1012, 215)], 1003, 332)
    s.felt('moon', cushion(m, .1, .08), '#f0dcaa', loc=(0, -.53, 0), voxel=.02)
    c = empty('puru-charm', s.sq, (.72, 0, 2.95)); s.extra['charm'] = c
    tube('cord', [(-.04, 0, 0), (.12, 0, .02), (.24, 0, -.12), (.26, 0, -.32)], .022, plain('#2c2a33', .6), c)
    mesh('bell', ball((.26, 0, -.5), .2), plain('#d9a13a', .32, metal=.75), .025, c, wobble=0)
    s.limbs(n, [(-1.08, 1.12), (1.0, 1.12)], [-.42, .46]); s.face(-.13, 1.98, .29)
    return s


def bandi(size=1):
    s = Doll('bandi', size); y = '#eeb02c'
    b = px([(200, 490), (222, 503), (245, 550), (272, 580), (318, 595), (329, 612), (308, 637), (262, 670), (232, 715), (207, 745), (175, 750), (150, 735), (139, 690), (122, 650), (80, 620), (69, 602), (85, 585), (130, 575), (160, 550), (178, 503)], 187, 750)
    s.felt('body', cushion(b, .55, .4), y, front=True)
    a = empty('bandi-ant', s.sq, (.33, 0, 2.42)); s.extra['ant'] = a
    hel = [(.0 + .04 * i / 3 + .1 * math.sin(i * .75), .1 * math.cos(i * .75), .028 * i) for i in range(22)]
    tube('spring', hel, .02, plain('#6b6660', .35, metal=.6), a)
    q = mesh('bead', ball((0, 0, 0), .2), felt('#34488f'), .02, a, (.34, 0, .72), wobble=0); fuzz(q, 3500, .035)
    s.limbs(y, [(-.74, 1.12), (.98, 1.12)], [-.33, .3], arm=.52, r=.115); s.face(.13, 1.56, .34)
    return s


def moroo(size=1):
    s = Doll('moroo', size); t = '#2f7f75'
    b = px([(520, 582), (560, 576), (650, 590), (700, 615), (712, 660), (705, 715), (680, 745), (600, 750), (520, 745), (495, 715), (489, 650), (500, 602)], 600, 750)
    h = px([(535, 460), (570, 442), (650, 437), (684, 455), (692, 500), (688, 575), (670, 601), (610, 592), (548, 572), (528, 550), (526, 490)], 600, 750)
    hole = px([(590, 495), (617, 491), (645, 494), (647, 522), (645, 550), (617, 553), (590, 550), (587, 522)], 600, 750)
    s.felt('body', cushion(b, .6, .42), t, front=True)
    hd = empty('moroo-head', s.sq, (.05, 0, 1.68)); s.extra['head'] = hd
    H = [(x - .05, z - 1.68) for x, z in h]; O = [(x - .05, z - 1.68) for x, z in hole]
    s.felt('head', cushion(H, .42, .24, holes=[O]), t, hd)
    s.felt('knob', union(capsule((.78, 0, .95), (1.08, 0, .99), .085), ball((1.17, 0, 1.0), (.12, .17, .19)), k=.05), '#e5a93a', hd, voxel=.02)
    s.limbs(t, [(-1.07, .98), (1.06, .98)], [-.43, .48]); s.face(.0, 1.18, .38)
    return s


def dungi(size=1):
    s = Doll('dungi', size); l = '#bba9cf'
    s.felt('body', union(ball((.02, 0, .82), (1.07, .82, .86)), ball((0, 0, 1.4), (.6, .5, .4)), k=.3), l, front=True)
    hd = s.felt('head', cushion([(.93 * math.cos(a) * math.cos(.12) - .73 * math.sin(a) * math.sin(.12), .93 * math.cos(a) * math.sin(.12) + .73 * math.sin(a) * math.cos(.12) + 2.32) for a in np.linspace(0, 2 * math.pi, 14, endpoint=False)], .66, .62), l, front=True)
    ring = empty('dungi-ring', s.sq, (0, 0, 1.68)); s.extra['ring'] = ring
    bpy.ops.mesh.primitive_torus_add(major_radius=1.24, minor_radius=.075, major_segments=96, minor_segments=20)
    r = bpy.context.object; r.parent = ring; r.data.materials.append(plain('#c3a6ea', .28, transmission=.55)); r.scale = (1, .82, 1)
    r.data.polygons.foreach_set('use_smooth', [True] * len(r.data.polygons))
    s.limbs(l, [(-.95, 1.05), (.98, 1.05)], [-.4, .43]); s.face(-.04, 2.36, .36, tilt=.08)
    return s


MAKERS = dict(iti=iti, pogae=pogae, puru=puru, bandi=bandi, moroo=moroo, dungi=dungi)


# ---------- scene ----------
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _mats.clear()


def setup(w=1920, h=1080, samples=64, look='AgX - Punchy', exposure=0):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'HIP'; pr.get_devices()
    for d in pr.devices: d.use = d.type == 'HIP'
    c = sc.cycles; c.device = 'GPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_use_gpu = True
    c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 2; c.transmission_bounces = 4; c.transparent_max_bounces = 6
    c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    sc.cycles_curves.shape = 'RIBBONS'
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
    sc.render.fps = FPS; sc.render.use_persistent_data = True
    sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = .35
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = look; sc.view_settings.exposure = exposure
    sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 96
    return sc


def world(top='#8ec5ea', horizon='#e9f3f3', strength=.75):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links
    tc = n.new('ShaderNodeTexCoord'); sx = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position = .02; r.color_ramp.elements[1].position = .3
    r.color_ramp.elements[0].color = srgb(horizon); r.color_ramp.elements[1].color = srgb(top)
    l.new(tc.outputs['Generated'], sx.inputs[0]); l.new(sx.outputs['Z'], r.inputs[0]); l.new(r.outputs[0], n['Background'].inputs[0])
    n['Background'].inputs[1].default_value = strength
    return w


def sun(rot=(48, 0, -38), power=3.6, color='#ffe6bf', angle=7):
    d = bpy.data.lights.new('sun', 'SUN'); d.energy = power; d.color = srgb(color)[:3]; d.angle = math.radians(angle)
    o = add('sun', d); o.rotation_euler = [math.radians(a) for a in rot]
    return o


def area(loc, target, size, power, color='#ffffff'):
    d = bpy.data.lights.new('area', 'AREA'); d.energy = power; d.size = size; d.color = srgb(color)[:3]
    o = add('area', d, loc=loc); o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


def camera(name, loc, target, lens=50, focus=None, fstop=2.8):
    d = bpy.data.cameras.new(name); d.lens = lens; o = add(name, d, loc=loc); aim(o, target)
    d.dof.use_dof = True; d.dof.aperture_fstop = fstop * .13
    d.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length
    return o


def aim(o, target): o.rotation_euler = (Vector(target) - o.location).to_track_quat('-Z', 'Y').to_euler()


# ---------- easing ----------
def clamp(v, a=0, b=1): return max(a, min(b, v))
def ease(t, a, b): u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u)
def spring(t, a, freq=2.6, damp=5):
    """0 before a, overshoots, settles at 1."""
    if t <= a: return 0
    u = t - a; return 1 - math.exp(-damp * u) * math.cos(2 * math.pi * freq * u)
def bump(t, a, b): return math.sin(math.pi * clamp((t - a) / (b - a)))
def blinks(t, times): return max([bump(t, a, a + .2) for a in times] + [0])
def hop(t, a, b, h=1.0, wind=.22, settle=.5):
    """Returns (progress, height, squash) for one jump that is airborne during a..b."""
    p = clamp((t - a) / (b - a)); z = 4 * h * p * (1 - p)
    if t < a: q = .2 * ease(t, a - wind, a - .04)
    elif t < b: q = .2 * (1 - ease(t, a, a + .06)) - .13 * bump(t, a, a + (b - a) * .7)
    else:
        u = t - b; q = .2 * math.exp(-6.5 * u) * math.cos(2 * math.pi * 2.3 * u) if u < settle * 2 else 0
    return p, z, q
