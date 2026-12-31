"""Turns a downloaded .glb into the small file the library loads: one mesh, its skeleton, its clips and its pictures.
usage: python3 tools/cast.py <name> ...   (sources and choices are in tools/cast.json)"""
import io, json, os, struct, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/../apps/web/static/themequake/cast/'
SRC = os.path.expanduser('~/dusk-study/real/glb/')
T = {5120: 'i1', 5121: 'u1', 5122: 'i2', 5123: 'u2', 5125: 'u4', 5126: 'f4'}; N = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}

class Glb:
    def __init__(s, path):
        b = open(path, 'rb').read()
        if b[:4] == b'glTF':
            n = struct.unpack('<I', b[12:16])[0]; s.j = json.loads(b[20:20 + n]); s.bin = [b[28 + n:]]
        else:
            s.j = json.loads(b); d = os.path.dirname(path); s.bin = [open(d + '/' + x['uri'], 'rb').read() for x in s.j['buffers']]; s.dir = d
    def view(s, i): v = s.j['bufferViews'][i]; o = v.get('byteOffset', 0); return s.bin[v.get('buffer', 0)][o:o + v['byteLength']], v.get('byteStride')
    def acc(s, i):
        a = s.j['accessors'][i]; n = N[a['type']]; dt = np.dtype('<' + T[a['componentType']]); b, st = s.view(a['bufferView']); o = a.get('byteOffset', 0); row = n * dt.itemsize
        if st and st != row: r = np.stack([np.frombuffer(b, dt, n, o + k * st) for k in range(a['count'])])
        else: r = np.frombuffer(b, dt, n * a['count'], o).reshape(-1, n)
        if a.get('normalized'): r = r.astype('f4') / np.iinfo(dt).max
        return r
    def image(s, tex):
        t = s.j['textures'][tex]; im = s.j['images'][t.get('source', t.get('extensions', {}).get('EXT_texture_webp', {}).get('source', 0))]
        return Image.open(io.BytesIO(s.view(im['bufferView'])[0]) if 'bufferView' in im else s.dir + '/' + im['uri'])

def quat(q): x, y, z, w = q; return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
def trs(t, r, s): m = np.eye(4); m[:3, :3] = quat(r) * np.array(s); m[:3, 3] = t; return m
def toquat(m):
    u, _, v = np.linalg.svd(m); m = u @ v; q = np.empty(4); t = np.trace(m)
    if t > 0: k = np.sqrt(t + 1) * 2; q[:] = [(m[2,1]-m[1,2])/k, (m[0,2]-m[2,0])/k, (m[1,0]-m[0,1])/k, k/4]
    else:
        i = int(np.argmax(np.diag(m))); j, l = (i+1) % 3, (i+2) % 3; k = np.sqrt(max(1 + m[i,i] - m[j,j] - m[l,l], 1e-9)) * 2
        q[i] = k/4; q[j] = (m[j,i]+m[i,j])/k; q[l] = (m[l,i]+m[i,l])/k; q[3] = (m[l,j]-m[j,l])/k
    return q
def local(n):
    if 'matrix' in n:
        m = np.array(n['matrix']).reshape(4, 4).T; s = np.linalg.norm(m[:3, :3], axis=0)
        if np.linalg.det(m[:3, :3]) < 0: s[0] *= -1
        return m[:3, 3], toquat(m[:3, :3] / s), s
    return np.array(n.get('translation', [0, 0, 0]), float), np.array(n.get('rotation', [0, 0, 0, 1]), float), np.array(n.get('scale', [1, 1, 1]), float)
def rot(e): x, y, z = np.radians(e); c, s = np.cos, np.sin; X = np.array([[1,0,0],[0,c(x),-s(x)],[0,s(x),c(x)]]); Y = np.array([[c(y),0,s(y)],[0,1,0],[-s(y),0,c(y)]]); Z = np.array([[c(z),-s(z),0],[s(z),c(z),0],[0,0,1]]); return Y @ X @ Z

