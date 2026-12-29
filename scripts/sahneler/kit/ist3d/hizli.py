"""Hızlı taslak: M ağını OpenGL (EGL/llvmpipe) ile saniyeler içinde çizer; Cycles kilidini beklemez. Yalnız biçim, doku ölçeği ve delik denetimi içindir.
Kurulum: apt-get install libegl1 libegl-mesa0; pip install moderngl.   python build.py --hizli [görüş ...]"""
import math, time
from pathlib import Path
import numpy as np, moderngl
from PIL import Image, ImageDraw
from mathutils import Vector
from . import dokular
from .model import M
from .uretim import gorusler
VS = '''#version 330
in vec3 p; in vec3 n; in vec2 uv; in vec3 ton; uniform mat4 VP; uniform mat4 SP; out vec3 P; out vec3 Nn; out vec2 U; out vec4 S; out vec3 T;
void main(){P=p;Nn=n;U=uv;T=ton;S=SP*vec4(p,1);gl_Position=VP*vec4(p,1);}'''
FS = '''#version 330
in vec3 P; in vec3 Nn; in vec2 U; in vec4 S; in vec3 T; uniform vec3 car; uniform sampler2D C; uniform sampler2D Nm; uniform sampler2D Sh; uniform vec3 L; uniform vec3 E; uniform float ng; uniform float metal; uniform int zemin; uniform vec3 zr; out vec4 o;
void main(){vec3 N=normalize(Nn); if(!gl_FrontFacing) N=-N; vec4 tx=texture(C,U); if(zemin==0&&tx.a<.5) discard; vec3 c=zemin==1?zr:pow(tx.rgb,vec3(2.2))*car*T;
 if(zemin==0){vec3 q0=dFdx(P),q1=dFdy(P);vec2 s0=dFdx(U),s1=dFdy(U);float d=s0.x*s1.y-s1.x*s0.y; if(abs(d)>1e-12){vec3 t=normalize((q0*s1.y-q1*s0.y)*sign(d)+1e-9);t=normalize(t-N*dot(N,t));vec3 b=cross(N,t);vec3 m=texture(Nm,U).rgb*2.-1.;m.xy*=ng;N=normalize(t*m.x+b*m.y+N*m.z);}}
 vec3 s=S.xyz/S.w*.5+.5; float sh=0.; float nl=max(dot(N,L),0.); float bi=.0006+.0015*(1.-nl); for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++) sh+=step(s.z-bi,texture(Sh,s.xy+vec2(i,j)/4096.*1.2).r); sh/=25.; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) sh=1.;
 float up=N.z*.5+.5; vec3 am=mix(vec3(.30,.25,.19),vec3(.52,.58,.68),up)*.85; vec3 V=normalize(E-P); float sp=pow(max(dot(N,normalize(L+V)),0.),40.)*.10*sh*dot(car,vec3(1./3.));
 vec3 r=c*(am+vec3(3.0,2.65,2.2)*nl*sh)+sp; r=r*.80; r=(r*(2.51*r*.55+.03))/(r*(2.43*r*.55+.59)+.14); o=vec4(pow(clamp(r,0,1),vec3(1/2.2)),1);}'''
def _bak(e, t):
    f = (t - e).normalized(); s = f.cross(Vector((0, 0, 1))); s = (s if s.length > 1e-6 else Vector((1, 0, 0))).normalized(); u = s.cross(f)
    return np.array([[*s, -s.dot(e)], [*u, -u.dot(e)], [*(-f), f.dot(e)], [0, 0, 0, 1]], 'f')
def ucgenle(m):
    G = {}
    for part, F in m.parts.items():
        for fi, (Q, mat, uv, ton) in enumerate(F):
            n, t = m.ozel.get((part, fi), (None, None))
            for i in range(1, len(Q) - 1): G.setdefault(mat, []).append((Q[0], Q[i], Q[i + 1], uv[0], uv[i], uv[i + 1], ton, n and (n[0], n[i], n[i + 1]), t and (t[0], t[i], t[i + 1])))
    return G
def say(kur):
    r = []
    for l in range(3): m = M(l); kur(m); r.append(sum(len(Q) - 2 for F in m.parts.values() for Q, *_ in F))
    return r
