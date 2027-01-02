# the room the cards are photographed in: one made thing on a quiet wall, one big soft lamp from the upper left.
# studio.py <hammer.npz> <out dir> <card> <w> <samples> <half:t> [<half:t> ...]
#   half 0 goes from light to dark and half 1 goes back. t runs from 0 to 1
import math, os, sys, time
import bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector
from scipy.spatial import Voronoi

HAMMER, OUT, CARD, W, SPP, *SHOTS = sys.argv[1:]
W = int(W); H = W * 2 // 3
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
mix = lambda a, b, k: a + (b - a) * k
def lin(h):
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
rgba = lambda c: (*[float(v) for v in (lin(c) if isinstance(c, str) else c)], 1)

# --- stuff
def mat(name, color='#ffffff', rough=.5, metal=0., coat=0., coat_rough=.08, **more):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    for k, v in {'Base Color': rgba(color), 'Roughness': rough, 'Metallic': metal, 'Coat Weight': coat, 'Coat Roughness': coat_rough, **more}.items(): b.inputs[k].default_value = v
    return m
def node(m, kind, **put):
    n = m.node_tree.nodes.new(kind)
    for k, v in put.items():
        if k in n.inputs: n.inputs[k].default_value = v
        else: setattr(n, k, v)
    return n
def wire(m, a, b): m.node_tree.links.new(a, b)
def body(m): return m.node_tree.nodes['Principled BSDF']
def bump(m, height, strength, dist=.01):
    n = node(m, 'ShaderNodeBump', Strength=strength, Distance=dist); wire(m, height, n.inputs['Height']); wire(m, n.outputs[0], body(m).inputs['Normal']); return n
def noise(m, scale, detail=3., space='Object'):
    c = node(m, 'ShaderNodeTexCoord'); n = node(m, 'ShaderNodeTexNoise', Scale=scale, Detail=detail); wire(m, c.outputs[space], n.inputs['Vector']); return n.outputs[0]
def attr(m, name): return node(m, 'ShaderNodeAttribute', attribute_name=name)
def ramp(m, fac, *stops):
    n = node(m, 'ShaderNodeValToRGB'); e = n.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for x, (at, c) in zip(e, stops): x.position = at; x.color = rgba(c)
    wire(m, fac, n.inputs[0]); return n.outputs[0]
def thing(name, verts, faces, m, smooth=True, **data):
    me = bpy.data.meshes.new(name); me.from_pydata(np.asarray(verts).tolist(), [], np.asarray(faces).tolist() if not isinstance(faces, list) else faces); me.update()
    for k, v in data.items(): me.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', np.asarray(v, np.float32).ravel())
    me.shade_smooth() if smooth else None
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); me.materials.append(m); return o
def reshape(o, verts, **data):
    o.data.vertices.foreach_set('co', np.asarray(verts, np.float32).ravel())
    for k, v in data.items(): o.data.attributes[k].data.foreach_set('value', np.asarray(v, np.float32).ravel())
    o.data.update()
def outline(w, h, r, n=14):
    p = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1): a = math.radians(a0 + 90 * i / n); p.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return np.array(p)