def make(name, c):
    g = Glb(SRC + c['file']); j = g.j; nodes = j['nodes']; par = {k: i for i, n in enumerate(nodes) for k in n.get('children', [])}
    rest = [local(n) for n in nodes]
    clips = c.get('clips', {}); anim = {a.get('name', str(i)): a for i, a in enumerate(j.get('animations', []))}
    def at(a, t):
        L = [list(r) for r in rest]
        for ch in a['channels'] if a else []:
            s = a['samplers'][ch['sampler']]; k = 'translation rotation scale'.split().index(ch['target']['path']) if ch['target']['path'] != 'weights' else None
            if k is None: continue
            key = (id(a), ch['sampler'])
            if key not in memo: memo[key] = (g.acc(s['input'])[:, 0], g.acc(s['output']))
            x, y = memo[key]; i = int(np.clip(np.searchsorted(x, t) - 1, 0, max(len(x) - 2, 0))); i2 = min(i + 1, len(x) - 1); f = 0 if i == i2 else float(np.clip((t - x[i]) / max(x[i2] - x[i], 1e-9), 0, 1)); p, q = y[i].astype(float), y[i2].astype(float)
            if k == 1 and p @ q < 0: q = -q
            v = p * (1 - f) + q * f; L[ch['target']['node']][k] = v / np.linalg.norm(v) if k == 1 else v
        return L
    memo = {}
    def world(L):
        W = {}
        def w(i):
            if i not in W: W[i] = (w(par[i]) if i in par else np.eye(4)) @ trs(*L[i])
            return W[i]
        return [w(i) for i in range(len(nodes))]
    first = at(anim[c['bind'][0]], c['bind'][1]) if 'bind' in c else rest
    W = world(first)
    skin = (j.get('skins') or [None])[0]; joints = skin['joints'] if skin else []
    ibm = np.transpose(g.acc(skin['inverseBindMatrices']).reshape(-1, 4, 4), (0, 2, 1)).astype(float) if skin else None
    P, NR, UV, JI, JW, MT, F, base = [], [], [], [], [], [], [], 0
    used = {}
    bone = lambda node: used.setdefault(node, len(used))
    for ni, n in enumerate(nodes):
        if 'mesh' not in n or n.get('name', '') in c.get('drop', []) or ni in c.get('dropnodes', []): continue
        for pr in j['meshes'][n['mesh']]['primitives']:
            if pr.get('material', 0) in c.get('dropmats', []): continue
            a = pr['attributes']; p = g.acc(a['POSITION']).astype(float); nn = g.acc(a['NORMAL']).astype(float) if 'NORMAL' in a else np.zeros_like(p); f = g.acc(pr['indices'])[:, 0].astype(int) if 'indices' in pr else np.arange(len(p))
            uv = g.acc(a['TEXCOORD_0']).astype(float) if 'TEXCOORD_0' in a else np.zeros((len(p), 2))
            if 'skin' in n:
                ji = g.acc(a['JOINTS_0']).astype(int); jw = g.acc(a['WEIGHTS_0']).astype(float); jw /= np.maximum(jw.sum(1, keepdims=True), 1e-9)
                M = np.stack([W[x] @ ibm[k] for k, x in enumerate(joints)]); m = np.einsum('vk,vkab->vab', jw, M[ji]); nodeof = np.array(joints)[ji]
            else:
                m = np.broadcast_to(W[ni], (len(p), 4, 4)); up = ni
                while up in par and up not in joints and 'skins' in j: up = par[up]
                up = up if up in joints else ni; nodeof = np.zeros((len(p), 4), int) + up; jw = np.tile([1., 0, 0, 0], (len(p), 1))
            p = np.einsum('vab,vb->va', m[:, :3, :3], p) + m[:, :3, 3]; it = np.linalg.inv(m[:, :3, :3] + np.eye(3) * 1e-12); nn = np.einsum('vba,vb->va', it, nn)
            if np.linalg.det(m[0, :3, :3]) < 0: f = f.reshape(-1, 3)[:, ::-1].reshape(-1)
            P.append(p); NR.append(nn); UV.append(uv); JI.append(nodeof); JW.append(jw); MT.append(np.full(len(p), pr.get('material', 0))); F.append((f + base).reshape(-1, 3)); base += len(p)
    P, NR, UV, JI, JW, MT, F = [np.concatenate(x) for x in (P, NR, UV, JI, JW, MT, F)]
    R = rot(c.get('turn', [0, 0, 0])); P = P @ R.T; NR = NR @ R.T
    if 'keep' in c: ax, lo, hi = c['keep']; good = ((P[:, ax] >= lo) & (P[:, ax] <= hi))[F].all(1); F = F[good]
    if c.get('faces') and len(F) > c['faces']:
        import fast_simplification as fs
        o = [];
        for mt in np.unique(MT[F[:, 0]]):   # one material at a time, so no edge between two is eaten
            f = F[MT[F[:, 0]] == mt]; u, inv = np.unique(f, return_inverse=True); f = inv.reshape(-1, 3); q, back = np.unique(np.round(P[u] / np.ptp(P) * 2e5), axis=0, return_inverse=True); pos = np.zeros((len(q), 3)); pos[back] = P[u]; ff = back.reshape(-1)[f]; ff = ff[(ff[:, 0] != ff[:, 1]) & (ff[:, 1] != ff[:, 2]) & (ff[:, 0] != ff[:, 2])]
            want = max(12, int(len(ff) * c['faces'] / len(F))); r = fs.simplify(pos.astype('f4'), ff.astype('i4'), 1 - min(want / len(ff), .999), agg=4) if want < len(ff) * .98 else (pos, ff)
            from scipy.spatial import cKDTree
            near = u[cKDTree(P[u]).query(r[0])[1]]; o.append((r[0], near, r[1]))
        n0 = 0; PP, S, FF = [], [], []
        for p, near, f in o: PP.append(p); S.append(near); FF.append(f + n0); n0 += len(p)
        S = np.concatenate(S); P = np.concatenate(PP).astype(float); F = np.concatenate(FF); NR, UV, JI, JW, MT = NR[S], UV[S], JI[S], JW[S], MT[S]
    if c.get('smooth') or not np.abs(NR).sum():
        q, back = np.unique(np.round(P / np.ptp(P) * 1e5), axis=0, return_inverse=True); back = back.reshape(-1); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); s = np.zeros((len(q), 3))
        for k in range(3): np.add.at(s, back[F[:, k]], fn)
        NR = s[back]
    NR = NR / np.maximum(np.linalg.norm(NR, axis=1, keepdims=True), 1e-9)
    u, inv = np.unique(F, return_inverse=True); F = inv.reshape(-1, 3); P, NR, UV, JI, JW, MT = P[u], NR[u], UV[u], JI[u], JW[u], MT[u]
    q = np.unique(np.concatenate([np.round(P / np.ptp(P) * 1e5), np.round(NR * 200), np.round(UV * 8192), MT[:, None], JI[:, :1]], 1), axis=0, return_index=True, return_inverse=True); F = q[2].reshape(-1)[F]; P, NR, UV, JI, JW, MT = [x[q[1]] for x in (P, NR, UV, JI, JW, MT)]
    lo, hi = P.min(0), P.max(0); mid = (lo + hi) / 2 if 'mid' not in c else np.array(c['mid']); k = 2 / (hi - lo).max() * c.get('scale', 1)
    A = np.eye(4); A[:3, :3] = R * k; A[:3, 3] = -mid * k; P = (P - mid) * k
    # parts made by hand, for things that came in one piece: anything inside a box turns about a point
    parts = c.get('parts')
    if parts:
        near = np.zeros(len(P), int)
        for i, pt in enumerate(parts):
            inside = np.all((P >= np.array(pt['box'][0])) & (P <= np.array(pt['box'][1])), 1)
            if 'mats' in pt: inside &= np.isin(MT, pt['mats'])
            near[inside] = i + 1
        names = ['body'] + [p['name'] for p in parts]; pivots = [[0, 0, 0]] + [p['at'] for p in parts]; JI = np.stack([near] + [near * 0] * 3, 1); JW = np.tile([1., 0, 0, 0], (len(P), 1))
        bones = [dict(n=names[i], p=-1 if i == 0 else 0, t=pivots[i], r=[0, 0, 0, 1], s=[1, 1, 1]) for i in range(len(names))]; inv = [np.linalg.inv(trs(b['t'], b['r'], b['s'])) for b in bones]; order = None
    else:
        need = set(np.unique(JI[JW > .001]).tolist()); allof = set()
        for x in need:
            while x is not None and x not in allof: allof.add(x); x = par.get(x)
        order = sorted(allof, key=lambda x: (lambda d: d)(len(chain(x, par)))); idx = {x: i for i, x in enumerate(order)}
        JI = np.vectorize(lambda x: idx.get(x, 0))(np.where(JW > .001, JI, order[0]))
        bones = [dict(n=nodes[x].get('name', '?'), p=idx.get(par.get(x), -1), t=first[x][0].tolist(), r=first[x][1].tolist(), s=first[x][2].tolist()) for x in order]
        inv = [np.linalg.inv(A @ W[x]) for x in order]
    out = io.BytesIO(); head = dict(name=name, by=c['by'], url=c['url'], licence=c['licence'], bones=bones, root=None, clips={}, mats=[], verts=len(P), parts=[])
    def put(a):
        while out.tell() % 4: out.write(b'\0')
        o = out.tell(); out.write(a if isinstance(a, bytes) else a.tobytes()); return [o, out.tell() - o]
    head['root'] = np.round(A if order else np.eye(4), 6).T.reshape(-1).tolist()
    head['inv'] = put(np.stack([m[:3].reshape(-1) for m in inv]).astype('<f4'))
    # meshes sorted by material
    mats = sorted(set(MT.tolist()), key=lambda m: (c.get('mats', {}).get(str(m), {}).get('last', 0), m)); fm = MT[F[:, 0]]; I = []
    big = {}; start = 0
    for m in mats:
        f = F[fm == m]; J = j.get('materials', [{}])[m] if j.get('materials') else {}; pb = J.get('pbrMetallicRoughness', {}); over = c.get('mats', {}).get(str(m), {})
        sg = J.get('extensions', {}).get('KHR_materials_pbrSpecularGlossiness')
        if sg: pb = dict(baseColorFactor=sg.get('diffuseFactor', [1]*4), baseColorTexture=sg.get('diffuseTexture'), metallicFactor=0, roughnessFactor=1 - sg.get('glossinessFactor', .5)); pb = {k: v for k, v in pb.items() if v is not None}
        me = dict(c=pb.get('baseColorFactor', [1, 1, 1, 1]), m=pb.get('metallicFactor', 1), r=pb.get('roughnessFactor', 1), of=[start * 3, len(f) * 3])
        def tex(key, info, size, q):
            if not info or over.get(key) is None and key in over: return
            t = info['index']; kk = (t, key)
            if kk not in big:
                im = g.image(t); im = im.convert('RGBA' if key == 'map' and im.mode in ('RGBA', 'LA', 'P') and J.get('alphaMode', 'OPAQUE') != 'OPAQUE' else 'RGB'); im.thumbnail((size, size), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); big[kk] = put(b.getvalue())
            me[key] = big[kk]
        S = c.get('size', 1024); tex('map', pb.get('baseColorTexture'), S, 86); tex('mr', pb.get('metallicRoughnessTexture'), S // 2, 80); tex('nor', J.get('normalTexture'), S, 84)
        if J.get('alphaMode') == 'BLEND' and not over.get('solid'): me['glass'] = 1
        if 'KHR_materials_clearcoat' in J.get('extensions', {}): me['coat'] = 1
        me.update({k: v for k, v in over.items() if v is not None and k not in ('last', 'solid')}); head['mats'].append(me); I.append(f); start += len(f)
    I = np.concatenate(I).reshape(-1)
    span = np.abs(P).max(); head['span'] = float(span)
    W4 = np.zeros((len(P), 1))
    if 'fur' in c:   # how fluffy each spot is: all of it, thinning out near the bald places
        W4[:] = 1
        for x, y, z, r in c['fur'].get('bald', []): W4[:, 0] *= np.clip((np.linalg.norm(P - [x, y, z], axis=1) / r - .6) / .8, 0, 1)
        if c['fur'].get('main'):   # only the body grows hair, not eyes, claws or whiskers set into it
            _, ws = np.unique(np.round(P, 4), axis=0, return_inverse=True); ws = ws.reshape(-1); lab = np.arange(ws.max() + 1); FW = ws[F]
            while True:
                m = lab[FW].min(1); new = lab.copy(); np.minimum.at(new, FW.reshape(-1), np.repeat(m, 3)); new = new[new]
                if (new == lab).all(): break
                lab = new
            cnt = np.bincount(lab[FW[:, 0]]); keep = cnt > cnt.max() * .3; W4[~keep[lab[ws]]] = 0; print('  furry parts', keep.sum(), 'of', (cnt > 0).sum())
        if 'mats' in c['fur']: W4[~np.isin(MT, c['fur']['mats'])] = 0
    head['pos'] = put(np.round(np.concatenate([P / span, W4], 1) * 32767).astype('<i2')); head['nor'] = put(np.round(np.concatenate([NR, np.zeros((len(P), 1))], 1) * 127).astype('i1'))
    ul, uh = UV.min(0), UV.max(0); head['uv0'] = [*ul.tolist(), *(np.maximum(uh - ul, 1e-6)).tolist()]; head['uv'] = put(np.round((UV - ul) / np.maximum(uh - ul, 1e-6) * 65535).astype('<u2'))
    ww = np.round(JW * 255).astype(int); ww[:, 0] += 255 - ww.sum(1); head['ji'] = put(JI.astype('u1')); head['jw'] = put(np.clip(ww, 0, 255).astype('u1')); head['big'] = int(len(P) > 65535); head['idx'] = put(I.astype('<u4' if len(P) > 65535 else '<u2'))
    # how fluffy each spot is: decided by the picture and by what is asked for
    for nick, cl in clips.items():
        a = anim[cl[0]]; end = max(g.j['accessors'][s['input']]['max'][0] for s in a['samplers']); t0, t1 = (cl[1], cl[2]) if len(cl) > 1 else (0, end); fps = cl[3] if len(cl) > 3 else 24; n = max(2, int(round((t1 - t0) * fps)) + 1); fr = [at(a, t0 + (t1 - t0) * i / (n - 1)) for i in range(n)]
        q = np.array([[L[x][1] for x in order] for L in fr])
        for i in range(1, n): s = np.sign((q[i] * q[i - 1]).sum(-1, keepdims=True)); q[i] *= np.where(s == 0, 1, s)
        tr = np.array([[L[x][0] for x in order] for L in fr]); head['clips'][nick] = dict(n=n, sec=float(t1 - t0), q=put(np.round(q * 32767).astype('<i2')), t=put(tr.astype('<f4')))
    h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 8) % 4); os.makedirs(OUT, exist_ok=True)
    open(OUT + name + '.tq', 'wb').write(b'TQ1\0' + struct.pack('<I', len(h)) + h + out.getvalue())
    print(name, 'faces', len(F), 'verts', len(P), 'bones', len(bones), 'KB', os.path.getsize(OUT + name + '.tq') // 1024, 'box', np.round(P.min(0), 2), np.round(P.max(0), 2)); return bones
def chain(x, par):
    o = [x]
    while x in par: x = par[x]; o.append(x)
    return o
if __name__ == '__main__':
    C = json.load(open(HERE + '/cast.json'))
    for n in sys.argv[1:] or C: make(n, C[n])
