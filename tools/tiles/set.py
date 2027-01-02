# node list.mjs > pages.json first. photographs of the objects, one by day and one by night: python set.py <models dir> <pages.json> <out dir> [--w 1280] [--s 20] [--t 4] ids...   needs bpy (Blender as a module)
import bpy, sys, json, math, os
from mathutils import Vector, Euler

A = sys.argv[1:]
def opt(k, d):
    if k not in A: return d
    i = A.index(k); v = A[i + 1]; del A[i:i + 2]
    return v
W, S, T = int(opt("--w", 1280)), int(opt("--s", 20)), int(opt("--t", 4))
only = opt("--when", "")
# only the object, lit like a painting: warm from below and behind, the sky from above. paint.py puts it in its world
CUT = opt("--cut", "")
models, listed, out, *ids = A
pages = json.load(open(listed))
os.makedirs(out, exist_ok=True)

def rgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
def link(name, data):
    o = bpy.data.objects.new(name, data); bpy.context.collection.objects.link(o)
    return o
def aim(o, at, to):
    o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
def area(at, to, size, power, col, spread=180):
    l = bpy.data.lights.new("a", "AREA"); l.size, l.energy, l.color, l.spread = size, power, rgb(col)[:3], math.radians(spread)
    aim(link("a", l), at, to)

