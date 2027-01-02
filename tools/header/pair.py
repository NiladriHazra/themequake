# the two things in the header, photographed: one badge with the GitHub mark and a gold star, and the theme switch, a ball that is
# ivory on one side and black on the other. both in a brass ring, in the same two enamels, with the same seam
# pair.py <out dir> ball|badge-day|badge-night|toggle|sheet-day|sheet-night <dots per px> <samples> <frames> [only these]
#   ball: 30 pictures from day to night. it goes a little further at both ends, so day is picture 2 and night picture 27
#   badge: picture 0 at rest, 1 pushed in, and from 2 on lit, as it is while you point at it: the star turns by one point and a bit
#   toggle: 17 pictures. the same ball, small, rolls from one end of a groove to the other. it stands beside the word Switches
#   sheet: 13 pictures. a page whose corner turns over, with the other theme under it. it stands beside the word Effects
# sew.py puts them together for the site. 1 unit is 20 css px
import math, os, re, sys
import bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector
OUT, PART, DOTS, SPP, MANY, *ONE = sys.argv[1:]
DOTS, MANY = float(DOTS), int(MANY); (WIDE, HIGH, UNIT), OVER = {'ball': (64, 64, 20), 'badge': (98, 64, 20), 'toggle': (54, 34, 11), 'sheet': (40, 40, 20)}[PART.split('-')[0]], .08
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
LAMPS = []
def lamp(at, size, color):
    d = bpy.data.lights.new('l', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = size; d.color = color; o = bpy.data.objects.new('l', d); bpy.context.collection.objects.link(o); o.location = at; o.rotation_euler = (-Vector(at)).to_track_quat('-Z', 'Y').to_euler(); LAMPS.append(o); return d
KEY, SIDE, LOW = lamp((-4.6, 7.4, 9.4), (6.5, 4.6), (1, .98, .955)), lamp((7.5, .6, 3.2), (2.4, 7), (.86, .93, 1)), lamp((-1.4, -8, 3), (5.5, .9), (1, .9, .78))
GROUND = mat('ground', rough=.95); me = bpy.data.meshes.new('g'); me.from_pydata([(-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0)], [], [(0, 1, 2, 3)]); _g = add('ground', me, GROUND); _g.is_shadow_catcher = True; _g.visible_glossy = False
def light(n):
    n = min(1, max(0, n)); KEY.energy, SIDE.energy, LOW.energy = mix(900, 760, n), mix(60, 210, n), mix(30, 60, n); AIR.inputs[1].default_value = mix(.95, .50, n); body(GROUND).inputs['Base Color'].default_value = rgba(mix(lin('#f4f2ea'), lin('#191916'), n))
    for a, b in TWINS: b.energy = a.energy
# the enamel is deep and glossy, and a lamp in it would be a hard white square. so the lamps are not in it. it mirrors windows of its own
# that are bent with the edge and fade out at the ends
GLAZED, REST = bpy.data.collections.new('glazed'), bpy.data.collections.new('rest')
def window(mid, half, lo, hi, power, color=(1, 1, 1), soft=.45):
    """a piece of sky: round `mid`, from `lo` to `hi` down from straight above (degrees), seen by the enamel alone"""
    A, B = 64, 16; V, G, F = [], [], []; fade = lambda x: math.cos(math.pi / 2 * x) ** 5; edge = lambda x: min(1, (1 - abs(x)) / soft) ** 1.6
    for j in range(B + 1):
        for i in range(A + 1): u, v = i / A * 2 - 1, j / B * 2 - 1; a, e = math.radians(mid + half * u), math.radians(mix(lo, hi, (v + 1) / 2)); V.append((14 * math.sin(e) * math.cos(a), 14 * math.sin(e) * math.sin(a), 14 * math.cos(e))); G.append(fade(u) * edge(v))
    for j in range(B):
        for i in range(A): k = j * (A + 1) + i; F.append((k, k + 1, k + A + 2, k + A + 1))
    me = bpy.data.meshes.new('win'); me.from_pydata(V, [], F); me.attributes.new('glow', 'FLOAT', 'POINT').data.foreach_set('value', G)
    m = bpy.data.materials.new('win'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new('ShaderNodeEmission'); o = t.nodes.new('ShaderNodeOutputMaterial'); q = t.nodes.new('ShaderNodeAttribute'); q.attribute_name = 'glow'; x = t.nodes.new('ShaderNodeMath'); x.operation = 'MULTIPLY'
    t.links.new(q.outputs['Fac'], x.inputs[0]); t.links.new(x.outputs[0], e.inputs['Strength']); see = t.nodes.new('ShaderNodeBsdfTransparent'); both = t.nodes.new('ShaderNodeAddShader'); t.links.new(e.outputs[0], both.inputs[0]); t.links.new(see.outputs[0], both.inputs[1]); t.links.new(both.outputs[0], o.inputs['Surface']); e.inputs['Color'].default_value = (*color, 1)
    w = add('win', me, m); w.visible_camera = w.visible_diffuse = w.visible_shadow = w.visible_transmission = False; w.light_linking.receiver_collection = GLAZED
    def put(k=1, turn=0): x.inputs[1].default_value = power * k; w.rotation_euler[2] = math.radians(turn)
    put(); return put
def link_up(*glazed):
    for o in glazed: GLAZED.objects.link(o)
    for o in bpy.data.objects:
        if o.type in ('MESH', 'CURVE') and o not in glazed and not o.name.startswith('win'): REST.objects.link(o)
    for o in LAMPS:
        d = o.copy(); d.data = o.data.copy(); bpy.context.collection.objects.link(d); TWINS.append((o.data, d.data)); d.visible_glossy = False; d.data.specular_factor = 0
        o.light_linking.receiver_collection, d.light_linking.receiver_collection = REST, GLAZED
TWINS = []
BRASS = mat('brass', '#eac28c', .17, 1)

MARK = re.search(r"github: '<path[^>]* d=\"([^\"]+)\"", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../apps/web/src/lib/kit/Icon.svelte')).read()).group(1)
def github(size, n=900, far=.1):
    """how far every point is from the edge of the mark, as a picture 1.3 times its size. 0 is well inside, 1 well outside"""
    from fontTools.svgLib.path import parse_path
    from fontTools.pens.recordingPen import RecordingPen
    from PIL import Image, ImageDraw
    from scipy.ndimage import distance_transform_edt as edt
    p = RecordingPen(); parse_path(MARK, p); now, big = [], Image.new('1', (n * 2, n * 2)); ink = np.zeros((n * 2, n * 2), bool)
    def close():
        im = Image.new('1', big.size); ImageDraw.Draw(im).polygon([(((x - 8) / 16 / 1.3 + .5) * n * 2, ((y - 8) / 16 / 1.3 + .5) * n * 2) for x, y in now], fill=1); ink[:] ^= np.asarray(im)
    for op, a in p.value:
        if op == 'moveTo': now = [a[0]]
        elif op == 'lineTo': now.append(a[0])
        elif op == 'curveTo':
            p0 = now[-1]
            for i in range(1, 13): t = i / 12; u = 1 - t; now.append(tuple(u**3 * p0[k] + 3 * u*u*t * a[0][k] + 3 * u*t*t * a[1][k] + t**3 * a[2][k] for k in (0, 1)))
        elif op in ('closePath', 'endPath'): close()
    d = (edt(~ink) - edt(ink)) * size * 1.3 / (n * 2); v = np.clip(d / far * .5 + .5, 0, 1).reshape(n, 2, n, 2).mean((1, 3))[::-1]
    im = bpy.data.images.new('mark', n, n, float_buffer=True, is_data=True); im.pixels.foreach_set(np.repeat(v[..., None], 4, 2).astype(np.float32).ravel()); im.pack(); return im

def rim(stretch=0., high=.27, w=.085): R, h, k = .98, high, .034; lathe('rim', [(R, 0), (R, h - k)] + arc(R - k, h - k, k, 0, 90) + arc(R - w + k, h - k, k, 90, 180) + [(R - w, .0)], BRASS, stretch=stretch)
def enamel(name, light='#f6f0e2', mark=None):
    """ivory where its own x is below nothing, black above, under one deep coat. with a mark, that lies sunk in the ivory, in black with a brass edge"""
    m = mat(name, rough=.55, coat=1., **{'Coat Roughness': .045, 'Coat IOR': 1.3, 'Specular IOR Level': 0}); b = body(m)
    def ramp(v, lo, hi, a=0., z=1., smooth=False):
        k = node(m, 'ShaderNodeMapRange'); k.interpolation_type = 'SMOOTHSTEP' if smooth else 'LINEAR'
        for i, x in enumerate((lo, hi, a, z)): k.inputs[i + 1].default_value = x
        wire(m, v, k.inputs[0]); return k.outputs[0]
    def blend(k, a, z):
        q = node(m, 'ShaderNodeMix', data_type='RGBA')
        for i, c in ((6, a), (7, z)):
            if isinstance(c, str): q.inputs[i].default_value = rgba(c)
            else: wire(m, c, q.inputs[i])
        wire(m, k, q.inputs[0]); return q.outputs[2]
    c = node(m, 'ShaderNodeTexCoord'); x = node(m, 'ShaderNodeSeparateXYZ'); wire(m, c.outputs['Object'], x.inputs[0]); color = blend(ramp(x.outputs['X'], -.006, .006), light, '#0a0a0c')
    if mark:
        at, size, far = mark; g = node(m, 'ShaderNodeNewGeometry'); v = node(m, 'ShaderNodeVectorMath', operation='MULTIPLY_ADD'); v.inputs[1].default_value = (1 / size / 1.3,) * 3; v.inputs[2].default_value = (.5 - at[0] / size / 1.3, .5 - at[1] / size / 1.3, 0); wire(m, g.outputs['Position'], v.inputs[0])
        t = node(m, 'ShaderNodeTexImage', extension='EXTEND', interpolation='Cubic'); t.image = github(size, far=far); wire(m, v.outputs[0], t.inputs[0]); d = t.outputs['Color']; to = lambda q: q / far * .5 + .5
        line = node(m, 'ShaderNodeMath', operation='MULTIPLY'); wire(m, ramp(d, to(-.004), to(.004)), line.inputs[0]); wire(m, ramp(d, to(.022), to(.03), 1, 0), line.inputs[1]); line = line.outputs[0]
        color = blend(ramp(d, to(-.004), to(.004)), '#0d0d0f', color); color = blend(line, color, '#eac28c'); wire(m, line, b.inputs['Metallic']); wire(m, ramp(line, 0, 1, .55, .2), b.inputs['Roughness'])
        n = node(m, 'ShaderNodeBump'); n.inputs['Strength'].default_value = .9; n.inputs['Distance'].default_value = .03; wire(m, ramp(d, to(-.07), to(.035), 0, 1, True), n.inputs['Height']); wire(m, n.outputs[0], b.inputs['Normal']); wire(m, n.outputs[0], b.inputs['Coat Normal'])
    wire(m, color, b.inputs['Base Color']); return m
def ball():
    rim(); m = enamel('ball')
    well = mat('well', rough=.7); lathe('well', [(.905, .012), (.8, .012)], well)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=160, ring_count=80, radius=.865, location=(0, 0, .09)); o = bpy.context.object; o.data.materials.append(m); o.data.shade_smooth()
    seam = lathe('seam', [(.868, -.02), (.882, -.012), (.882, .012), (.868, .02)], mat('seam', '#eac28c', .15, 1)); b = bmesh.new(); b.from_mesh(seam.data); bmesh.ops.delete(b, geom=[f for f in b.faces if len(f.verts) > 4], context='FACES'); b.to_mesh(seam.data); b.free(); seam.parent = o; seam.rotation_euler = (0, math.pi / 2, 0)
    sky, low = window(132, 80, 56, 84, 30), window(-52, 70, 70, 88, 5, (1, .9, .78)); link_up(o)
    def put(t):
        x = mix(-OVER, 1 + OVER, t); light(x); body(well).inputs['Base Color'].default_value = rgba(mix(lin('#2a2722'), lin('#0c0c0b'), min(1, max(0, x))))
        o.rotation_euler = (Matrix.Rotation(math.radians(-24), 3, 'Z') @ Matrix.Rotation(math.radians(mix(65, 115, x)) + math.pi / 2, 3, 'Y')).to_euler()
    return put
def badge(night):
    """the same ring pulled out, the same two enamels and the same seam. the mark lies in the light one and the star stands on the dark one"""
    L = .86; rim(L, .29); m = enamel('badge', ('#f6f0e2', '#bdb3a0')[night], ((-.9, 0), 1.02, .1))
    # a proper dome, so that it has an edge to shine along
    pad = lathe('pad', [(.895 * math.cos(a) ** .55, .11 + .14 * math.sin(a) ** 1.1) for a in np.linspace(0, math.pi / 2 - .012, 60)], m, stretch=L, turn=math.radians(-24))
    b = bpy.data.meshes.new('bar'); w, l = .022, .965; b.from_pydata([(x, y, z) for z in (.0, .258) for x, y in ((-w, -l), (w, -l), (w, l), (-w, l))], [], [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); bar = add('bar', b, BRASS, False); bar.rotation_euler[2] = math.radians(-24); v = bar.modifiers.new('b', 'BEVEL'); v.width = .012; v.segments = 3
    gold = mat('gold', '#ffd08a', .2, 1); s = star('star', gold, (.985, -.02), .55, .289, .2, .2, edge=.03); body(gold).inputs['Emission Color'].default_value = rgba('#ffb547')
    sky, low = window(112, 120, 30, 64, 30), window(-52, 70, 40, 62, 4, (1, .9, .78)); link_up(pad); light(night)
    # the star warms the enamel it stands on
    d = bpy.data.lights.new('warm', 'POINT'); d.color = (1, .68, .3); d.shadow_soft_size = .3; g = bpy.data.objects.new('warm', d); bpy.context.collection.objects.link(g); g.location = (.985, -.02, .75); g.visible_glossy = False
    def put(i):
        lit, down, t = i > 0, i == 1, max(0, i - 2) / TURN
        for o in (pad, bar): o.location.z = -.125 * down
        s.rotation_euler[2] = -math.tau / 5 * t; s.location.z = .23 + .06 * lit - .16 * down; body(gold).inputs['Emission Strength'].default_value = .2 * lit; d.energy = 2.2 * lit; sky(1 + .35 * lit - .55 * down, -16 * lit)
    return put
TURN = 16
def toggle():
    L = .74; rim(L, .3, .13); floor = mat('floor', rough=.5, coat=.5); lathe('floor', [(.86, .012), (.8, .012)], floor, stretch=L); m = enamel('ball'); B = .74
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=B, location=(0, 0, .2)); o = bpy.context.object; o.data.materials.append(m); o.data.shade_smooth()
    q = [(B + .003, -.03), (B + .024, -.018), (B + .024, .018), (B + .003, .03)]; seam = lathe('seam', q, mat('seam', '#eac28c', .15, 1)); b = bmesh.new(); b.from_mesh(seam.data); bmesh.ops.delete(b, geom=[f for f in b.faces if len(f.verts) > 4], context='FACES'); b.to_mesh(seam.data); b.free(); seam.parent = o; seam.rotation_euler = (0, math.pi / 2, 0)
    window(132, 80, 50, 84, 30); link_up(o); roll = math.degrees(2 * L / B) / 2
    def put(x):
        light(x); body(floor).inputs['Base Color'].default_value = rgba(mix(lin('#1b1b1c'), lin('#a89e8b'), x)); o.location.x = mix(-L, L, x)
        # it rolls as far round as it goes along
        o.rotation_euler = (Matrix.Rotation(math.radians(mix(90 - roll, 90 + roll, x)) + math.pi / 2, 3, 'Y') @ Matrix.Rotation(math.radians(-18), 3, 'X')).to_euler()
    return put
def sheet(night):
    light(night); W, H, N = .56, .70, 90; front, under = ('#f8f3e7', '#101012') if not night else ('#1b1b1d', '#d8cfbd')
    def page(name, color, z):
        b = bmesh.new(); k = .11; out = [(sx * (W - k) + k * math.cos(a), sy * (H - k) + k * math.sin(a)) for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in np.radians(np.linspace(a0, a0 + 90, 9))]
        return b, out
    def slab(name, m, z, grow=0.):
        b, out = page(name, None, z); f = b.faces.new([b.verts.new((x * (1 + grow), y * (1 + grow), 0)) for x, y in out]); g = bmesh.ops.extrude_face_region(b, geom=[f]); bmesh.ops.translate(b, verts=[v for v in g['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, .07)); bmesh.ops.recalc_face_normals(b, faces=b.faces); me = bpy.data.meshes.new(name); b.to_mesh(me); b.free(); o = add(name, me, m, False); o.location.z = z; v = o.modifiers.new('b', 'BEVEL'); v.width = .018; v.segments = 3; v.limit_method = 'ANGLE'; return o
    low = slab('low', mat('under', under, .35, coat=.8, **{'Coat Roughness': .1}), .06); slab('foot', BRASS, .0, .05)
    face = mat('front', front, .45, coat=.4, **{'Coat Roughness': .15}); back = mat('back', ('#e6c795', '#c99f63')[night], .42, coat=.3, **{'Coat Roughness': .2}); n = Vector((.62, -.78)).normalized(); R = .15; top = {}
    def put(t):
        # the corner at the lower right is rolled back over the page, as far as `line`
        for o in [o for o in bpy.data.objects if o.name.startswith('top')]: bpy.data.objects.remove(o)
        line = mix(.41, -.04, t); b = bmesh.new(); grid = {}; k = .11
        inside = lambda x, y: abs(x) <= W - k or abs(y) <= H - k or math.hypot(abs(x) - W + k, abs(y) - H + k) <= k + 1e-3
        for j in range(N + 1):
            for i in range(N + 1):
                x, y = (i / N * 2 - 1) * W, (j / N * 2 - 1) * H
                if abs(x) > W - k and abs(y) > H - k:                                  # pull the outer points in to the round corner
                    dx, dy = abs(x) - W + k, abs(y) - H + k; d = math.hypot(dx, dy); q = max(dx, dy) / d if d else 1; x, y = math.copysign(W - k + dx * q, x), math.copysign(H - k + dy * q, y)
                d = x * n.x + y * n.y - line; z = 0.
                if d > 0:
                    a = d / R; to, z = (R * math.sin(a), R * (1 - math.cos(a))) if a < math.pi else (-(d - math.pi * R), 2 * R); x += n.x * (to - d); y += n.y * (to - d)
                grid[i, j] = b.verts.new((x, y, z + .145))
        for j in range(N):
            for i in range(N): b.faces.new((grid[i, j], grid[i + 1, j], grid[i + 1, j + 1], grid[i, j + 1]))
        me = bpy.data.meshes.new('top'); b.to_mesh(me); b.free(); o = add('top', me, face); me.materials.append(back); v = o.modifiers.new('s', 'SOLIDIFY'); v.thickness = .016; v.offset = -1; v.material_offset = 1
    return put
put = {'ball': ball, 'badge-day': lambda: badge(0), 'badge-night': lambda: badge(1), 'toggle': toggle, 'sheet-day': lambda: sheet(0), 'sheet-night': lambda: sheet(1)}[PART]()
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = WIDE / UNIT; c = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(c); S.camera = c; c.location = (0, 0, 20); S.render.resolution_x, S.render.resolution_y = int(WIDE * DOTS), int(HIGH * DOTS)
for i in [int(v) for v in ONE] or range(MANY): put(i if 'badge' in PART else i / (MANY - 1)); S.render.filepath = f'{OUT}/{PART}-{i:02d}.png'; bpy.ops.render.render(write_still=True)
