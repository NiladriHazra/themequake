# the two things in the header, photographed: one badge with the GitHub mark and a gold star, and the theme switch, a ball that is
# ivory on one side and black on the other. both in a brass ring, in the same two enamels, with the same seam
# pair.py <out dir> ball|badge-day|badge-night <dots per px> <samples> <frames> [only these]
#   ball: 30 pictures from day to night. it goes a little further at both ends, so day is picture 2 and night picture 27
#   badge: 17 pictures, in which the star turns by one point and ends as it began, only brighter
# sew.py makes the strips the site uses out of them. 1 unit is 20 css px
import math, os, re, sys
import bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector
OUT, PART, DOTS, SPP, MANY, *ONE = sys.argv[1:]
DOTS, MANY = float(DOTS), int(MANY); WIDE, HIGH, OVER = 64 if PART == 'ball' else 98, 64, .08
mix = lambda a, b, k: a + (b - a) * k
def lin(h):
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
rgba = lambda c: (*[float(v) for v in (lin(c) if isinstance(c, str) else c)], 1)
def mat(name, color='#ffffff', rough=.5, metal=0., coat=0., **more):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    for k, v in {'Base Color': rgba(color), 'Roughness': rough, 'Metallic': metal, 'Coat Weight': coat, 'Coat Roughness': .06, **more}.items(): b.inputs[k].default_value = v
    return m
def node(m, kind, **put):
    n = m.node_tree.nodes.new(kind)
    for k, v in put.items():
        if k in n.inputs: n.inputs[k].default_value = v
        else: setattr(n, k, v)
    return n
wire = lambda m, a, b: m.node_tree.links.new(a, b)
body = lambda m: m.node_tree.nodes['Principled BSDF']
def add(name, me, m, smooth=True):
    me.materials.append(m)
    if smooth: me.shade_smooth()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def lathe(name, prof, m, at=(0, 0), stretch=0., n=160, turn=0.):
    """a profile (radius, height) taken round. stretch pulls it out into a pill of that half length"""
    P, F = [], []
    for r, z in prof:
        for i in range(n): a = math.tau * (i + .5) / n; c, s = math.cos(a), math.sin(a); P.append((r * c + (stretch if c > 0 else -stretch), r * s, z))
    for j in range(len(prof) - 1):
        for i in range(n): k = (i + 1) % n; F.append((j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i))
    F.append(tuple((len(prof) - 1) * n + i for i in range(n)))
    me = bpy.data.meshes.new(name); me.from_pydata(P, [], F); me.update(); q = bmesh.new(); q.from_mesh(me)
    if prof[-1][0] < prof[0][0] and abs(prof[0][1] - prof[-1][1]) < 1e-6 and len(prof) == 2:
        for f in q.faces: f.normal_update(); f.normal.z < 0 and f.normal_flip()
    q.to_mesh(me); q.free(); o = add(name, me, m); o.location = (*at, 0); me.transform(Matrix.Rotation(-turn, 4, 'Z')); o.rotation_euler[2] = turn
    e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(38); return o