# some come as a pair or with spares. what is named here stays out of the picture
spare = {
    "bananas": ["_a", "_b.", "_b_", "_c", "_d"],
    "fire_hydrant": ["aged"],
    "vintage_suitcase": ["_02_"],
    "football": ["deflated"],
    "rubber_boots": ["dirt"],
    "wine_bottles_01": ["bordeaux", "alsace", "champagne"],
    "brass_candleholders": ["_01", "_02"],
}
def put(p):
    """stands the object on the floor, as big as its side of the page allows"""
    bpy.ops.import_scene.gltf(filepath=f"{models}/{p['thing']}/a.gltf")
    new = list(bpy.data.objects); mesh = [x for x in new if x.type == "MESH"]
    for x in mesh: x.hide_render = any(n in x.name + "." for n in spare.get(p["thing"], []))
    mesh = [x for x in mesh if not x.hide_render]
    bpy.context.view_layer.update()
    turn = Euler((0, 0, math.radians(p["turn"]))).to_matrix()
    dg = bpy.context.evaluated_depsgraph_get()
    P = []
    for x in mesh:
        v = x.evaluated_get(dg).data.vertices; step = max(1, len(v) // 4000)
        P += [turn @ (x.matrix_world @ v[i].co) for i in range(0, len(v), step)]
    lo = Vector([min(q[i] for q in P) for i in range(3)]); hi = Vector([max(q[i] for q in P) for i in range(3)])
    w, h = (2.3, 1.42) if CUT else (1.95, 1.0) if p["side"] == "t" else (1.42, 1.42)
    k = min(w / (hi[0] - lo[0]), h / (hi[2] - lo[2]))
    mid = (lo + hi) / 2
    e = link("e", None); e.scale = (k,) * 3; e.rotation_euler = (0, 0, math.radians(p["turn"])); e.location = (-mid[0] * k, -mid[1] * k, -lo[2] * k)
    for x in new:
        if x.parent is None: x.parent = e
    return (hi[2] - lo[2]) * k

for id in ids or pages:
    p = pages[id]
    for when in [only] if only else ["day", "night"]:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        sc = bpy.context.scene
        tall = put(p)
        day = when == "day"; wall = p[when]
        if CUT:
            # on nothing, glass would be black. it is made nearly clear, and a flame is only its light
            for mt in bpy.data.materials:
                n = mt.name.lower()
                if "glass" not in n and "flame" not in n: continue
                t = mt.node_tree; end = next(x for x in t.nodes if x.type == "OUTPUT_MATERIAL")
                clear, mixer = t.nodes.new("ShaderNodeBsdfTransparent"), t.nodes.new("ShaderNodeMixShader")
                if "glass" in n:
                    top = t.nodes.new("ShaderNodeBsdfGlossy"); top.inputs["Roughness"].default_value = .08; mixer.inputs[0].default_value = .10
                else:
                    top = t.nodes.new("ShaderNodeEmission"); top.inputs[0].default_value = rgb("#ffd9a0"); top.inputs[1].default_value = 3
                    im = next((x for x in t.nodes if x.type == "TEX_IMAGE"), None)
                    if im: t.links.new(im.outputs[0], mixer.inputs[0])
                t.links.new(clear.outputs[0], mixer.inputs[1]); t.links.new(top.outputs[0], mixer.inputs[2]); t.links.new(mixer.outputs[0], end.inputs[0])
            sc.render.film_transparent = True
            sc.render.image_settings.color_mode = "RGBA"
        # the backdrop: a floor that bends up into the wall
        r, back = 1.6, 2.6
        pts = [(-9, 0)] + [(back - r + r * math.sin(i * math.pi / 48), r - r * math.cos(i * math.pi / 48)) for i in range(25)] + [(back, 14)]
        n = len(pts); me = bpy.data.meshes.new("c")
        me.from_pydata([(x, y, z) for x in (-16, 16) for y, z in pts], [], [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)])
        me.polygons.foreach_set("use_smooth", [True] * (n - 1)); CUT or link("c", me)
        m = bpy.data.materials.new("m"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = rgb(wall); b.inputs["Roughness"].default_value = 1; b.inputs["Specular IOR Level"].default_value = .05
        me.materials.append(m)
        wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes["Background"]
        bg.inputs[0].default_value = rgb("#ffffff" if day else wall); bg.inputs[1].default_value = .75 if day else .35
        if CUT:
            warm, sky = ("#ffb066", "#9fc8ff") if day else ("#ff7a3c", "#6a5cff")
            bg.inputs[0].default_value = rgb(sky); bg.inputs[1].default_value = .55 if day else .16
            area((-2.6, -2.2, 2.6), (0, 0, .6), .9, 130 if day else 70, "#fff0d8" if day else "#ffc8a8", 90)
            area((-1.8, 1.6, -.2), (0, 0, .7), 1.2, 260 if day else 240, warm)
            area((2.4, 1.0, 1.9), (0, 0, .7), 1, 240 if day else 260, warm if day else sky)
            area((.4, -2.4, -1.1), (0, 0, .5), 1.6, 70 if day else 60, warm)
        elif day:
            l = bpy.data.lights.new("s", "SUN"); l.energy, l.color, l.angle = 3.1, rgb("#fff4e2")[:3], math.radians(1)
            link("s", l).rotation_euler = [math.radians(a) for a in (50, 8, -38)]
        else:
            area((-2.2, -3.2, 3.6), (0, 0, .6), .7, 105, "#fff0dc", 70)
            area((2.6, 1.2, 1.6), (0, 0, .7), 1, 120, p["rim"])
            area((0, -1, 4.5), (0, 2.2, 1.2), 2.5, 200, wall)
        cam = bpy.data.cameras.new("c"); cam.lens = 70; co = link("cam", cam); sc.camera = co
        # a low thing is looked at a little lower, so that it never sinks out of the picture
        mid = .5 if p["side"] == "t" and tall > .6 else tall / 2
        aim(co, (0, -6, 1.1), (0, 0, mid))
        cam.shift_x = {"l": -.2, "r": .2, "t": 0}[p["side"]]; cam.shift_y = .025 if p["side"] != "t" else .15 if tall > .6 else (.76 - tall / 2) / 3.08
        if CUT:
            cam.shift_x = cam.shift_y = 0; cam.lens = 76; aim(co, (0, -6, tall * .62), (0, 0, tall / 2))
        sc.render.engine = "CYCLES"; cy = sc.cycles
        cy.samples, cy.use_denoising, cy.denoiser, cy.use_adaptive_sampling, cy.adaptive_threshold, cy.max_bounces, cy.sample_clamp_indirect = S, True, "OPENIMAGEDENOISE", True, .03, 5, 6
        sc.render.threads_mode = "FIXED"; sc.render.threads = T
        sc.render.resolution_x, sc.render.resolution_y = W, W * 9 // 16
        sc.view_settings.view_transform = "Standard"
        sc.render.image_settings.file_format = "PNG"; sc.render.filepath = os.path.abspath(f"{out}/{id}-{when}.png")
        bpy.ops.render.render(write_still=True)