def zemin_ag(z, kot=None):
    """Önizleme zemini, köşe başına (x, y, z, nx, ny, nz). kot: None/0 düz z = 0; sayı: düz zemin kotu; [(y, z), ...]: Y boyunca eğim profili (uçlarda düz sürer)."""
    Y = [(-z, kot or 0.), (z, kot or 0.)] if not isinstance(kot, (list, tuple)) else [(-z, kot[0][1]), *[tuple(q) for q in kot], (z, kot[-1][1])]; V = []
    for (a, p), (b, q) in zip(Y, Y[1:]):
        if b <= a: continue
        n = Vector((0, p - q, b - a)).normalized(); A, B, C, E = (-z, a, p - .012), (z, a, p - .012), (z, b, q - .012), (-z, b, q - .012); V += [[*v, *n] for v in (A, B, C, A, C, E)]
    return V

def ciz(kur, cikti, ozel=None, sec=None, lod=0, w=840, h=560, k=2, aci=40, seed=1, zemin_kot=None):
    t0 = time.time(); m = M(lod, seed=seed); kur(m); G = ucgenle(m); ctx = moderngl.create_standalone_context(backend='egl'); pr = ctx.program(vertex_shader=VS, fragment_shader=FS); ds = ctx.program(vertex_shader='#version 330\nin vec3 p; uniform mat4 VP; void main(){gl_Position=VP*vec4(p,1);}', fragment_shader='#version 330\nvoid main(){}'); da = ctx.program(vertex_shader='#version 330\nin vec3 p; in vec2 uv; out vec2 U; uniform mat4 VP; void main(){U=uv;gl_Position=VP*vec4(p,1);}', fragment_shader='#version 330\nin vec2 U; uniform sampler2D C; void main(){if(texture(C,U).a<.5) discard;}')
    P = np.array([[*a] for T in G.values() for t in T for a in t[:3]], 'f'); N = np.cross(P[1::3] - P[::3], P[2::3] - P[::3]); A = np.linalg.norm(N, axis=1); N /= np.maximum(A, 1e-9)[:, None]
    key = np.unique(np.round(P, 3), axis=0, return_inverse=True)[1].ravel(); od = np.argsort(key, kind='stable'); VN = np.repeat(N, 3, 0).copy(); FN = VN.copy(); W = np.repeat(np.minimum(A, 1), 3); cs = math.cos(math.radians(aci)); br = np.flatnonzero(np.diff(key[od])) + 1
    for g in np.split(od, br):
        if len(g) > 1: d = FN[g] @ FN[g].T > cs; VN[g] = (d * W[g][None]) @ FN[g] + FN[g] * 1e-6
    VN /= np.maximum(np.linalg.norm(VN, axis=1), 1e-9)[:, None]; lo, hi = Vector(P.min(0)), Vector(P.max(0)); R = (hi - lo).length / 2; c = (lo + hi) / 2
    if m.ozel:
        for i, t in enumerate(t for T in G.values() for t in T):
            if t[7]: VN[i * 3:i * 3 + 3] = [tuple(q) for q in t[7]]
    U = np.array([[*q] for T in G.values() for t in T for q in t[3:6]], 'f'); T_ = np.array([u if isinstance(u, tuple) else (u, u, u) for T in G.values() for t in T for q in range(3) for u in (t[8][q] if t[8] else t[6],)], 'f'); s = 0; B = []
    for mat, T in G.items():
        ad, kw = m.over.get(mat, (mat, {})); kw = dict(kw); kw.pop('rough', 0); iki = kw.pop('iki_yuz', False); kw.pop('px', 0); car = tuple(dokular.rgb(kw.pop('carpan', None) or '#FFFFFF') ** 2.2); d = dokular.uret(ad, size=1024, **kw); n = len(T) * 3; u = U[s:s + n].copy()
        if d['tile']: u /= np.array(d['tile'], 'f')
        vb = ctx.buffer(np.hstack([P[s:s + n], VN[s:s + n], u, T_[s:s + n]]).astype('f').tobytes()); tx = []
        for q in ('renk', 'normal'): im = (Image.open(d[q]) if d[q] else Image.new('RGB', (4, 4), (128, 128, 255))).convert('RGBA').transpose(Image.FLIP_TOP_BOTTOM); t = ctx.texture(im.size, 4, im.tobytes()); t.build_mipmaps(); t.anisotropy = 8; t.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR); tx.append(t)
        B.append((ctx.vertex_array(pr, [(vb, '3f 3f 2f 3f', 'p', 'n', 'uv', 'ton')]), ctx.vertex_array(da, [(vb, '3f 12x 2f 12x', 'p', 'uv')]) if d.get('alfa') else ctx.vertex_array(ds, [(vb, '3f 32x', 'p')]), tx, d['nguc'], iki, car)); s += n
    z = R * 12 + 30; gv = np.array([[*v, 0, 0, 1, 1, 1] for v in zemin_ag(z, zemin_kot)], 'f'); gb = ctx.vertex_array(pr, [(ctx.buffer(gv.tobytes()), '3f 3f 2f 3f', 'p', 'n', 'uv', 'ton')])
    el, az = math.radians(38), math.radians(-42); L = Vector((math.cos(el) * math.sin(az), -math.cos(el) * math.cos(az), math.sin(el))); Q = R * 1.02
    sv = _bak(c + L * R * 3, c); O = np.diag([1 / Q, 1 / Q, -1 / (R * 4), 1]).astype('f'); O[2, 3] = -1.0 * (R * 3) / (R * 4) - 0; O[2, 3] = -(R * 5 + R) / (R * 4) * .5 ; O = np.array([[1 / Q, 0, 0, 0], [0, 1 / Q, 0, 0], [0, 0, -2 / (6 * R - .5 * R), -(6 * R + .5 * R) / (6 * R - .5 * R)], [0, 0, 0, 1]], 'f'); SP = O @ sv
    st = ctx.depth_texture((4096, 4096)); st.compare_func = ''; st.repeat_x = st.repeat_y = False; sf = ctx.framebuffer(depth_attachment=st); sf.use(); ctx.enable(moderngl.DEPTH_TEST); sf.clear(); ds['VP'].write(SP.T.tobytes()); da['VP'].write(SP.T.tobytes()); da['C'].value = 0
    for _, v, tx, *_ in B: tx[0].use(0); v.render()
    V = gorusler(lo, hi, ozel, w / h); V = {a: v for a, v in V.items() if not sec or a in sec}; ims = []; ss = 2; col = ctx.simple_framebuffer((w * ss, h * ss))
    for ad, (e, t, mm) in V.items():
        e, t = Vector(e), Vector(t); ne, fa = max(.05, (e - c).length * .005), (e - c).length + R * 14 + 60; f = mm / 18; a = w / h; PJ = np.array([[f, 0, 0, 0], [0, f * a, 0, 0], [0, 0, (fa + ne) / (ne - fa), 2 * fa * ne / (ne - fa)], [0, 0, -1, 0]], 'f'); VP = PJ @ _bak(e, t)
        col.use(); col.clear(.70, .76, .80, 1.); pr['VP'].write(VP.T.tobytes()); pr['SP'].write(SP.T.tobytes()); pr['L'].value = tuple(L); pr['E'].value = tuple(e); pr['C'].value = 0; pr['Nm'].value = 1; pr['Sh'].value = 2; st.use(2); pr['zr'].value = (.36, .325, .245); pr['car'].value = (1, 1, 1)
        ctx.disable(moderngl.CULL_FACE); pr['zemin'].value = 1; gb.render(); pr['zemin'].value = 0
        for v, _, tx, ng, iki, car in B:
            (ctx.disable if iki else ctx.enable)(moderngl.CULL_FACE); tx[0].use(0); tx[1].use(1); pr['ng'].value = float(ng); pr['car'].value = car; v.render()
        ims.append((ad, Image.frombytes('RGB', col.size, col.read(components=3)).transpose(Image.FLIP_TOP_BOTTOM).resize((w, h), Image.LANCZOS)))
    k = min(k, len(ims)); S = Image.new('RGB', (w * k, h * ((len(ims) + k - 1) // k))); d = ImageDraw.Draw(S)
    for i, (ad, q) in enumerate(ims): S.paste(q, (i % k * w, i // k * h)); d.text((i % k * w + 6, i // k * h + 4), ad, fill=(0, 0, 0))
    Path(cikti).parent.mkdir(exist_ok=True, parents=True); S.save(cikti, quality=88); ctx.release()
    print('hizli', Path(cikti).parent.parent.name, 'ucgen', len(P) // 3, 'boyut', [round(x, 2) for x in hi - lo], 'taban', round(lo.z, 2), 'malzeme', len(G), round(time.time() - t0, 1), 'sn', flush=True)