def arc(r, z, k, a0, a1, n=8): return [(r + k * math.cos(math.radians(mix(a0, a1, i / n))), z + k * math.sin(math.radians(mix(a0, a1, i / n)))) for i in range(n + 1)]
def star(name, m, at, R=.64, r=.335, h=.2, base=0., puff=.0, edge=.04, seg=5, rot=0):
    """five points, each with two faces that meet along a ridge"""
    b = bmesh.new(); ring = []
    for i in range(10): a = math.pi / 2 + math.pi * i / 5; q = R if i % 2 == 0 else r; ring.append((q * math.cos(a), q * math.sin(a)))
    lo = [b.verts.new((x, y, 0)) for x, y in ring]; mid = [b.verts.new((x, y, .05)) for x, y in ring]; top = b.verts.new((0, 0, .05 + h))
    for i in range(10): k = (i + 1) % 10; b.faces.new((lo[i], lo[k], mid[k], mid[i])); b.faces.new((mid[i], mid[k], top))
    b.faces.new(lo[::-1]); bmesh.ops.recalc_face_normals(b, faces=b.faces); me = bpy.data.meshes.new(name); b.to_mesh(me); b.free(); o = add(name, me, m, False); o.location = (*at, base); o.rotation_euler[2] = rot
    v = o.modifiers.new('b', 'BEVEL'); v.width = edge; v.segments = seg; v.limit_method = 'ANGLE'; v.angle_limit = math.radians(8); me.shade_smooth(); s = o.modifiers.new('n', 'WEIGHTED_NORMAL'); return o

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.engine = 'CYCLES'; C = S.cycles; C.samples = int(SPP); C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'; C.max_bounces = 8; C.caustics_reflective = C.caustics_refractive = False; C.sample_clamp_indirect = 4; C.seed = 3
S.render.use_persistent_data = True; S.render.film_transparent = True; S.view_settings.view_transform = 'Standard'; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; C.filter_width = 1.2
# a room with a big window at the upper left, a pale ceiling and a dark floor, so that metal has something to mirror
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; w = S.world.node_tree; AIR = w.nodes['Background']
tc = w.nodes.new('ShaderNodeTexCoord'); sp = w.nodes.new('ShaderNodeSeparateXYZ'); mr = w.nodes.new('ShaderNodeMapRange'); cr = w.nodes.new('ShaderNodeValToRGB'); mr.inputs[1].default_value = -1
w.links.new(tc.outputs['Generated'], sp.inputs[0]); w.links.new(sp.outputs['Y'], mr.inputs[0]); w.links.new(mr.outputs[0], cr.inputs[0]); w.links.new(cr.outputs[0], AIR.inputs[0])
e = cr.color_ramp.elements; e[0].position = .28; e[0].color = (.07, .07, .075, 1); e[1].position = .70; e[1].color = (1, 1, 1.02, 1)
def lamp(at, size, color):
    d = bpy.data.lights.new('l', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = size; d.color = color; o = bpy.data.objects.new('l', d); bpy.context.collection.objects.link(o); o.location = at; o.rotation_euler = (-Vector(at)).to_track_quat('-Z', 'Y').to_euler(); return d
KEY, SIDE, LOW = lamp((-4.6, 7.4, 9.4), (6.5, 4.6), (1, .98, .955)), lamp((7.5, .6, 3.2), (2.4, 7), (.86, .93, 1)), lamp((-1.4, -8, 3), (5.5, .9), (1, .9, .78))
GROUND = mat('ground', rough=.95); me = bpy.data.meshes.new('g'); me.from_pydata([(-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0)], [], [(0, 1, 2, 3)]); _g = add('ground', me, GROUND); _g.is_shadow_catcher = True; _g.visible_glossy = False
def light(n):
    n = min(1, max(0, n)); KEY.energy, SIDE.energy, LOW.energy = mix(900, 760, n), mix(60, 210, n), mix(30, 60, n); AIR.inputs[1].default_value = mix(.95, .50, n); body(GROUND).inputs['Base Color'].default_value = rgba(mix(lin('#f4f2ea'), lin('#191916'), n))
BRASS = mat('brass', '#eac28c', .17, 1)

MARK = re.search(r"github: '<path[^>]* d=\"([^\"]+)\"", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../apps/web/src/lib/kit/Icon.svelte')).read()).group(1)
def github(m, at, size=1., z=0., deep=.03, bev=.008):
    from fontTools.svgLib.path import parse_path
    from fontTools.pens.recordingPen import RecordingPen
    p = RecordingPen(); parse_path(MARK, p); paths, now = [], []
    for op, a in p.value:
        if op == 'moveTo': now = [a[0]]
        elif op == 'lineTo': now.append(a[0])
        elif op == 'curveTo':
            p0 = now[-1]
            for i in range(1, 9): t = i / 8; u = 1 - t; now.append(tuple(u**3 * p0[k] + 3 * u*u*t * a[0][k] + 3 * u*t*t * a[1][k] + t**3 * a[2][k] for k in (0, 1)))
        elif op in ('closePath', 'endPath'): paths.append(now)
    cu = bpy.data.curves.new('mark', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = deep; cu.bevel_depth = bev; cu.bevel_resolution = 2
    for q in paths:
        q = [v for i, v in enumerate(q) if i == 0 or math.dist(v, q[i - 1]) > 1e-4]; q = q[:-1] if math.dist(q[0], q[-1]) < 1e-4 else q
        s = cu.splines.new('POLY'); s.points.add(len(q) - 1); s.use_cyclic_u = True
        for i, (x, y) in enumerate(q): s.points[i].co = ((x - 8) / 16 * size, (8 - y) / 16 * size, 0, 1)
    cu.materials.append(m); o = bpy.data.objects.new('mark', cu); bpy.context.collection.objects.link(o); o.location = (*at, z + deep); return o

def rim(stretch=0.): R, w, h, k = .98, .085, .22, .034; lathe('rim', [(R, 0), (R, h - k)] + arc(R - k, h - k, k, 0, 90) + arc(R - w + k, h - k, k, 90, 180) + [(R - w, .0)], BRASS, stretch=stretch)
def enamel(name):
    """ivory where its own x is below nothing, black above. what it mirrors is soft"""
    m = mat(name, rough=.3, coat=.9, **{'Coat Roughness': .2}); c = node(m, 'ShaderNodeTexCoord'); s = node(m, 'ShaderNodeSeparateXYZ'); wire(m, c.outputs['Object'], s.inputs[0]); k = node(m, 'ShaderNodeMapRange'); k.inputs[1].default_value = -.006; k.inputs[2].default_value = .006; wire(m, s.outputs['X'], k.inputs[0]); q = node(m, 'ShaderNodeMix', data_type='RGBA'); q.inputs[6].default_value, q.inputs[7].default_value = rgba('#f6f0e2'), rgba('#161617'); wire(m, k.outputs[0], q.inputs[0]); wire(m, q.outputs[2], body(m).inputs['Base Color']); return m
def ball():
    rim(); m = enamel('ball')
    well = mat('well', rough=.7); lathe('well', [(.905, .012), (.8, .012)], well)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=160, ring_count=80, radius=.865, location=(0, 0, .06)); o = bpy.context.object; o.data.materials.append(m); o.data.shade_smooth()
    seam = lathe('seam', [(.868, -.02), (.882, -.012), (.882, .012), (.868, .02)], mat('seam', '#eac28c', .15, 1)); b = bmesh.new(); b.from_mesh(seam.data); bmesh.ops.delete(b, geom=[f for f in b.faces if len(f.verts) > 4], context='FACES'); b.to_mesh(seam.data); b.free(); seam.parent = o; seam.rotation_euler = (0, math.pi / 2, 0)
    def put(t):
        x = mix(-OVER, 1 + OVER, t); light(x); body(well).inputs['Base Color'].default_value = rgba(mix(lin('#2a2722'), lin('#0c0c0b'), min(1, max(0, x))))
        o.rotation_euler = (Matrix.Rotation(math.radians(-24), 3, 'Z') @ Matrix.Rotation(math.radians(mix(65, 115, x)) + math.pi / 2, 3, 'Y')).to_euler()
    return put
def badge(night):
    """the same ring pulled out, the same two enamels and the same seam. the mark stands on the light one and the star on the dark one"""
    L = .86; rim(L); m = enamel('badge'); light(night)
    lathe('pad', [(.895 * math.cos(a) ** .8, .05 + .10 * math.sin(a)) for a in np.linspace(0, math.pi / 2 - .012, 40)], m, stretch=L, turn=math.radians(-24))
    b = bpy.data.meshes.new('bar'); w, l = .022, .965; b.from_pydata([(x, y, z) for z in (.0, .158) for x, y in ((-w, -l), (w, -l), (w, l), (-w, l))], [], [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); bar = add('bar', b, BRASS, False); bar.rotation_euler[2] = math.radians(-24); v = bar.modifiers.new('b', 'BEVEL'); v.width = .012; v.segments = 3
    github(mat('mark', '#17171a', .3, coat=.6), (-.84, 0), 1.06, .07, .05, .008)
    gold = mat('gold', '#ffd08a', .2, 1); s = star('star', gold, (.86, -.03), .61, .32, .2, .13, edge=.03); body(gold).inputs['Emission Color'].default_value = rgba('#ffb547')
    def put(t): s.rotation_euler[2] = -math.tau / 5 * t; s.location.z = .13 + .05 * math.sin(math.pi * min(1, t) / 2); body(gold).inputs['Emission Strength'].default_value = .16 * t
    return put
put = {'ball': ball, 'badge-day': lambda: badge(0), 'badge-night': lambda: badge(1)}[PART]()
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = WIDE / 20; c = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(c); S.camera = c; c.location = (0, 0, 20); S.render.resolution_x, S.render.resolution_y = int(WIDE * DOTS), int(HIGH * DOTS)
for i in [int(v) for v in ONE] or range(MANY): put(i / (MANY - 1)); S.render.filepath = f'{OUT}/{PART}-{i:02d}.png'; bpy.ops.render.render(write_still=True)