def plate(name, poly, z0, z1, m, edge=.02, at=(0, 0), seg=4):
    """A flat outline with a thickness and soft edges."""
    b = bmesh.new(); f = b.faces.new([b.verts.new((x - at[0], y - at[1], z0)) for x, y in poly]); f.normal_update()
    if f.normal.z > 0: f.normal_flip()
    top = bmesh.ops.extrude_face_region(b, geom=[f]); bmesh.ops.translate(b, verts=[v for v in top['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, z1 - z0))
    bmesh.ops.recalc_face_normals(b, faces=b.faces); me = bpy.data.meshes.new(name); b.to_mesh(me); b.free(); me.materials.append(m)
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = (*at, 0)
    if edge: v = o.modifiers.new('b', 'BEVEL'); v.width = edge; v.segments = seg; v.limit_method = 'ANGLE'; v.angle_limit = math.radians(50); v.harden_normals = False
    me.shade_smooth(); s = o.modifiers.new('n', 'WEIGHTED_NORMAL'); s.keep_sharp = True; return o
def sheet(w, h, r, nx, ny):
    """A rounded sheet as a grid, in flat places. gives the places and the faces"""
    v = np.linspace(-1, 1, ny); y = v * h / 2; over = np.maximum(np.abs(y) - (h / 2 - r), 0); half = w / 2 - r + np.sqrt(np.maximum(r * r - over * over, 0))
    u = np.linspace(-1, 1, nx); X = u[None] * half[:, None]; Y = np.repeat(y[:, None], nx, 1); i = np.arange(nx * ny).reshape(ny, nx)
    return X.ravel(), Y.ravel(), np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)

# --- the room
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.engine = 'CYCLES'; C = S.cycles; C.samples = int(SPP); C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'; C.use_adaptive_sampling = True; C.adaptive_threshold = .02
C.max_bounces = 10; C.transmission_bounces = 8; C.transparent_max_bounces = 16; C.caustics_reflective = C.caustics_refractive = False; C.sample_clamp_indirect = 4
S.render.use_persistent_data = True; S.render.resolution_x, S.render.resolution_y = W, H; S.view_settings.view_transform = 'Raw'; S.view_settings.exposure = -2; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_depth = '16'
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; AIR = S.world.node_tree.nodes['Background']
# polished things see a pale ceiling and a dark floor
_c = S.world.node_tree; _t = _c.nodes.new('ShaderNodeTexCoord'); _s = _c.nodes.new('ShaderNodeSeparateXYZ'); _r = _c.nodes.new('ShaderNodeValToRGB'); _m = _c.nodes.new('ShaderNodeMapRange'); _m.inputs[1].default_value = -1
_c.links.new(_t.outputs['Generated'], _s.inputs[0]); _c.links.new(_s.outputs['Y'], _m.inputs[0]); _c.links.new(_m.outputs[0], _r.inputs[0]); _c.links.new(_r.outputs[0], AIR.inputs[0])
_r.color_ramp.elements[0].color = (.10, .10, .105, 1); _r.color_ramp.elements[0].position = .25; _r.color_ramp.elements[1].color = (1, 1, 1.02, 1); _r.color_ramp.elements[1].position = .8
def lamp(at, size, color, spread=180):
    d = bpy.data.lights.new('l', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = size; d.color = color; d.spread = math.radians(spread); o = bpy.data.objects.new('l', d); bpy.context.collection.objects.link(o)
    o.location = at; o.rotation_euler = (-Vector(at)).to_track_quat('-Z', 'Y').to_euler(); return d
KEY, STRIP, LOW = lamp((-5.6, 9.0, 11.8), (5.2, 4.0), (1, .98, .955)), lamp((8.5, 1.1, 3.6), (1, 6), (.86, .93, 1)), lamp((-1.4, -9, 3), (5.5, .9), (1, .9, .78))
cam = bpy.data.cameras.new('c'); cam.lens = 100; cam.sensor_width = 36; EYE = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(EYE); S.camera = EYE
def look(tilt=0., turn=0., wide=6.2, at=(0, 0, 0)):
    d = wide * 100 / 36; a, b = math.radians(tilt), math.radians(turn); v = Vector((math.sin(b), -math.sin(a) * math.cos(b), math.cos(a) * math.cos(b))) * d
    EYE.location = Vector(at) + v; z = v.normalized(); x = Vector((0, 1, 0)).cross(z).normalized(); EYE.rotation_euler = Matrix((x, z.cross(x), z)).transposed().to_euler()
WALL = mat('wall', rough=.92); _w = bpy.data.meshes.new('wall'); _w.from_pydata([(-40, -40, 0), (40, -40, 0), (40, 40, 0), (-40, 40, 0)], [], [(0, 1, 2, 3)]); _w.materials.append(WALL); bpy.context.collection.objects.link(bpy.data.objects.new('wall', _w))
GLIDE = []          # what goes from one colour to another along with the light
def light(n, day, night):
    """n: 0 is day, 1 is night. the lamp goes down and the wall is another wall by then"""
    up = {'hammerfall': 1.45, 'tide': 1.5, 'zip': 1.2, 'aperture': 1.2}.get(CARD, 1); KEY.energy = mix(1750, 1150 * up, n); STRIP.energy = mix(90, 430 * up, n); LOW.energy = mix(36, 40, n); AIR.inputs[1].default_value = float(mix(.66, .17, n))
    for m, a, b in [(WALL, day, night)] + GLIDE: body(m).inputs['Base Color'].default_value = rgba(mix(lin(a), lin(b), n))

CREAM, COAL = '#f4efe4', '#24262b'
def clay(name, c): return mat(name, c, .34, coat=.55, coat_rough=.12)

# --- the cards. each makes its things once and gives back what puts them where they are at t
def hammer():
    """Steel, black enamel, brass and walnut, the same as on the page. x points out of the broad face"""
    d = np.load(HAMMER); root = bpy.data.objects.new('hammer', None); bpy.context.collection.objects.link(root)
    def lathe(m):          # fine lines left by the lathe: along the axis on the side, outwards on the face
        sep = node(m, 'ShaderNodeSeparateXYZ'); wire(m, node(m, 'ShaderNodeTexCoord').outputs['Object'], sep.inputs[0])
        r = node(m, 'ShaderNodeMath', operation='POWER'); sq = node(m, 'ShaderNodeMath', operation='MULTIPLY_ADD'); y2 = node(m, 'ShaderNodeMath', operation='MULTIPLY'); r.inputs[1].default_value = .5
        for k in (0, 1): wire(m, sep.outputs['Y'], y2.inputs[k]); wire(m, sep.outputs['Z'], sq.inputs[k])
        wire(m, y2.outputs[0], sq.inputs[2]); wire(m, sq.outputs[0], r.inputs[0]); add = node(m, 'ShaderNodeMath', operation='ADD'); wire(m, sep.outputs['X'], add.inputs[0]); wire(m, r.outputs[0], add.inputs[1])
        n = node(m, 'ShaderNodeTexNoise', noise_dimensions='1D', Scale=90, Detail=2); wire(m, add.outputs[0], n.inputs['W']); return sep, r.outputs[0], n.outputs[0]
    iron = mat('steel', '#b9bfc8', .24, 1); sep, r, lines = lathe(iron)
    stops = [(0, 1), (.026, 1), (.029, 0)]          # a quake on the face, in brass: each ring a little further out and a little finer
    for at, w in ((.075, .009), (.135, .008), (.208, .007), (.292, .006)): stops += [(at - w - .002, 0), (at - w, 1), (at + w, 1), (at + w + .002, 0)]
    wide = node(iron, 'ShaderNodeMath', operation='MULTIPLY'); wide.inputs[1].default_value = 2; wire(iron, r, wide.inputs[0]); rings = ramp(iron, wide.outputs[0], *[(at * 2, '#ffffff' if on else '#000000') for at, on in stops])
    front = node(iron, 'ShaderNodeMath', operation='GREATER_THAN'); front.inputs[1].default_value = .58; wire(iron, sep.outputs['X'], front.inputs[0]); inlay = node(iron, 'ShaderNodeMath', operation='MULTIPLY'); wire(iron, rings, inlay.inputs[0]); wire(iron, front.outputs[0], inlay.inputs[1])
    wire(iron, ramp(iron, inlay.outputs[0], (0, '#b9bfc8'), (1, '#d9a75c')), body(iron).inputs['Base Color'])
    worn = node(iron, 'ShaderNodeMapRange'); wire(iron, noise(iron, 6, 6), worn.inputs[0]); worn.inputs[3].default_value = .17; worn.inputs[4].default_value = .33; wire(iron, worn.outputs[0], body(iron).inputs['Roughness']); bump(iron, lines, .10, .004)
    knob = mat('ball', '#b9bfc8', .2, 1); brass = mat('brass', '#cba468', .24, 1); paint = mat('enamel', '#040507', .34, coat=.8, coat_rough=.05); walnut = mat('walnut', '#5a2d16', .36, coat=.6, coat_rough=.14)
    grain = node(walnut, 'ShaderNodeMapping'); grain.inputs['Scale'].default_value = (30, 2.2, 30); wire(walnut, node(walnut, 'ShaderNodeTexCoord').outputs['Object'], grain.inputs['Vector'])
    n = node(walnut, 'ShaderNodeTexNoise', Scale=1, Detail=6); wire(walnut, grain.outputs[0], n.inputs['Vector']); wire(walnut, ramp(walnut, n.outputs[0], (.30, '#2c1309'), (.52, '#6e3a1c'), (.72, '#9a5a2e')), body(walnut).inputs['Base Color']); bump(walnut, n.outputs[0], .12, .004)
    for n, m in (('steel', iron), ('ball', knob), ('enamel', paint), ('wood', walnut), ('band', brass), ('brass', brass)): thing(n, d[n + '_p'], d[n + '_t'], m).parent = root
    return root
def cells(hit, poly, rng):
    """A pane broken from one place, into long uneven splinters: cracks run out from the blow and bend, and each gap between two is snapped across where it likes"""
    n = 21; knots = np.array([0, .16, .38, .7, 1.1, 1.6, 2.3, 4.5]); at = np.sort((np.arange(n) + rng.uniform(-.36, .36, n)) * math.tau / n); bend = np.cumsum(rng.normal(0, 1, (n, len(knots))) * [0, .0, .11, .09, .07, .05, .04, .0], 1)
    ends = rng.choice([.38, .7, 9, 9, 9], n)                                  # some cracks only begin further out
    def spot(i, r): i %= n; a = at[i] + np.interp(r, knots, bend[i]); return hit + r * np.array([math.cos(a), math.sin(a)])
    def side(i, r0, r1): return [spot(i, r0)] + [spot(i, r) for r in knots if r0 + .02 < r < r1 - .02] + [spot(i, r1)]
    out = []; starts = np.where(ends < 9, ends, 0.); starts[np.roll(starts, 1) > 0] = 0
    def piece(i, j, a0, a1, b0, b1): q = side(i, a0, a1) + side(j, b0, b1)[::-1]; out.append(np.array([v for k, v in enumerate(q) if np.linalg.norm(v - q[k - 1]) > .004]))
    for near in ([k for k in range(n) if starts[k] == 0],):
        for a, j in enumerate(near):
            k = near[(a + 1) % len(near)]; mid = [m for m in range(j + 1, j + 1 + (k - j) % n) if m % n != k]; split = starts[mid[0] % n] if mid else None
            cuts = np.cumsum(rng.uniform(.26, .62, 3)) * rng.uniform(.8, 1.25); skew = rng.uniform(-.16, .16, 3)
            if split is None:
                p0 = p1 = 0.
                for c, w in [(c, w) for c, w in zip(cuts, skew) if c < .95] + [(4.4, 0)]: u, v = max(c + w, p0 + .05), max(c - w, p1 + .05); piece(j, k, p0, u, p1, v); p0, p1 = u, v
            else:
                piece(j, k, 0., split, 0., split); m = mid[0]
                for x, y in ((j, m), (m, k)):
                    p0 = p1 = split
                    c = split + rng.uniform(.3, .8); w = rng.uniform(-.15, .15)
                    for c, w in ([(c, w)] if c < .95 else []) + [(4.4, 0)]: u, v = max(c + w, p0 + .05), max(c - w, p1 + .05); piece(x, y, p0, u, p1, v); p0, p1 = u, v
    done = []
    for q in out:
        for a, b in zip(poly, np.roll(poly, -1, 0)):          # kept inside the outline
            e = b - a; s = [e[0] * (p[1] - a[1]) - e[1] * (p[0] - a[0]) for p in q]; m = []
            for k in range(len(q)):
                p0, p1, s0, s1 = q[k - 1], q[k], s[k - 1], s[k]
                if (s0 >= 0) != (s1 >= 0): m.append(p0 + (p1 - p0) * s0 / (s0 - s1))
                if s1 >= 0: m.append(p1)
            q = np.array(m)
            if len(q) < 3: break
        if len(q) < 3: continue
        q = q[np.linalg.norm(q - np.roll(q, 1, 0), axis=1) > .006]
        if len(q) > 2: done.append(q)
    return done
def glassy(m, edge, shine):
    """Solid while the object's colour is black, clear glass with a bright edge once it is white"""
    b = body(m); end = next(n for n in m.node_tree.nodes if n.type == 'OUTPUT_MATERIAL'); own = node(m, 'ShaderNodeObjectInfo')
    glass = node(m, 'ShaderNodeBsdfPrincipled'); glass.inputs['Base Color'].default_value = rgba('#f2fbff'); glass.inputs['Roughness'].default_value = .03; glass.inputs['Transmission Weight'].default_value = 1; glass.inputs['IOR'].default_value = 1.32
    veil = node(m, 'ShaderNodeMixShader'); veil.inputs[0].default_value = .22; wire(m, glass.outputs[0], veil.inputs[1]); wire(m, b.outputs[0], veil.inputs[2])          # a little of what it was stays on it
    rim = node(m, 'ShaderNodeEmission'); rim.inputs[0].default_value = rgba(edge); rim.inputs[1].default_value = shine
    at = node(m, 'ShaderNodeTexCoord'); z = node(m, 'ShaderNodeSeparateXYZ'); wire(m, at.outputs['Normal'], z.inputs[0]); up = node(m, 'ShaderNodeMath', operation='ABSOLUTE'); wire(m, z.outputs['Z'], up.inputs[0])
    side = node(m, 'ShaderNodeMapRange'); wire(m, up.outputs[0], side.inputs[0]); side.inputs[1].default_value = .55; side.inputs[2].default_value = .95; side.inputs[3].default_value = .8; side.inputs[4].default_value = 0
    clear = node(m, 'ShaderNodeMixShader'); wire(m, side.outputs[0], clear.inputs[0]); wire(m, veil.outputs[0], clear.inputs[1]); wire(m, rim.outputs[0], clear.inputs[2])
    way = node(m, 'ShaderNodeLightPath'); gone = node(m, 'ShaderNodeBsdfTransparent'); gone.inputs[0].default_value = (.72, .78, .8, 1); thru = node(m, 'ShaderNodeMixShader'); wire(m, way.outputs['Is Shadow Ray'], thru.inputs[0]); wire(m, clear.outputs[0], thru.inputs[1]); wire(m, gone.outputs[0], thru.inputs[2])
    mix_ = node(m, 'ShaderNodeMixShader'); wire(m, own.outputs['Color'], mix_.inputs[0]); wire(m, b.outputs[0], mix_.inputs[1]); wire(m, thru.outputs[0], mix_.inputs[2]); wire(m, mix_.outputs[0], end.inputs[0]); return m
def hammerfall(dark):
    S_ = .92; look(0, 0, 6.2, (.02, -.12, 0)); poly = outline(3.1, 2.1, .2); hit = np.array((-.42, .24)); rng = np.random.default_rng(11); top, under = (COAL, CREAM) if dark else (CREAM, COAL)
    low = plate('under', poly * .985, .0, .13, clay('under', under), .025); skin = clay('top', top); parts = []
    if dark:          # where it broke it is paler, so every edge can be read
        raw = node(skin, 'ShaderNodeTexCoord'); z = node(skin, 'ShaderNodeSeparateXYZ'); wire(skin, raw.outputs['Normal'], z.inputs[0]); wire(skin, ramp(skin, z.outputs['Z'], (.25, '#9a9da6'), (.80, '#4a4d56'), (.97, top)), body(skin).inputs['Base Color'])
    loose = glassy(skin.copy(), '#bfe6ff' if dark else '#dff1f4', .8 if dark else .55)          # what comes off turns to clear glass, as it does on the page
    for q in cells(hit, poly, rng):
        c = q.mean(0); o = plate('piece', c + (q - c) * .996, .115, .245, loose, .007, c, 2); d = c - hit; r = float(np.hypot(*d)); parts.append((o, c, d / max(r, .05), r, rng.normal(size=3), rng.random()))
    whole = plate('whole', poly, .115, .245, skin, .025); h = hammer(); h.scale = (S_,) * 3
    def put(t):
        up = float(ss(.84, 1, t)); low.scale = (mix(1, 1 / .985, up),) * 2 + (1,); low.location.z = -.03 + .145 * up; hitting = .30; u = t - hitting; whole.hide_render = u >= 0
        for o, c, d, r, spin, luck in parts:
            o.hide_render = u < 0
            a = max(0., u - r * .035); near = math.exp(-(r / .62) ** 2); s = 1 - math.exp(-a * 26)
            fall = max(0., a - .10 - r * .05 - luck * .05); out = s * (.045 + .34 * near); free = 1 - .8 * float(ss(-.1, .5, d[0] * .75 - d[1] * .66))   # none of it goes through the hammer + fall * .9
            o.location = (c[0] + d[0] * out, c[1] + d[1] * out - 21 * fall * fall, s * near * (.16 + .34 * luck) * free + fall * 1.5 + (0 if a else .002 * luck))          # two that share a surface would turn black
            g = min(1., max(0., s * (near * 1.9 - .35)) + fall * 5); o.color = (g, g, g, 1)
            k = s * near * .55 * free + s * .018 + fall * 3.2; o.rotation_euler = (d[1] * -k + spin[0] * fall * 1.5, d[0] * k + spin[1] * fall * 1.5, spin[2] * (s * near * .2 + fall))
        # it comes from in front, over the right shoulder, and goes back the same way
        back = ss(0, 1, (hitting - t) / .26) if t < hitting else ss(.16, .62, u); lift = back ** 1.25; kick = .05 * math.sin(min(u * 16, math.pi)) if u > 0 else 0
        grip = Vector((.26, -.95, .16)).normalized(); down = Vector((-.60, .0, -.80)); down = (down - grip * down.dot(grip)).normalized(); side = grip.cross(down)
        m = Matrix((down, -grip, down.cross(-grip))).transposed().to_4x4(); turn = Matrix.Rotation(-lift * 1.5, 4, side)
        face = Vector((*hit, .245)) + Vector((0, 0, 1)) * kick; mid = face - down * .64 * S_; pivot = mid + grip * 1.7
        h.matrix_world = Matrix.Translation(Vector((lift * 4.2, lift * 3.4, lift * 5.5))) @ Matrix.Translation(pivot) @ turn @ Matrix.Translation(mid - pivot) @ m @ Matrix.Scale(S_, 4)
        h.scale = (S_,) * 3
    return put, ('#d4d6d6', '#17191c')
def curl(x, y, far, R, a, lift):
    """Paper rolled up from its lower right corner. far: how far along the diagonal the roll has come"""
    c, s = math.cos(a), math.sin(a); d = x * c + y * s - far; w = -x * s + y * c; k = np.clip(d / R, 0, None); pi = math.pi
    on = np.where(k < pi, R * np.sin(k), -(d - pi * R)); up = np.where(k < pi, R * (1 - np.cos(k)), 2 * R); on, up = np.where(d > 0, on, d), np.where(d > 0, up, 0)
    return np.stack([(far + on) * c - w * s, (far + on) * s + w * c, lift + up], -1)
def page_turner(dark):
    look(0, 0, 6.2); a, b = (COAL, CREAM) if dark else (CREAM, COAL); X, Y, F = sheet(2.9, 2.15, .09, 260, 200)
    def paper(n, c, back):
        m = mat(n, c, .62); g = node(m, 'ShaderNodeNewGeometry'); x = node(m, 'ShaderNodeMix', data_type='RGBA'); x.inputs[6].default_value, x.inputs[7].default_value = rgba(c), rgba(back); wire(m, g.outputs['Backfacing'], x.inputs[0]); wire(m, x.outputs[2], body(m).inputs['Base Color']); bump(m, noise(m, 130, 4), .10, .004); return m
    def leaf(n, m, lift): return thing(n, np.stack([X, Y, 0 * X + lift], -1), F, m)
    for i in range(3): leaf('pile', paper('p', b, b), .012 + i * .012)
    top = leaf('top', paper('top', a, '#e2622b'), .06); ang = math.radians(-38)
    def put(t):
        for o, late, R, z in ((top, 0, .30, .06),):
            k = ss(0, 1, t / .94) ; far = mix(1.86, -3.6, k); reshape(o, curl(X, Y, far, R, ang, z) + (np.array([-1.2, .95, 1.2]) * ss(.62, 1, k) * 3.4)); o.hide_render = bool(k >= 1)
    return put, ('#d8d2c6', '#1a1815')
def kintsugi(dark):
    for o in bpy.data.objects:
        if o.data == KEY: o.location = (-3.0, 5.4, 14.0); o.rotation_euler = (-Vector(o.location)).to_track_quat('-Z', 'Y').to_euler()
    look(38, 0, 5.2, (0, .0, .52)); rng = np.random.default_rng(5); n, m = 1500, 700
    # the line of half a bowl, outside up and inside down again
    R = 1.30; th = np.linspace(.0, 1, 200); base = [(0, .10), (.40, .10), (.42, .0), (.50, .0), (.53, .09)]; side = [(.53 + (R - .53) * math.sin(k * math.pi / 2) ** .92, .09 + 1.02 * (1 - math.cos(k * math.pi / 2)) ** .86 + .02 * k) for k in np.linspace(.03, 1, 60)]
    lip = [(R + .0, side[-1][1] + .03), (R - .035, side[-1][1] + .055), (R - .075, side[-1][1] + .03)]; inner = [(max(r - .085, 0), z + .05) for r, z in side[::-1]][1:]; L = np.array(base + side + lip + inner + [(.25, .145), (0, .14)])
    q = np.r_[0, np.cumsum(np.hypot(*np.diff(L, axis=0).T))]; s = np.linspace(0, q[-1], m); r, z = np.interp(s, q, L[:, 0]), np.interp(s, q, L[:, 1])
    ker = np.ones(7) / 7; r[4:-4], z[4:-4] = np.convolve(r, ker, 'same')[4:-4], np.convolve(z, ker, 'same')[4:-4]
    a = np.linspace(0, math.tau, n, endpoint=False); P = np.stack([np.outer(r, np.cos(a)), np.outer(r, np.sin(a)), np.repeat(z[:, None], n, 1)], -1).reshape(-1, 3)
    i = np.arange(n * m).reshape(m, n); F = np.stack([i[:-1], np.roll(i[:-1], -1, 1), np.roll(i[1:], -1, 1), i[1:]], -1).reshape(-1, 4)
    # pieces of it, by the nearest of a few places. the seams wander a little
    from scipy.spatial import cKDTree
    wob = np.stack([sum(.11 / k ** 1.05 * np.sin(P @ v * k * 2.6 + o) for k, v, o in zip((1, 2, 3.7, 6.1), rng.normal(size=(4, 3)), rng.random(4) * 7)) for _ in range(3)], -1); u = rng.normal(size=(900, 3)); u[:, 2] = -abs(u[:, 2]); u /= np.linalg.norm(u, axis=1)[:, None]
    blow = np.array([.52, .62, -.58]); blow /= np.linalg.norm(blow); keep = [u[0]]          # it was hit in one place: small pieces there, large ones far from it
    for v in u[1:]:
        if min(np.linalg.norm(v - w) for w in keep) > .20 + .46 * np.linalg.norm(v - blow) ** 1.15: keep.append(v)
    seeds = np.array(keep) * [1.25, 1.25, 1.1] + [0, 0, 1.15]; D, I = cKDTree(seeds).query(P + wob, k=2); gap = (D[:, 1] ** 2 - D[:, 0] ** 2) / (2 * np.linalg.norm(seeds[I[:, 0]] - seeds[I[:, 1]], axis=1))
    # every seam has a width of its own, and it swells and thins along the way
    pair = np.sort(I, 1) @ [1, 97]; own = .55 + .75 * np.modf(np.sin(pair * 12.9898) * 43758.5453)[0].__abs__() ** 1.6; own = own * (1 + .28 * np.sin(P @ [5.1, 3.7, 6.3]) * np.sin(P @ [-2.9, 7.1, 3.3] + 1))
    # and some cracks leave a seam and die out inside a piece
    face = np.where(gap < .006)[0]; ends = []
    for _ in range(300):
        if len(ends) == 9: break
        k = rng.choice(face); p0 = P[k]
        if any(np.linalg.norm(p0 - e[0][0]) < .5 for e in ends): continue
        go = rng.normal(size=3); go /= np.linalg.norm(go); walk = [p0]; long = rng.uniform(.28, .6); q = p0
        for j in range(60):
            go = go + rng.normal(0, .16, 3); go /= np.linalg.norm(go); q = q + go * long / 60; walk.append(q)
        ends.append((np.array(walk), long))
    tree = cKDTree(P)
    for walk, long in ends:          # kept on the skin of the bowl
        walk = P[tree.query(walk)[1]]; walk[1:-1] = (walk[:-2] + walk[1:-1] * 2 + walk[2:]) / 4; fine = np.stack([np.interp(np.linspace(0, 60, 600), range(61), walk[:, j]) for j in range(3)], -1); d, j = cKDTree(fine).query(P, distance_upper_bound=.05); thin = np.maximum(.62 * (1 - np.minimum(j, 599) / 599) ** .7, .02); near = np.where(np.isfinite(d), d, 9) / thin
        own, gap = np.where(near < gap / own, thin, own), np.where(near < gap / own, np.where(np.isfinite(d), d, 9), gap)
    way = (P @ np.array([-.55, .62, .25])); way = (way - way.min()) / (way.max() - way.min()); mine = np.array([way[I[:, 0] == k].mean() if (I[:, 0] == k).any() else 0 for k in range(len(seeds))])
    N = None; m0 = mat('glaze', CREAM, .2, coat=.8, coat_rough=.05); gold = mat('gold', '#f0b24a', .16, 1); bump(gold, noise(gold, 28, 3), .25, .01)
    c = attr(m0, 'night'); x = node(m0, 'ShaderNodeMix', data_type='RGBA'); x.inputs[6].default_value, x.inputs[7].default_value = rgba('#f0e9da'), rgba('#20242d'); wire(m0, c.outputs['Fac'], x.inputs[0]); sp = noise(m0, 55, 2); dots = ramp(m0, sp, (.68, '#ffffff'), (.72, '#b9ab94')); y = node(m0, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); y.inputs[0].default_value = .55; wire(m0, x.outputs[2], y.inputs[6]); wire(m0, dots, y.inputs[7]); wire(m0, y.outputs[2], body(m0).inputs['Base Color'])
    g = attr(m0, 'gold'); out = m0.node_tree.nodes['Material Output']; both = node(m0, 'ShaderNodeMixShader'); shine = node(m0, 'ShaderNodeBsdfPrincipled'); shine.inputs['Base Color'].default_value = rgba('#f2b44c'); shine.inputs['Metallic'].default_value = 1; shine.inputs['Roughness'].default_value = .17
    bm = node(m0, 'ShaderNodeBump', Strength=.3, Distance=.012); wire(m0, noise(m0, 24, 3), bm.inputs['Height']); wire(m0, bm.outputs[0], shine.inputs['Normal']); wire(m0, g.outputs['Fac'], both.inputs[0]); wire(m0, body(m0).outputs[0], both.inputs[1]); wire(m0, shine.outputs[0], both.inputs[2]); wire(m0, both.outputs[0], out.inputs['Surface'])
    # outside the glaze is satin, or it would mirror the wall and look like glass
    outer = np.repeat((np.arange(m) < np.argmax(z) - 4).astype(float), n); oa = attr(m0, 'outer')
    for name, p_, q_ in (('Coat Weight', .8, .0), ('Specular IOR Level', .5, .10), ('Roughness', .2, .5)): mr = node(m0, 'ShaderNodeMapRange'); wire(m0, oa.outputs['Fac'], mr.inputs[0]); mr.inputs[3].default_value = p_; mr.inputs[4].default_value = q_; wire(m0, mr.outputs[0], body(m0).inputs[name])
    o = thing('bowl', P, F, m0, night=0 * gap, gold=0 * gap, outer=outer); o.data.calc_loop_triangles(); N = np.empty(len(P) * 3, np.float32); o.data.vertices.foreach_get('normal', N); N = N.reshape(-1, 3); o.rotation_euler = (0, 0, .5)
    def put(t):
        run = ss(0, .03, (ss(0, .62, t) * 1.15 - way)); gone = ss(.80, 1, t); w = .024 * own * run * (1 - gone); line = np.clip((w - gap) / .007, 0, 1) * (w > .001); rise = np.sqrt(np.clip(1 - (gap / np.maximum(w, 1e-4)) ** 2, 0, 1)) * .017 * run * (1 - gone)
        on = ss(0, .16, ss(.16, .86, t) * 1.2 - mine[I[:, 0]] - .02); reshape(o, P + N * rise[:, None], night=1 - on if dark else on, gold=line)
    return put, ('#b9c4bd', '#151917')
def tide(dark):
    look(24, 0, 5.6, (0, 0, .12)); w, h, r = 2.5, 2.5, 1.249; nx, ny = 820, 760; X, Y, F = sheet(w, h, r, nx, ny)
    # a shallow dish of glazed clay round it
    pr = np.array([(0, .0), (1.05, .0), (1.20, .03), (1.34, .16), (1.415, .33), (1.405, .375), (1.365, .38), (1.335, .34), (1.285, .20), (1.24, .12), (0, .10)]); q = np.r_[0, np.cumsum(np.hypot(*np.diff(pr, axis=0).T))]; u = np.linspace(0, q[-1], 240); pr = np.stack([np.convolve(np.pad(np.interp(u, q, pr[:, j]), 6, 'edge'), np.ones(13) / 13, 'valid') for j in (0, 1)], -1); pr[[0, -1], 0] = 0
    an = np.linspace(0, math.tau, 300, endpoint=False); ii = np.arange(240 * 300).reshape(240, 300); pot = mat('pot', CREAM, .3, coat=.6, coat_rough=.1); GLIDE.append((pot, CREAM, COAL)); bump(pot, noise(pot, 9, 3), .12, .02)
    thing('dish', np.stack([np.outer(pr[:, 0], np.cos(an)), np.outer(pr[:, 0], np.sin(an)), np.repeat(pr[:, 1:], 300, 1)], -1).reshape(-1, 3), np.stack([ii[:-1], np.roll(ii[:-1], -1, 1), np.roll(ii[1:], -1, 1), ii[1:]], -1).reshape(-1, 4), pot); rng = np.random.default_rng(3); rim = lambda e: np.sqrt(np.clip(1 - (1 - np.clip(e, 0, 1)) ** 2, 0, 1))
    qx, qy = np.abs(X) - w / 2 + r, np.abs(Y) - h / 2 + r; inside = -(np.minimum(np.maximum(qx, qy), 0) + np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) - r)
    lines = np.sin((Y * 1.0 + .10 * np.sin(X * 1.7 + .6) + .05 * np.sin(X * 3.9 + Y * 2)) * 46) * .5 + .5; ground = .20 - .07 * ss(.25, 0, inside) + .014 * lines ** 1.6 * ss(.05, .16, inside)
    m0 = mat('sand', CREAM, .95); c = attr(m0, 'night'); gr = noise(m0, 260, 2); x = node(m0, 'ShaderNodeMix', data_type='RGBA'); day = ramp(m0, gr, (.3, '#cdb48c'), (.5, '#ecd9b6'), (.72, '#fff3da')); nig = ramp(m0, gr, (.3, '#1b1f27'), (.55, '#2c323c'), (.75, '#626a76'))
    pale = node(m0, 'ShaderNodeMix', data_type='RGBA'); wire(m0, attr(m0, 'pale').outputs['Fac'], pale.inputs[0]); wire(m0, day, pale.inputs[6]); wire(m0, ramp(m0, gr, (.3, '#a9aba3'), (.5, '#c6c7be'), (.72, '#dcdcd2')), pale.inputs[7]); day = pale.outputs[2]          # by night it is paler, but only under water
    wire(m0, c.outputs['Fac'], x.inputs[0]); wire(m0, day, x.inputs[6]); wire(m0, nig, x.inputs[7]); bump(m0, gr, .55, .012); wet = attr(m0, 'wet'); soaked = node(m0, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); wire(m0, wet.outputs['Fac'], soaked.inputs[0]); wire(m0, x.outputs[2], soaked.inputs[6]); soaked.inputs[7].default_value = rgba('#d8cdbd'); wire(m0, soaked.outputs[2], body(m0).inputs['Base Color']); rr = node(m0, 'ShaderNodeMapRange'); wire(m0, wet.outputs['Fac'], rr.inputs[0]); rr.inputs[3].default_value = .95; rr.inputs[4].default_value = .32; wire(m0, rr.outputs[0], body(m0).inputs['Roughness'])
    sand = thing('sand', np.stack([X, Y, ground], -1), F, m0, night=0 * X, wet=0 * X, pale=0 * X)
    # clear water. light goes through it, tinted, or it would stand in a black shadow
    sea = mat('sea', '#ffffff', .15, **{'Transmission Weight': 1., 'IOR': 1.33}); out = sea.node_tree.nodes['Material Output']; path = node(sea, 'ShaderNodeLightPath'); clear = node(sea, 'ShaderNodeBsdfTransparent', Color=rgba('#b4e8ec')); both = node(sea, 'ShaderNodeMixShader'); wire(sea, path.outputs['Is Shadow Ray'], both.inputs[0]); wire(sea, body(sea).outputs[0], both.inputs[1]); wire(sea, clear.outputs[0], both.inputs[2])
    fo = attr(sea, 'foam'); white = node(sea, 'ShaderNodeBsdfPrincipled'); white.inputs['Base Color'].default_value = rgba('#ffffff'); white.inputs['Roughness'].default_value = .7; white.inputs['Subsurface Weight'].default_value = .3; white.inputs['Subsurface Radius'].default_value = (.05, .06, .06); last = node(sea, 'ShaderNodeMixShader'); wire(sea, fo.outputs['Fac'], last.inputs[0]); wire(sea, both.outputs[0], last.inputs[1]); wire(sea, white.outputs[0], last.inputs[2]); wire(sea, last.outputs[0], out.inputs['Surface'])
    soak = node(sea, 'ShaderNodeVolumeAbsorption', Color=rgba('#2a9fb4' if dark else '#22b6d0'), Density=4.2 if dark else 3.2); wire(sea, soak.outputs[0], out.inputs['Volume'])
    k = len(X); flip = F[:, ::-1] + k; i = np.arange(k).reshape(ny, nx); edge = np.r_[i[0], i[1:, -1], i[-1, -2::-1], i[-2:0, 0]]; nxt = np.roll(edge, -1); skirt = np.stack([edge + k, nxt + k, nxt, edge], -1)
    water = thing('water', np.zeros((2 * k, 3)), np.vstack([F, flip, skirt]), sea, foam=np.zeros(2 * k))
    wave = lambda x, s: .11 * np.sin(x * 1.9 + s) + .05 * np.sin(x * 4.3 - s * 1.7) + .022 * np.sin(x * 9.1 + s * 2.3)
    from scipy.spatial import cKDTree
    from scipy.ndimage import map_coordinates
    # clouds of chance, as large and as small as you like, that repeat every 8
    f = np.hypot(*np.meshgrid(np.fft.fftfreq(1024, 1 / 1024), np.fft.fftfreq(1024, 1 / 1024))); cloud = np.fft.ifft2(np.fft.fft2(rng.normal(size=(1024, 1024))) * np.where(f < 6, 0, np.maximum(f, 1) ** -1.75)).real; cloud /= cloud.std(); cloud = np.pad(cloud, ((0, 2), (0, 2)), 'wrap')
    from scipy.ndimage import gaussian_filter
    calm = gaussian_filter(cloud[:1024, :1024], 7, mode='wrap'); calm /= calm.std()
    chance = lambda x, y, k=1., of=cloud, soft=False: map_coordinates(of[:1024, :1024], np.mod(np.array(np.broadcast_arrays(y, x)) * k * 128., 1024), order=3 if soft or of is calm else 1, mode='grid-wrap')
    # bubbles lie in nets, fine in one place and coarse in another
    pts = rng.uniform((-2.4, -.3), (2.4, 3.2), (26000, 2)); size = .050 + .030 * np.clip(chance(pts[:, 0], pts[:, 1], .5), -1, 1.6) + .035 * ss(.3, 1.4, pts[:, 1]); keep, grid = [], {}
    for p, s_ in zip(pts, size):
        g = (int(p[0] // .12), int(p[1] // .12))
        if all((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 > s_ * s_ for a in (-1, 0, 1) for b in (-1, 0, 1) for q in grid.get((g[0] + a, g[1] + b), ())): keep.append(p); grid.setdefault(g, []).append(p)
    nets = cKDTree(np.array(keep))
    def put(t):
        reach = -1.5 + 3.05 * abs(t * 2 - 1) ** 1.35; s = t * 2.45          # it turns round without standing still
        edge_ = wave(X, s) + .050 * chance(X + 3, .3 * s + 1, .8, soft=True) + .007 * chance(X + 1, .5 * s, 2.6, soft=True); d = -Y - reach - edge_            # how far behind the front. it runs out in lobes
        far = d + (edge_ - wave(X, s)) * ss(.04, .35, d)          # the torn front does not carry on into the calm water
        deep = ss(0, .75, far) * .085 + rim(d / .05) * .016; swell = .008 * np.sin(far * 13 - s * 6 + 1.6 * chance(X, Y * .4, .5, calm)) * ss(.15, .7, d) + .0016 * chance(X + s * .2, Y - s * .5, 1.5, calm) * ss(.05, .4, d)
        high = np.where(d > 0, deep + swell, 0) * ss(0, .04, inside); top = ground + high + (.214 - .05 * ss(.11, 0, inside) - ground) * ss(.02, .45, far)          # thin water follows the sand, deep water lies flat
        bx, by = X + .030 * chance(X, d, 1.3), d * (1.25 - .2 * ss(0, .8, d)) + .030 * chance(X + 4, d + 2, 1.3); near, _ = nets.query(np.stack([bx, by], -1), k=4); wall = -np.log(np.exp(-near[:, 1:] / .010).sum(1)) * .010 - near[:, 0]
        # much of it at the front, then torn into patches and streaks with clear water between
        torn = chance(X * 1.15 + 2, d * .7 + 5, .62); much = np.clip(1.15 * np.exp(-np.maximum(d, 0) / .10) + .80 * np.exp(-np.maximum(d, 0) / .62) * ss(-.7, 1.0, torn) * 1.25 - .14 * ss(.5, 1, d), 0, 1)
        thick = .0015 + .034 * much ** 1.5; net = ss(thick + .004, thick * .45, wall) * ss(.10, .30, much) * (.35 + .65 * much)
        lace = ss(.042 + .018 * np.clip(chance(X, 9, 1.2), -1, 2), .012, d + .004 * chance(X, d, 4)) * (.72 + .28 * ss(-.6, .4, chance(X, d, 6)))
        foam = np.clip(np.maximum(net, lace), 0, 1) * ss(0, .006, d) * ss(.0, .05, inside) * (1 - ss(.9, 1, abs(t * 2 - 1))); top = np.where(d > 0, top, ground - .03)
        co = np.vstack([np.stack([X, Y, top + foam * .006], -1), np.stack([X, Y, ground - .05], -1)]); reshape(water, co, foam=np.r_[foam, foam]); water.hide_render = bool(high.max() < .004)
        was = ss(.02, .30, d) if t < .5 else np.ones_like(X); damp = ss(-.14 - .05 * np.clip(chance(X, 3, .9), -1, 2), -.05, d) if t < .5 else ss(-.95, -.05, d); wet = np.maximum(was if t < .5 else 0, damp) * (1 - ss(.85, 1, t)); reshape(sand, np.stack([X, Y, ground], -1), night=1 - was if dark else was, wet=wet, pale=ss(.0, .22, d) * bool(dark))          # it dries behind the water
    return put, ('#c3d8d8', '#0f1417')

def part(name, poly, z0, z1, m, edge=.0, at=(0, 0), seg=4): return plate(name, poly + np.array(at), z0, z1, m, edge, at, seg)
def origami(dark):
    # one page with creases that cross, as the effect folds it. it draws together, the other theme goes over it face by face, and it lies down flat again
    look(25, 17, 5.5, (.0, .0, .16)); w, h = 3.72, 2.64; one, two = (COAL, CREAM) if dark else (CREAM, COAL); a, b, g_ = .66, .62, math.radians(61); cx, cy, sx = b * math.sin(g_), b * math.cos(g_), a
    ni, nj = int(w / cx / 2) + 2, int(h / sx / 2) + 2; V, F, at, uv = [], [], [], []
    for i in range(-ni, ni):
        for j in range(-nj, nj):
            # a face is a leaning four-sided piece: over by one column, up or down by a slope
            s = cy if i % 2 == 0 else -cy; o0 = 0 if i % 2 == 0 else cy; p = np.array([(0, 0), (1, 0), (1, 1), (0, 1)], float); q = np.stack([(i + p[:, 0]) * cx, j * sx + o0 + p[:, 0] * s + p[:, 1] * sx], -1); poly = np.hstack([q, p])
            for ax, lim, sg in ((0, w / 2, 1), (0, -w / 2, -1), (1, h / 2, 1), (1, -h / 2, -1)):
                new = []
                for m_ in range(len(poly)):
                    u, v = poly[m_ - 1], poly[m_]; du, dv = (lim - u[ax]) * sg, (lim - v[ax]) * sg
                    if (du >= 0) != (dv >= 0): new.append(u + (v - u) * du / (du - dv))
                    if dv >= 0: new.append(v)
                poly = np.array(new)
                if len(poly) < 3: break
            if len(poly) < 3: continue
            F.append(list(range(len(V), len(V) + len(poly)))); V += poly[:, :2].tolist(); uv += poly[:, 2:].tolist(); at += [(i, j)] * len(poly)
    V, uv, at = np.array(V), np.array(uv), np.array(at); m = mat('paper', one, .68); c, along = attr(m, 'night'), attr(m, 'along'); x = node(m, 'ShaderNodeMix', data_type='RGBA'); x.inputs[6].default_value, x.inputs[7].default_value = rgba(one), rgba(two)
    k_ = node(m, 'ShaderNodeMath', operation='SUBTRACT'); wire(m, c.outputs['Fac'], k_.inputs[0]); wire(m, along.outputs['Fac'], k_.inputs[1]); st_ = node(m, 'ShaderNodeMapRange'); st_.inputs[1].default_value = 0; st_.inputs[2].default_value = .012; wire(m, k_.outputs[0], st_.inputs[0]); wire(m, st_.outputs[0], x.inputs[0]); wire(m, x.outputs[2], body(m).inputs['Base Color']); bump(m, noise(m, 90, 6), .22, .006)
    o = thing('page', np.zeros((len(V), 3)), F, m, smooth=False, night=np.zeros(len(V)), along=1 - uv[:, 0]); s_ = o.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .012; s_.offset = 0; s_.use_even_offset = False
    up = at[:, 1] % 2 == 0; order = (at[:, 0] + ni) / (2 * ni); key = (1 - order) - .07 * at[:, 1] + .05 * np.sin(at[:, 0] * 2.1 + at[:, 1] * 3.7); tell = np.unique(np.round(key, 5)); late = np.searchsorted(tell, np.round(key, 5)) / (len(tell) - 1); late = np.where(late < .5, late * .84, 1 - (1 - late) * .84)          # one face after another, and a breath halfway
    def put(t):
        th = math.radians(43) * float(ss(.0, .40, t) * (1 - ss(.56, 1, t))); tg = math.tan(g_); q = math.sqrt(1 + (math.cos(th) * tg) ** 2); H = a * math.sin(th) * math.sin(g_); S_ = b * math.cos(th) * tg / q; L = a * math.sqrt(1 - (math.sin(th) * math.sin(g_)) ** 2); V_ = b / q
        i, j = at[:, 0], at[:, 1]; even = i % 2 == 0; x_ = (i + uv[:, 0]) * S_; y_ = (j + uv[:, 1]) * L + np.where(even, uv[:, 0], 1 - uv[:, 0]) * V_ - .0; z_ = np.where(up, uv[:, 1], 1 - uv[:, 1]) * H
        mid = np.array([0, V_ / 2 - cy / 2, 0]); new = .5 * ss(.16, .43, t) + .5 * ss(.49, .78, t); night = np.clip((new * 1.10 - late) / .10, 0, 1); reshape(o, np.stack([x_, y_, z_ + .02], -1) - mid, night=night * 1.05 - .02)
    return put, ('#dcc4b8', '#1b1716')
def soft_box(w, h, d, r, m, name='box', k=.5):
    o = plate(name, outline(w, h, r, 20), 0, d, m, min(d, r) * k, seg=8); return o
def power_cycle(dark):
    look(8, -13, 5.4, (0, -.03, .5)); shell = mat('shell', '#efe8da', .32, coat=.5, coat_rough=.15); black = mat('black', '#0f1012', .28, coat=.6); hot = mat('hot', '#e2622b', .35, coat=.6); steel = mat('steel', '#c9ccd1', .2, 1); GLIDE.append((shell, '#efe8da', '#3a3d44'))
    box_ = soft_box(2.75, 2.15, 1.0, .42, shell, 'set', .45); face = part('bezel', outline(1.98, 1.62, .34, 20), .96, 1.035, black, .03, (-.24, 0))
    # the glass bulges. what it shows is light of its own
    w, h = 1.76, 1.40; X, Y, F = sheet(w, h, .28, 220, 180); bulge = 1.03 + .13 * (1 - (X / w * 2) ** 2 * .55 - (Y / h * 2) ** 2 * .45); tube = mat('tube', '#08090b', .12, coat=1, coat_rough=.02); e = attr(tube, 'e'); wire(tube, ramp(tube, e.outputs['Fac'], (0, '#000000'), (.16, '#a33a10'), (.42, '#ff9a4a'), (.8, '#fff1dc')), body(tube).inputs['Emission Color']); p = node(tube, 'ShaderNodeMath', operation='MULTIPLY'); p.inputs[1].default_value = 3.2; wire(tube, e.outputs['Fac'], p.inputs[0]); wire(tube, p.outputs[0], body(tube).inputs['Emission Strength'])
    glass = thing('glass', np.stack([X - .24, Y, bulge], -1), F, tube, e=0 * X)
    def turned(x, y, r, d, m): o = part('knob', outline(r * 2, r * 2, r * .999, 24), .98, 1.0 + d, m, r * .12, (x, y)); return o
    turned(1.05, .55, .165, .16, hot); turned(1.05, .12, .125, .13, steel); mark = part('mark', outline(.025, .10, .012), 1.16, 1.168, mat('w', '#fff6ea', .5), 0, (1.05, .63)); 
    for i in range(6): part('slot', outline(.32, .030, .0149), .992, 1.004, black, 0, (1.05, -.28 - i * .085))
    def put(t):
        # off: height first, width just behind, and brighter as it gets smaller. from the dark it is switched on: a spot, a line, the whole picture
        back = float(ss(.52, .78, t)); soft = mix(.55, .03, float(ss(.66, .90, t))); roll = mix(-1.5, 1.5, float(np.clip((t - .64) / .20, 0, 1))); q = float(np.interp(t, (0, .04, .24, .36, .42, 1), (0, .10, .30, .46, .58, .58))) if t < .5 else 0.; now, t = t, q
        hh = mix(1.0, .010, ss(.10, .30, t)); ww = mix(1.0, .0, ss(.30, .46, t) ** 1.5); on = 1 - ss(.44, .56, t); u, v = np.abs(X / w * 2), np.abs(Y / h * 2)
        core = ss(hh + .03, hh, v) * ss(ww + .02, ww - .02, u) if ww > 0 else 0 * X; lit = mix(.80, 1.5, ss(.1, .3, t)); near = np.hypot(X / .44, Y / max(hh, .02) / .44); sharp = soft if now > .5 else .03; scene = mix(.40 + .82 * ss(1 + sharp, 1 - sharp, near), 1., ss(.16, .30, t)); scene = scene if now < .5 else scene * back * (1 - .8 * np.exp(-((Y / h * 2 - roll) / .22) ** 2)); flat = core * scene * lit * (1 - .25 * (u ** 2 + v ** 2) * (hh > .5)); halo = np.exp(-np.maximum(v - hh, 0) / mix(.02, .13, ss(.1, .3, t))) * np.exp(-np.maximum(u - ww, 0) / .12) * .42 * ss(.02, .2, t)
        pinch = ss(.16, .30, t); mid = np.exp(-(u / .30) ** 2); show = np.maximum(flat * (1 - .38 * pinch + .95 * pinch * mid), np.exp(-np.maximum(v - hh, 0) / (.02 + .11 * pinch * (.45 + 1.1 * mid))) * np.exp(-np.maximum(u - ww, 0) / .12) * (.30 + .42 * mid) * ss(.02, .2, t)) * on; warm = ss(.60, .95, t) * .028
        reshape(glass, np.stack([X - .24, Y, bulge], -1), e=np.maximum(show, warm))
    return put, ('#d3d8cd', '#161815')
def aperture(dark):
    look(16, 12, 5.0, (0, 0, .25)); n = 9; alloy = mat('alloy', '#c4c7cc', .24, 1); black = mat('anodised', '#1b1c1f', .38, .6, coat=.25); blade = mat('blade', '#5d626b', .30, 1); cut_ = attr(blade, 'cut'); cx = node(blade, 'ShaderNodeMix', data_type='RGBA'); cx.inputs[6].default_value, cx.inputs[7].default_value = rgba('#5d626b'), rgba('#d3d8e0'); wire(blade, cut_.outputs['Fac'], cx.inputs[0]); wire(blade, cx.outputs[2], body(blade).inputs['Base Color']); wire(blade, ramp(blade, cut_.outputs['Fac'], (0, '#000000'), (1, '#8f98a8')), body(blade).inputs['Emission Color']); body(blade).inputs['Emission Strength'].default_value = .28; bump(blade, noise(blade, 40, 2), .03); ink = mat('ink', '#f3ede0', .6); hot = mat('hot', '#e2622b', .5)
    def lathe(name, pr, m, teeth=0, deep=0., lo=0, hi=0):
        pr = np.array(pr); k = len(pr); an = np.linspace(0, math.tau, 720, endpoint=False); rr = np.repeat(pr[:, :1], 720, 1)
        if teeth: rr[lo:hi] -= deep * (np.cos(an * teeth) > .0)
        ii = np.arange(k * 720).reshape(k, 720); o = thing(name, np.stack([rr * np.cos(an), rr * np.sin(an), np.repeat(pr[:, 1:], 720, 1)], -1).reshape(-1, 3), np.stack([ii[:-1], np.roll(ii[:-1], -1, 1), np.roll(ii[1:], -1, 1), ii[1:]], -1).reshape(-1, 4), m); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(32); return o
    lathe('barrel', [(1.40, 0), (1.40, .10), (1.38, .12), (1.38, .14), (1.40, .16), (1.40, .40), (1.37, .43)], black, 90, .022, 3, 6)
    lathe('front', [(1.37, .43), (1.34, .46), (1.14, .46), (1.12, .44), (1.09, .40), (.97, .30), (.95, .27)], black); lathe('lip', [(1.155, .461), (1.15, .472), (1.13, .472), (1.118, .455)], alloy); lathe('band', [(1.385, .405), (1.392, .412), (1.392, .428), (1.37, .436)], alloy)
    lathe('well', [(.95, .27), (1.05, .24), (1.05, .10), (1.0, .03)], black)
    for i in range(24):
        a = i / 24 * math.tau + .1; big = i % 3 == 0; o = part('tick', outline(.012 if big else .007, .07 if big else .04, .003), .4605, .4625, hot if i == 6 else ink, 0, (math.cos(a) * 1.245, math.sin(a) * 1.245)); o.rotation_euler = (0, 0, a + math.pi / 2)
    0 and part('dot', outline(.05, .05, .0249), .4605, .466, hot, 0, (1.245 * math.cos(1.45), 1.245 * math.sin(1.45)))
    # what it looks out on: a bowed front glass
    rr = np.linspace(0, 1, 60); an = np.linspace(0, math.tau, 180, endpoint=False); ii = np.arange(60 * 180).reshape(60, 180); eye = mat('eye', CREAM, .25, coat=1, coat_rough=.02, **{'Emission Color': rgba('#ffd9a0')}); eyelight = body(eye).inputs['Emission Strength']; c = attr(eye, 'night'); x = node(eye, 'ShaderNodeMix', data_type='RGBA'); x.inputs[6].default_value, x.inputs[7].default_value = rgba('#ffe9c4'), rgba('#12141c'); wire(eye, c.outputs['Fac'], x.inputs[0]); wire(eye, x.outputs[2], body(eye).inputs['Base Color'])
    gx, gy = np.outer(rr, np.cos(an)).ravel() * .74, np.outer(rr, np.sin(an)).ravel() * .74; lathe('floor', [(1.05, .05), (.73, .05)], black); eyeball = thing('eye', np.stack([gx, gy, .02 + .09 * (1 - gx ** 2 - gy ** 2)], -1), np.stack([ii[:-1], np.roll(ii[:-1], -1, 1), np.roll(ii[1:], -1, 1), ii[1:]], -1).reshape(-1, 4), eye, night=0 * gx)
    # the leaves climb round the hole like a stair, so each lies over the next and under the last all the way round
    r0, wd, piv, K, M = .78, .56, .96, 70, 7; span = np.linspace(0, math.radians(165), K); across = np.r_[0, .022, .03, np.linspace(.16, 1, M - 3)]; wide = wd * np.clip(np.sin(np.linspace(.02, .98, K) * math.pi), 0, 1) ** .5; R_ = r0 + across[:, None] * wide[None]; flat = np.stack([R_ * np.cos(span) - piv, R_ * np.sin(span)], -1).reshape(-1, 2)
    i = np.arange(K * M).reshape(M, K); q = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4); leaves = []
    for j in range(n): o = thing('blade', np.zeros((K * M, 3)), q, blade, cut=np.repeat((across < .025).astype(float), K)); k = o.modifiers.new('s', 'SOLIDIFY'); k.thickness = .005; k.offset = 0; v = o.modifiers.new('e', 'EDGE_SPLIT'); v.split_angle = math.radians(40); leaves.append(o)
    def put(t):
        shut = ss(0, .24, t) * (1 - ss(.34, 1, t)); ph = shut ** .8; ph = ph if ph < .5 else .5 + .40 * math.tanh((ph - .5) / .40); c, d = math.cos(ph), math.sin(ph); fx, fy = flat[:, 0] * c - flat[:, 1] * d + piv, flat[:, 0] * d + flat[:, 1] * c; way = np.mod(np.arctan2(fy, fx) + .7, math.tau); far = np.minimum(1, 1.03 / np.maximum(np.hypot(fx, fy), .01)); fx, fy = fx * far, fy * far
        for j, o in enumerate(leaves):
            a = j / n * math.tau + shut * .5; ca, sa = math.cos(a), math.sin(a); reshape(o, np.stack([fx * ca - fy * sa, fx * sa + fy * ca, .235 - .040 * way], -1))
        dusk = float(ss(.80, 1, t)); cx.inputs[6].default_value = rgba(mix(lin('#9fa6b0'), lin('#5d626b'), 1 - dusk if dark else dusk)); night = float(t > .29); eyelight.default_value = np.float64(.30) * (night if dark else 1 - night); reshape(eyeball, np.stack([gx, gy, .02 + .09 * (1 - gx ** 2 - gy ** 2)], -1), night=0 * gx + (1 - night if dark else night))
    return put, ('#d9d4cb', '#171615')
def zipper(dark):
    look(14, 0, 5.4, (0, 0, .1)); top, under = (COAL, CREAM) if dark else (CREAM, COAL); w, h, r, nx, ny = 2.5, 2.7, .62, 150, 260; X, Y, F = sheet(w, h, r, nx, ny); rim = lambda e: np.sqrt(np.clip(1 - (1 - np.clip(e, 0, 1)) ** 2, 0, 1))
    def cloth(n, c, sc): m = mat(n, c, .85, **{'Sheen Weight': .35, 'Sheen Roughness': .4}); z = noise(m, sc, 5); bump(m, z, .9, .014); return m
    lin_ = cloth('lining', under, 90); felt = cloth('felt', top, 130); brass = mat('brass', '#d0a45c', .2, 1); hot = mat('pull', '#e2622b', .45, coat=.3); tape = cloth('tape', '#3a3c42' if dark else '#d9cfbb', 200)
    def edge(x, y): qx, qy = np.abs(x) - w / 2 + r, np.abs(y) - h / 2 + r; return -(np.minimum(np.maximum(qx, qy), 0) + np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) - r)
    low = thing('lining', np.stack([X, Y, .17 * rim(edge(X, Y) / .30)], -1), F, lin_)
    halves = []; u = np.linspace(0, 1, 110)
    for s_ in (-1, 1):
        v = np.linspace(-1, 1, ny); y = v * h / 2; over = np.maximum(np.abs(y) - (h / 2 - r), 0); half = w / 2 - r + np.sqrt(np.maximum(r * r - over * over, 0)); i = np.arange(110 * ny).reshape(ny, 110); q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
        o = thing('side', np.zeros((110 * ny, 3)), q if s_ > 0 else q[:, ::-1], felt); k = o.modifiers.new('s', 'SOLIDIFY'); k.thickness = .035; k.offset = -1; halves.append((s_, o, y, half))
    tapes = [(s_, thing('tape', np.zeros((ny * 4, 3)), np.stack([np.arange(ny * 4).reshape(ny, 4)[:-1, :-1], np.arange(ny * 4).reshape(ny, 4)[:-1, 1:], np.arange(ny * 4).reshape(ny, 4)[1:, 1:], np.arange(ny * 4).reshape(ny, 4)[1:, :-1]], -1).reshape(-1, 4)[:, ::s_], tape)) for s_ in (-1, 1)]
    pitch = .062; N = int((h - .30) / pitch); teeth = []
    for j in range(N):
        for s_ in (-1, 1): o = part('tooth', outline(.085, .036, .012), 0, .055, brass, .010, seg=2); teeth.append((j, s_, o))
    stop = part('stop', outline(.15, .05, .015), .22, .30, brass, .012, (0, -h / 2 + .15))
    pull = bpy.data.objects.new('pull', None); bpy.context.collection.objects.link(pull)
    for o in (part('body', np.array([(-.13, .15), (-.085, -.15), (.085, -.15), (.13, .15), (.05, .17), (-.05, .17)])[::-1], .03, .12, brass, .025), part('bridge', outline(.06, .20, .029), .12, .165, brass, .02), part('tab', outline(.13, .46, .06), .145, .175, hot, .012, (0, -.30))): o.parent = pull
    # the new zip, which the same slider leaves behind it on its way back up
    tape2 = cloth('tape2', '#d9cfbb' if dark else '#3a3c42', 200); low_y, new = -h / 2 + .16, []
    strip = lambda s_, top_: [(s_ * x, y, .232 + z) for y in np.linspace(low_y, max(top_, low_y + .001), 24) for x, z in ((0, 0), (.035, .004), (.075, .002), (.10, -.02))]
    fresh = [(s_, thing('tape', strip(s_, h / 2 - .045), np.array([(4 * k + i, 4 * k + i + 1, 4 * k + i + 5, 4 * k + i + 4) for k in range(23) for i in range(3)])[:, ::s_], tape2)) for s_ in (-1, 1)]
    for j in range(N):
        for s_ in (-1, 1): o = part('tooth', outline(.085, .036, .012), 0, .055, brass, .010, seg=2); y = h / 2 - .15 - (j + (.5 if s_ > 0 else 0)) * pitch; o.location = (s_ * .012, y, .235); new.append((y, o))
    def put(t):
        up = float(ss(.57, .73, t)); low.scale = (mix(.985, 1, up),) * 2 + (1,); low.location.z = .06 * up; home = mix(-h / 2 + .10, h / 2 - .12, float(ss(.68, .985, t)))
        for s_, o in fresh: reshape(o, np.array(strip(s_, min(home + .10, h / 2 - .045)))); o.hide_render = t < .68
        for y, o in new: o.hide_render = bool(t < .68 or y > home + .06)
        sy = mix(h / 2 - .12, -h / 2 + .10, ss(.0, .62, t)); off = ss(.58, .92, t); hop = .24 * float(ss(0, .22, off))
        gap = lambda y: np.where(y > sy, .58 * np.maximum(y - sy, 0) ** 1.22 / (1.0) ** 1.22 * .62, 0) + off * 2.9
        lift = lambda y, x: .0
        for s_, o, y, half in halves:
            g_ = gap(y)[:, None]; full = half[:, None]; flat = u[None] * full; x = g_ + flat * (1 - .0) ; shove = off * 2.9; g0 = g_ - shove; x = shove + g0 + u[None] * np.maximum(full - g0 * (1 - .10 * u[None]), .004); yy = np.repeat(y[:, None], 110, 1); e0 = edge(u[None] * full, yy); z = .20 + .17 * rim(e0 / .30) - .17 * 0 + .30 * np.minimum(g_, .8) * np.exp(-((u[None] * full) / .22) ** 2) - .025 * np.exp(-((u[None] * full) / .05) ** 2) - .17
            reshape(o, np.stack([s_ * x, yy, z + .03 + hop], -1).reshape(-1, 3)); o.hide_render = bool(off > .97)
        fits = y[gap(y) - off * 2.9 < halves[0][3] - .10]; high_ = min(float(fits.max()) if len(fits) else -h / 2, h / 2 - .10)
        for s_, o in tapes:
            yt = np.clip(y, -h / 2 + .16, high_); g_ = gap(yt)[:, None]; reshape(o, np.stack([s_ * (g_ + np.array([.0, .035, .075, .10])[None]), np.repeat(yt[:, None], 4, 1), .232 + hop + .30 * np.minimum(g_, .8) + np.array([0, .004, .002, -.02])[None] - .0 * g_], -1).reshape(-1, 3)); o.hide_render = bool(off > .97)
        for j, s_, o in teeth:
            y = h / 2 - .15 - (j + (.5 if s_ > 0 else 0)) * pitch; g_ = float(gap(np.array(y))); dy = 1e-2; an = math.atan2(float(gap(np.array(y + dy))) - g_, dy); o.location = (s_ * (g_ + (.012 if g_ == 0 else .0)), y, .235 + hop + .30 * min(g_, .8)); o.rotation_euler = (0, s_ * min(g_, .6) * .8, -s_ * an); o.hide_render = bool(off > .97 or y > high_ - .02)
        pull.location = (0, sy if t < .65 else home, .215)
    return put, ('#c9cfda', '#15171b')
def develop(path):
    """From what the lamp gave to what is seen: whites roll off softly, darks stay open, and a breath of grain keeps the wall from banding"""
    im = bpy.data.images.load(path); im.colorspace_settings.name = 'Non-Color'; a = np.empty(W * H * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im)
    a = a.reshape(H, W, 4)[::-1, :, :3] * 4; top = a.max(-1, keepdims=True); knee = .74; soft = np.where(top > knee, knee + (1 - knee) * (1 - np.exp(-(top - knee) / (1 - knee))), top); a = a * soft / np.maximum(top, 1e-6); a = mix(a, soft, np.clip(1 - 1 / (.16 * np.maximum(top - knee, 0) + 1), 0, 1))
    g = a.mean(-1, keepdims=True); a = np.maximum(g + (a - g) * 1.10, 0)
    a = np.where(a < .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-9) ** (1 / 2.4) - .055); a += np.random.default_rng(1).normal(0, .0035, (H, W, 1))
    import PIL.Image; PIL.Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(path)
cards = {'hammerfall': hammerfall, 'page-turner': page_turner, 'kintsugi': kintsugi, 'tide': tide}
def poster(dark):
    # a letter of old wooden type. thick wet ink comes out from under it and runs, until it has gone over the whole wall
    from PIL import Image, ImageDraw, ImageFont
    from scipy.ndimage import distance_transform_edt as far, gaussian_filter, map_coordinates
    look(21, -13, 5.6, (.02, -.20, .1)); walls = ('#d9ccab', '#1b1917'); two = walls[0] if dark else walls[1]; w, h, tall = 7.4, 5.4, 2.15; nx, ny = 1184, 864; k = nx / w; here = (0, .24)
    cu = bpy.data.curves.new('sort', 'FONT'); cu.font = bpy.data.fonts.load(os.environ['LETTER']); cu.body = '&'; cu.size = 1; cu.extrude = .5; cu.bevel_depth = .011; cu.bevel_resolution = 4; cu.resolution_u = 24; cu.offset = -.011; tmp = bpy.data.objects.new('sort', cu); bpy.context.collection.objects.link(tmp); bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(tmp); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); lo, hi = co.min(0), co.max(0); s = tall / (hi[1] - lo[1]); mid = (lo + hi) / 2
    co[:, :2] = (co[:, :2] - mid[:2]) * s + here; top = co[:, 2] > 0; co[:, 2] = np.where(top, .44 + (co[:, 2] - hi[2]) * s, 0); me.vertices.foreach_set('co', co.ravel()); me.update()
    wood = mat('wood', '#b98a5a', .46, coat=.22, coat_rough=.3); c_ = node(wood, 'ShaderNodeTexCoord'); mp = node(wood, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.5, 11, 1.4); mp.inputs['Rotation'].default_value = (0, 0, .06); wire(wood, c_.outputs['Object'], mp.inputs[0]); g1 = node(wood, 'ShaderNodeTexNoise', Scale=2.2, Detail=8., Roughness=.62, Distortion=.5); wire(wood, mp.outputs[0], g1.inputs['Vector'])
    wire(wood, ramp(wood, g1.outputs[0], (.28, '#8d5d35'), (.47, '#b98553'), (.60, '#cfa06b'), (.78, '#dcb583')), body(wood).inputs['Base Color']); bump(wood, g1.outputs[0], .22, .012); me.materials.clear(); me.materials.append(wood); me.shade_smooth(); sort = bpy.data.objects.new('sort', me); bpy.context.collection.objects.link(sort); v = sort.modifiers.new('e', 'EDGE_SPLIT'); v.split_angle = math.radians(38)
    # where the letter stands, and how far everything is from it
    im = Image.new('L', (nx, ny)); f = ImageFont.truetype(os.environ['LETTER'], 1000); b = f.getbbox('&'); one = Image.new('L', (b[2] - b[0], b[3] - b[1])); ImageDraw.Draw(one).text((-b[0], -b[1]), '&', font=f, fill=255); size = (round((hi[0] - lo[0]) * s * k), round(tall * k)); im.paste(one.resize(size, Image.LANCZOS), (round(nx / 2 + here[0] * k - size[0] / 2), round(ny / 2 - here[1] * k - size[1] / 2)))
    on = np.asarray(im)[::-1] > 127; d = gaussian_filter((far(~on) - far(on)) / k, 2.6); x = (np.arange(nx) + .5) / k - w / 2; y = (np.arange(ny) + .5) / k - h / 2; X, Y = np.meshgrid(x, y); i = np.arange(nx * ny).reshape(ny, nx); F = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    rng = np.random.default_rng(5); blot = lambda r: (lambda q: q / q.std())(gaussian_filter(rng.normal(size=(ny, nx)), r * k)); lobe, fine = blot(.42), blot(.13)
    ink = mat('ink', two, .07, coat=1., coat_rough=.02)
    o = thing('ink', np.stack([X, Y, 0 * X - .03], -1).reshape(-1, 3), F, ink)
    # where it runs: a place along the foot of the letter, how wide, how far, how late
    runs = []          # no two alike
    for at, r, far_, late in ((-.66, .070, 1.02, .02), (-.30, .046, .56, .08), (.20, .050, .62, .06), (.84, .062, .84, .0)):
        col = np.flatnonzero(on[:, int((at + here[0] + w / 2) * k)]); runs.append((at + here[0], (y[col[0]] if len(col) else here[1] - tall / 2) + .12, r, far_, late))
    join = lambda a, b, k_: (lambda q: b + (a - b) * q - k_ * q * (1 - q))(np.clip(.5 + .5 * (b - a) / k_, 0, 1))
    dome = lambda q, r: np.where(q < 0, 1 - (1 - np.clip(-q / r, 0, 1)) ** 2.6, np.maximum(-2.6 * q / r, -.5))          # it meets the wall at an angle, and the same slope goes on under the wall
    def put(t):
        out = .165 * float(ss(.0, .34, t)) + .10 * float(ss(.25, .55, t)) + 4.6 * float(ss(.42, .97, t)) ** 2.4; more = float(ss(.44, .9, t)); dry = float(ss(.82, 1, t))
        def pool(level, longer, wider):
            q = d - level * (1 + .26 * lobe + .05 * fine + .55 * np.clip((here[1] - Y) / tall + .1, -.6, .6)) + (.03 if level < .02 else 0)
            for at, y0, r, far_, late in runs:
                go = float(ss(late, .46 + late, t)) ** 1.25; n = (far_ + longer) * go + 2.6 * more; r_ = (r + wider) * min(1, go * 5) * (1 + 2.2 * more); sway = .018 * np.sin(Y * 5 + at * 9); e = np.clip((y0 - Y) / max(n, 1e-3), 0, 1); q = join(q, np.hypot(X - at - sway, Y - (y0 - e * n)) - r_ * (.72 + .42 * e ** 3), .11)
            return q
        a = pool(out, 0, 0); z = .088 * dome(a, .13); z = z + .05 * np.exp(-np.maximum(d, 0) / .05) * ss(0, -.06, a); z = z * (1 - dry) + .003 * ss(0, -.05, a) - .002 * dry * (a > 0)
        reshape(o, np.stack([X, Y, z], -1).reshape(-1, 3)); o.hide_render = t <= 0 or t >= 1; body(ink).inputs['Roughness'].default_value = mix(.07, .92, dry); body(ink).inputs['Coat Weight'].default_value = 1 - dry
    return put, walls
def paper_plane(dark):
    # the same creases, in the same order, as the effect makes
    look(18, -9, 6.4, (0, .0, .35)); a, b = (COAL, CREAM) if dark else (CREAM, COAL); X, Y, F = sheet(2.9, 2.05, .05, 420, 300); rest = plate('next', outline(2.9, 2.05, .05), 0, .03, mat('next', b, .6), .008)
    for s_ in (1, -1):
        for p, q in (((1.45, 0), (.425, 1.025 * s_)), ((1.45, 0), (-1.02, 1.025 * s_)), ((1.20, .17 * s_), (-1.45, .17 * s_))) + (((1.45, 0), (-1.45, 0)),) * (s_ > 0):
            p, q = np.array(p), np.array(q); d = q - p; d = d / np.hypot(*d); e = np.array([-d[1], d[0]])
            for k_, (c_, u_) in enumerate((('#8d8a84' if not dark else '#b5b0a6', -.0045), ('#ffffff', .0045))): part('crease', np.array([p + e * (u_ - .0035), q + e * (u_ - .0035), q + e * (u_ + .0035), p + e * (u_ + .0035)])[::1], .0295, .0312, mat('crease', mix(lin(b), lin(c_), .55 if k_ == 0 else .18), .6), 0)
    m = mat('dart', a, .6); g = node(m, 'ShaderNodeNewGeometry'); x = node(m, 'ShaderNodeMix', data_type='RGBA'); x.inputs[6].default_value, x.inputs[7].default_value = rgba(a), rgba('#e2622b'); wire(m, g.outputs['Backfacing'], x.inputs[0]); wire(m, x.outputs[2], body(m).inputs['Base Color']); bump(m, noise(m, 120, 4), .10, .004)
    o = thing('dart', np.stack([X, Y, 0 * X], -1), F, m); v = o.modifiers.new('e', 'EDGE_SPLIT'); v.split_angle = math.radians(24); side = np.where(Y >= 0, 1., -1.); nose = np.array([1.45, 0.]); keel = .17
    def fold(P, c, n, ang):
        d = (P[:, 0] - c[0]) * n[:, 0] + (P[:, 1] - c[1]) * n[:, 1]; past = d > 0; ca, sa = math.cos(ang), math.sin(ang); Q = P.copy(); h = P[:, 2]; to = d * ca - h * sa; Q[:, 0] = np.where(past, P[:, 0] + n[:, 0] * (to - d), P[:, 0]); Q[:, 1] = np.where(past, P[:, 1] + n[:, 1] * (to - d), P[:, 1]); Q[:, 2] = np.where(past, d * sa + h * ca, h); return Q, past
    press = lambda p, q, t: 1 - (1 - np.clip((t - p) / (q - p), 0, 1)) ** 3 * (1 + 3 * np.clip((t - p) / (q - p), 0, 1))
    def put(t):
        P = np.stack([X, Y, 0 * X], -1); one = np.stack([0 * side + .70711, .70711 * side], -1); two = np.stack([0 * side + .38268, .92388 * side], -1); up = np.stack([0 * side, side], -1); f1, f2, f3 = press(.03, .22, t), press(.17, .35, t), float(ss(.30, .48, t))
        P, p1 = fold(P, nose, one, f1 * (math.pi - .03)); P[:, 2] += .007 * p1 * f1; P, p2 = fold(P, nose, two, f2 * (math.pi - .05)); P[:, 2] += .009 * p2 * f2
        c = np.stack([0 * side, side * keel], -1); d = np.abs(P[:, 1]) - keel; w = f3 * math.radians(74); wing = w * .96
        y, z = np.abs(P[:, 1]), P[:, 2]; over = y > keel; y1 = np.where(over, keel + (y - keel) * math.cos(-wing) - z * math.sin(-wing), y); z1 = np.where(over, (y - keel) * math.sin(-wing) + z * math.cos(-wing), z); y2 = y1 * math.cos(w) - z1 * math.sin(w); z2 = y1 * math.sin(w) + z1 * math.cos(w) - keel * math.sin(w) * f3; P = np.stack([P[:, 0], side * np.maximum(y2, .002 * f3), z2], -1)
        fly = ss(.40, .60, t); go = ss(.60, .92, t) ** 1.5; roll, pitch, yaw = math.radians(-3) * fly - go * .5, math.radians(-8) * fly - go * .35, math.radians(27) * fly + go * .25
        R = (Matrix.Rotation(yaw, 3, 'Z') @ Matrix.Rotation(pitch, 3, 'Y') @ Matrix.Rotation(roll, 3, 'X')); P = P @ np.array(R).T + [-.02 * fly + 5.5 * go, .05 * fly + 3.6 * go, .045 + .78 * fly + 2.6 * go]; reshape(o, P); o.hide_render = bool(go >= 1)
    return put, ('#c6d3df', '#14171b')
def event_horizon(dark):
    tilt = 20; look(tilt, 0, 5.6, (0, .0, -.1)); bpy.data.objects['wall'].hide_render = True; day, night = '#d5d3da', '#15151a'; one, two = (night, day) if dark else (day, night); lines = {day: '#aeacb8', night: '#3b3b48'}
    nr, na = 460, 540; rr = np.r_[0, np.geomspace(.03, 30, nr - 1)]; an = np.linspace(0, math.tau, na, endpoint=False); gx, gy = np.outer(rr, np.cos(an)).ravel(), np.outer(rr, np.sin(an)).ravel(); R_ = np.hypot(gx, gy); ang = np.arctan2(gy, gx); ii = np.arange(nr * na).reshape(nr, na)
    cloth = mat('cloth', one, .8); c = attr(cloth, 'night'); pair = []
    for p, q in ((one, two), (lines[one], lines[two])): x = node(cloth, 'ShaderNodeMix', data_type='RGBA'); x.inputs[6].default_value, x.inputs[7].default_value = rgba(p), rgba(q); wire(cloth, c.outputs['Fac'], x.inputs[0]); pair.append(x)
    # a fine grid is pressed into it, and it is drawn in with everything else
    low = None
    for name in ('u', 'v'):
        a = attr(cloth, name); f = node(cloth, 'ShaderNodeMath', operation='PINGPONG'); f.inputs[1].default_value = .5; wire(cloth, a.outputs['Fac'], f.inputs[0]); line = node(cloth, 'ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); wire(cloth, f.outputs[0], line.inputs[0]); line.inputs[1].default_value = .007; line.inputs[2].default_value = .024
        if low: k = node(cloth, 'ShaderNodeMath', operation='MINIMUM'); wire(cloth, low, k.inputs[0]); wire(cloth, line.outputs[0], k.inputs[1]); low = k.outputs[0]
        else: low = line.outputs[0]
    ink = node(cloth, 'ShaderNodeMix', data_type='RGBA'); wire(cloth, low, ink.inputs[0]); wire(cloth, pair[1].outputs[2], ink.inputs[6]); wire(cloth, pair[0].outputs[2], ink.inputs[7]); wire(cloth, ink.outputs[2], body(cloth).inputs['Base Color']); bump(cloth, low, .5, .01)
    page = thing('page', np.stack([gx, gy, 0 * gx], -1), np.stack([ii[:-1], ii[1:], np.roll(ii[1:], -1, 1), np.roll(ii[:-1], -1, 1)], -1).reshape(-1, 4), cloth, night=0 * gx, u=0 * gx, v=0 * gx)
    # nothing comes back from it: no shine, no edge, only black
    hole = mat('hole', '#000000'); dead = node(hole, 'ShaderNodeEmission'); dead.inputs[1].default_value = 0; wire(hole, dead.outputs[0], hole.node_tree.nodes['Material Output'].inputs['Surface'])
    fire = mat('fire', '#000000', 1.); e = attr(fire, 'e'); wire(fire, ramp(fire, e.outputs['Fac'], (0, '#000000'), (.16, '#8a2c0a'), (.42, '#ff8a36'), (.8, '#ffe9c8')), body(fire).inputs['Emission Color']); p = node(fire, 'ShaderNodeMath', operation='MULTIPLY'); p.inputs[1].default_value = 5.5; wire(fire, e.outputs['Fac'], p.inputs[0]); wire(fire, p.outputs[0], body(fire).inputs['Emission Strength'])
    see = node(fire, 'ShaderNodeBsdfTransparent'); both = node(fire, 'ShaderNodeMixShader'); wire(fire, ramp(fire, e.outputs['Fac'], (0, '#000000'), (.30, '#ffffff')), both.inputs[0]); wire(fire, see.outputs[0], both.inputs[1]); wire(fire, body(fire).outputs[0], both.inputs[2]); wire(fire, both.outputs[0], fire.node_tree.nodes['Material Output'].inputs['Surface'])
    nq, nA = 120, 480; q = np.linspace(0, 1, nq); kk = np.arange(nq * nA).reshape(nq, nA); A = np.linspace(0, math.tau, nA, endpoint=False); G_, A_ = np.repeat(q[:, None], nA, 1).ravel(), np.repeat(A[None], nq, 0).ravel(); rf = np.stack([kk[:-1], kk[1:], np.roll(kk[1:], -1, 1), np.roll(kk[:-1], -1, 1)], -1).reshape(-1, 4)
    # all of it is drawn flat towards the eye, because that is how bent light looks: a thin ring hard round the black, the far side of the disc lifted over the top, the near side across the front
    lean = math.radians(-13); cl, sl = math.cos(lean), math.sin(lean); ct, st = math.cos(math.radians(tilt)), math.sin(math.radians(tilt))
    def face(x, y, lift): x, y = x * cl - y * sl, x * sl + y * cl; return np.stack([x, y * ct - lift * st, y * st + lift * ct], -1)
    black = thing('black', np.zeros((len(G_), 3)), rf, hole); ring, over, band = [thing(n, np.zeros((len(G_), 3)), rf, fire, e=0 * G_) for n in ('ring', 'over', 'band')]; parts = [black, ring, over, band]
    def put(t):
        grow = float(ss(.0, .34, t) * (1 - ss(.66, 1, t))); s = .54 * grow + 1e-4; deep = 1.25 * grow; wide = .62
        z = -deep * (wide ** 2 / (R_ ** 2 * .55 + wide ** 2)) ** 1.15; tw = .75 * grow * np.exp(-R_ / .9)
        edge_ = 8 * float(ss(.44, 1, t)) ** 2.2 + (0 if dark else 1.02 * float(ss(.05, .34, t))); soft = .012 + (0 if dark else .55 * float(ss(.05, .30, t) * (1 - ss(.44, .62, t)))); new = ss(edge_ + soft, edge_ - soft, R_) * (edge_ > 0)
        came, spin = np.sqrt(R_ ** 2 + 1.5 * grow * np.exp(-R_ / 2.2)), ang + 2.1 * tw; reshape(page, np.stack([gx, gy, z], -1), night=new, u=came * np.cos(spin) / .34 + .5, v=came * np.sin(spin) / .34 + .5)
        at = np.array([0, 0, -.28 * deep])
        for o in parts: o.hide_render = grow < .01
        hot = 1 + .30 * np.cos(A_ - 2.7); streak = lambda f: .80 + .20 * np.sin(G_ * f + 1.5 * np.sin(A_ - t * 9)) * np.sin(G_ * f * 2.3 + 2.)
        reshape(black, face(s * 1.02 * G_ * np.cos(A_), s * 1.02 * G_ * np.sin(A_), .0) + at)
        r = s * (1.0 + .11 * G_); reshape(ring, face(r * np.cos(A_), r * np.sin(A_), .02 * grow) + at, e=1.0 * np.sin(np.pi * G_) ** .8 * hot)
        top = ss(-.55, .9, np.sin(A_)); r = s * (1.13 + (.16 + .52 * top) * G_); reshape(over, face(r * np.cos(A_), r * np.sin(A_), .01 * grow) + at, e=(.30 + .55 * top) * ss(0, .10, G_) * (1 - G_) ** 1.3 * streak(34) * hot)
        r = s * (1.14 + 1.25 * G_); near = ss(.10, -.22, np.sin(A_)); reshape(band, face(r * np.cos(A_), r * np.sin(A_) * .25, .05 * grow) + at, e=near * ss(0, .08, G_) * (1 - G_) ** 1.15 * streak(40) * hot * .95)
    return put, (day, night)
cards |= {'poster': poster, 'paper-plane': paper_plane, 'event-horizon': event_horizon}
cards |= {'origami': origami, 'power-cycle': power_cycle, 'aperture': aperture, 'zip': zipper}
DIM = {'poster': (.5, .95), 'paper-plane': (.62, .95), 'event-horizon': (.5, .95), 'origami': (.45, .9), 'power-cycle': (.44, .84), 'aperture': (.80, 1.), 'zip': (.5, .95), 'hammerfall': (.52, .86), 'page-turner': (.45, .9), 'kintsugi': (.45, .95), 'tide': (.55, .95)}
if __name__ == '__main__':
    made = None
    for shot in SHOTS:
        half, t = shot.split(':'); half, t = int(half), float(t)
        if made != half:
            for o in [o for o in bpy.data.objects if o.type in ('MESH', 'EMPTY') and o.name != 'wall']: bpy.data.objects.remove(o)
            bpy.data.objects['wall'].hide_render = False
            GLIDE.clear()
            put, walls = cards[CARD](bool(half)); made = half
        S.render.filepath = f'{OUT}/{CARD}-{half}-{t:.4f}.png'
        if os.environ.get('KEEP') and os.path.exists(S.render.filepath): continue
        put(t); dim = DIM[CARD]; k = ss(*(dim[half] if isinstance(dim[0], tuple) else dim), t); light(float(1 - k if half else k), *walls); go = time.time(); bpy.ops.render.render(write_still=True); develop(S.render.filepath); print(CARD, shot, f'{time.time() - go:.1f}s', flush=True)
