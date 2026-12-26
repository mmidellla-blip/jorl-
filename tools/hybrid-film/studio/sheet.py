"""Character sheet still, to compare against the original designs: blender -b -P sheet.py -- out.jpg"""
import sys, pathlib, time
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from felt import *
out = sys.argv[sys.argv.index('--') + 1]
reset(); t = time.time()
sc = setup(1500, 1000, 48); sc.render.use_motion_blur = False
world('#f7e6d2', '#fbeedd', .6); sun((42, 0, -30), 2.8, angle=14)
bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(plain('#f6dfc6', .9))
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 8, 0), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(plain('#f6dfc6', .9))
moods = dict(iti=dict(mouth='o', arms=(.3, 1.9), brow=1), pogae=dict(mouth='smile', arms=(.6, .6)), puru=dict(mouth='smile', arms=(.3, .3)),
             bandi=dict(mouth='open', arms=(1.4, 1.6), brow=1), moroo=dict(mouth='smile', arms=(.3, 1.2)), dungi=dict(mouth='sad', arms=(.2, .2), frown=-1))
for i, (k, f) in enumerate(MAKERS.items()):
    d = f(1); d.pose((i % 3 - 1) * 4.1, 0 if i > 2 else 4.4, **moods[k])
    d.root.location.z = 0
sc.camera = camera('c', (0, -17, 7.4), (0, 1.6, 1.9), 50, (0, 0, 1.5), 16)
sc.render.filepath = out; print('BUILD', round(time.time() - t, 1)); t = time.time(); bpy.ops.render.render(write_still=True); print('RENDER', round(time.time() - t, 1))
