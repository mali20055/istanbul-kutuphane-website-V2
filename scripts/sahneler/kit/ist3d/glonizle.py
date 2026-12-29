"""Dışa aktarılmış GLB'yi yeniden açıp OpenGL (EGL) ile önizleme çeker: doku, normal, köşe rengi, gölge, arka yüz ayıklama. Model başına saniyeler."""
import math
from pathlib import Path
import bpy, moderngl, numpy as np
from PIL import Image, ImageDraw
from mathutils import Vector
from . import uretim as U
from .hizli import _bak, zemin_ag
VS = '''#version 330
in vec3 p; in vec3 n; in vec2 uv; in vec3 ton; uniform mat4 VP; uniform mat4 SP; out vec3 P; out vec3 Nn; out vec2 T; out vec4 S; out vec3 K;
void main(){P=p;Nn=n;T=uv;K=ton;S=SP*vec4(p,1);gl_Position=VP*vec4(p,1);}'''
FS = '''#version 330
in vec3 P; in vec3 Nn; in vec2 T; in vec4 S; in vec3 K; uniform vec3 car; uniform sampler2D C; uniform sampler2D Nm; uniform sampler2D Sh; uniform vec3 L; uniform vec3 E; uniform float ng; uniform float rough; uniform float metal; uniform int zemin; uniform vec3 zr; uniform float sis; out vec4 o;
void main(){vec3 N=normalize(Nn); if(!gl_FrontFacing) N=-N; vec4 tx=texture(C,T); if(zemin==0&&tx.a<.5) discard; vec3 c=zemin==1?zr:pow(tx.rgb,vec3(2.2))*K*car;
 if(zemin==0&&ng>0.){vec3 a=dFdx(P),b=dFdy(P);vec2 s=dFdx(T),t=dFdy(T);float d=s.x*t.y-t.x*s.y; if(abs(d)>1e-14){vec3 tt=(a*t.y-b*s.y)*sign(d);tt=normalize(tt-N*dot(N,tt)+1e-9);vec3 bb=cross(N,tt);vec3 m=texture(Nm,T).rgb*2.-1.;m.xy*=ng;N=normalize(tt*m.x+bb*m.y+N*m.z);}}
 vec3 s=S.xyz/S.w*.5+.5; float sh=0.; float nl=max(dot(N,L),0.); float bi=.0005+.0012*(1.-nl); for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++) sh+=step(s.z-bi,texture(Sh,s.xy+vec2(i,j)/4096.).r); sh/=25.; if(any(lessThan(s.xy,vec2(0)))||any(greaterThan(s.xy,vec2(1)))) sh=1.;
 float up=N.z*.5+.5; vec3 am=mix(vec3(.34,.28,.21),vec3(.50,.57,.68),up)*.80; vec3 V=normalize(E-P); vec3 H=normalize(L+V); float g=mix(90.,8.,rough); float sp=pow(max(dot(N,H),0.),g)*mix(.35,.02,rough)*sh; float fr=pow(1.-max(dot(N,V),0.),4.)*(1.-rough)*.35;
 vec3 r=c*(am+vec3(3.05,2.68,2.20)*nl*sh)+mix(vec3(1),c*2.5,metal)*sp*2.+vec3(.6,.7,.8)*fr; r*=1.0; r=(r*(2.51*r*.55+.03))/(r*(2.43*r*.55+.59)+.14); r=pow(clamp(r,0,1),vec3(1/2.2));
 if(zemin==1){float f=clamp((length(P-E)-sis)/(sis*5.),0.,1.);r=mix(r,vec3(.78,.81,.82),f*f*(3.-2.*f));} o=vec4(r,1);}'''

def oku(glb):
    """GLB → malzeme başına (köşe dizisi n×11, renk görseli, normal görseli, pürüz, metal, çift yüz)."""
    U.temizle(); obs = [o for o in U.ice(glb) if o.type == 'MESH']; G = {}
    for o in obs:
        me = o.data; me.calc_loop_triangles(); nt = len(me.loop_triangles)
        if not nt: continue
        def al(k, src, dim, tip='f'): a = np.zeros(len(src) * dim, tip); src.foreach_get(k, a); return a.reshape(-1, dim) if dim > 1 else a
        L = al('loops', me.loop_triangles, 3, 'i').ravel(); mi = np.repeat(al('material_index', me.loop_triangles, 1, 'i'), 3); vi = al('vertex_index', me.loops, 1, 'i'); co = al('co', me.vertices, 3); n = al('vector', me.corner_normals, 3)
        uv = al('uv', me.uv_layers[0].data, 2) if me.uv_layers else np.zeros((len(vi), 2), 'f'); ca = me.color_attributes[0] if len(me.color_attributes) else None
        col = al('color', ca.data, 4)[:, :3] if ca else np.ones((len(vi), 3), 'f')
        if ca and ca.domain == 'POINT': col = col[vi]
        W = np.array(o.matrix_world, 'f'); P = co[vi] @ W[:3, :3].T + W[:3, 3]; A = np.hstack([P, n @ W[:3, :3].T, uv, col]).astype('f')[L]
        for i, mt in enumerate(me.materials):
            s = mi == i
            if s.any(): G.setdefault(mt.name if mt else '', [mt, []])[1].append(A[s])
    out = []
    for mt, A in G.values():
        c = n = None; ro, me_, iki = .9, 0., False; car = (1., 1., 1.); alfa = False
        if mt and mt.use_nodes:
            iki = not mt.use_backface_culling; b = next((x for x in mt.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'), None)
            for x in mt.node_tree.nodes:
                if x.type == 'TEX_IMAGE' and x.image: 
                    if x.image.colorspace_settings.name == 'Non-Color': n = x.image if any(l.to_node.type == 'NORMAL_MAP' for l in x.outputs[0].links) else n
                    else: c = x.image
            for x in mt.node_tree.nodes:      # baseColorFactor çarpanı (yaprak rengi) ve alfa kesme
                if x.type == 'MIX' and x.data_type == 'RGBA' and x.blend_type == 'MULTIPLY' and x.outputs[2].links and x.outputs[2].links[0].to_node == b: car = next((tuple(q.default_value)[:3] for q in (x.inputs[7], x.inputs[6]) if not q.links), car)
            alfa = bool(b and b.inputs['Alpha'].links)
            if b: ro, me_ = b.inputs['Roughness'].default_value, b.inputs['Metallic'].default_value; duz = tuple(b.inputs['Base Color'].default_value)[:3]
        def pil(im, k=3):
            a = np.zeros(im.size[0] * im.size[1] * 4, 'f'); im.pixels.foreach_get(a); return Image.fromarray((np.clip(a.reshape(im.size[1], im.size[0], 4)[..., :k], 0, 1) * 255 + .5).astype('uint8'))
        out.append((np.vstack(A), pil(c, 4 if alfa else 3) if c else Image.new('RGB', (4, 4), tuple(int(255 * v ** (1 / 2.2)) for v in duz)), pil(n) if n else None, ro, me_, iki, car))
    return out

def cek(G, V, w, h, kutu=None, zemin=(.36, .325, .245), ss=2, zemin_kot=None):
    """V: {ad: (kamera, hedef, mm)} ya da (lo, hi) → görüş üreten işlev. {ad: PIL} döndürür."""
    P = np.vstack([g[0][:, :3] for g in G]); lo, hi = Vector(P.min(0)), Vector(P.max(0)); R = (hi - lo).length / 2; c = (lo + hi) / 2; V = V(lo, hi) if callable(V) else V
    ctx = moderngl.create_standalone_context(backend='egl'); pr = ctx.program(vertex_shader=VS, fragment_shader=FS); ds = ctx.program(vertex_shader='#version 330\nin vec3 p; uniform mat4 VP; void main(){gl_Position=VP*vec4(p,1);}', fragment_shader='#version 330\nvoid main(){}'); da = ctx.program(vertex_shader='#version 330\nin vec3 p; in vec2 uv; out vec2 U; uniform mat4 VP; void main(){U=uv;gl_Position=VP*vec4(p,1);}', fragment_shader='#version 330\nin vec2 U; uniform sampler2D C; void main(){if(texture(C,U).a<.5) discard;}'); B = []
    def dok(im): t = ctx.texture(im.size, len(im.getbands()), im.tobytes(), alignment=1); t.build_mipmaps(); t.anisotropy = 16; t.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR); return t
    for A, a, n, ro, me, iki, car in G:
        vb = ctx.buffer(A.tobytes()); B.append((ctx.vertex_array(pr, [(vb, '3f 3f 2f 3f', 'p', 'n', 'uv', 'ton')]), ctx.vertex_array(da, [(vb, '3f 12x 2f 12x', 'p', 'uv')]) if a.mode == 'RGBA' else ctx.vertex_array(ds, [(vb, '3f 32x', 'p')]), dok(a), dok(n) if n else None, ro, me, iki, car))
    z = R * 60 + 80; gb = ctx.vertex_array(pr, [(ctx.buffer(np.array([[*v, 0, 0, 1, 1, 1] for v in zemin_ag(z, zemin_kot)], 'f').tobytes()), '3f 3f 2f 3f', 'p', 'n', 'uv', 'ton')])
    el, az = math.radians(38), math.radians(-42); L = Vector((math.cos(el) * math.sin(az), -math.cos(el) * math.cos(az), math.sin(el))); Q = R * 1.02; O = np.array([[1 / Q, 0, 0, 0], [0, 1 / Q, 0, 0], [0, 0, -2 / (5.5 * R), -(6.5 * R) / (5.5 * R)], [0, 0, 0, 1]], 'f'); SP = O @ _bak(c + L * R * 3, c)
    st = ctx.depth_texture((4096, 4096)); st.compare_func = ''; st.repeat_x = st.repeat_y = False; sf = ctx.framebuffer(depth_attachment=st); sf.use(); ctx.enable(moderngl.DEPTH_TEST); sf.clear(); ds['VP'].write(SP.T.astype('f').tobytes()); da['VP'].write(SP.T.astype('f').tobytes()); da['C'].value = 0
    for b in B: b[2].use(0); b[1].render()
    out = {}; col = ctx.simple_framebuffer((w * ss, h * ss))
    def yaz(k, v):
        if k in pr: pr[k].value = v
    for ad, (e, t, mm) in V.items():
        e, t = Vector(e), Vector(t); d = (e - c).length; ne, fa = max(.05, (d - R) * .3), d + R * 60 + 200; f = mm / 18; a = w / h
        fx, fy = (f, f * a) if a >= 1 else (f / a, f); PJ = np.array([[fx, 0, 0, 0], [0, fy, 0, 0], [0, 0, (fa + ne) / (ne - fa), 2 * fa * ne / (ne - fa)], [0, 0, -1, 0]], 'f'); VP = PJ @ _bak(e, t)
        col.use(); col.clear(.78, .81, .82, 1.); pr['VP'].write(VP.T.astype('f').tobytes()); pr['SP'].write(SP.T.astype('f').tobytes()); yaz('L', tuple(L)); yaz('E', tuple(e)); yaz('C', 0); yaz('Nm', 1); yaz('Sh', 2); st.use(2); yaz('zr', zemin); yaz('sis', d + R * 1.5); yaz('rough', 1.); yaz('metal', 0.); yaz('ng', 0.); yaz('car', (1., 1., 1.))
        ctx.disable(moderngl.CULL_FACE); yaz('zemin', 1); gb.render(); yaz('zemin', 0)
        for va, _, tc, tn, ro, me, iki, car in B:
            (ctx.disable if iki else ctx.enable)(moderngl.CULL_FACE); tc.use(0); (tn or tc).use(1); yaz('ng', 1. if tn else 0.); yaz('rough', float(ro)); yaz('metal', float(me)); yaz('car', car); va.render()
        out[ad] = Image.frombytes('RGB', col.size, col.read(components=3, alignment=1)).transpose(Image.FLIP_TOP_BOTTOM).resize((w, h), Image.LANCZOS)
    ctx.release(); return out

def oturt(P, k, t, mm, oran, pay=1.07):
    """Bakış yönünü ve odağı koruyup kamerayı bütün köşeler kadraja tam sığacak biçimde yerleştirir."""
    y = np.array((Vector(t) - Vector(k)).normalized()); r = np.cross(y, (0, 0, 1.)); r /= np.linalg.norm(r); u = np.cross(r, y)
    w = 18 / mm / pay; h = w / oran
    if oran < 1: h = 18 / mm / pay; w = h * oran
    a, b, c = P @ r, P @ u, P @ y; x0, x1, y0, y1 = (a / w - c).max(), (-a / w - c).max(), (b / h - c).max(), (-b / h - c).max()
    d = max((x0 + x1) / 2, (y0 + y1) / 2); e = r * (w * (x0 - x1) / 2) + u * (h * (y0 - y1) / 2) - y * d
    return Vector(e), Vector(e + y * 10), mm

def onizle(lodlar, cikti, ozel=None, sec=None, w=1280, h=800, zemin_kot=None):
    """lodlar: [(ad, yol, üçgen)]. onizleme/ altına genel, arka, sokak, özel görüşler ve lod.jpg yazar."""
    cikti = Path(cikti); cikti.mkdir(parents=True, exist_ok=True); G = [oku(f) for _, f, _ in lodlar]; P = np.vstack([g[0][:, :3] for g in G[0]]); s = P.max(0) - P.min(0)
    if s[2] > 1.25 * max(s[0], s[1]): w, h = 800, 1120
    N = P[::max(1, len(P) // 60000)].astype('f8'); N = np.vstack([N, P[P[:, 2].argsort()[-50:]]])
    V = lambda lo, hi: {k: oturt(N, *v, w / h) if k in ('genel', 'arka') else v for k, v in U.gorusler(lo, hi, ozel, w / h).items() if not sec or k in sec}
    for ad, im in cek(G[0], V, w, h, zemin_kot=zemin_kot).items(): im.save(cikti / f'{ad}.jpg', quality=88)
    im = Image.new('RGB', (640 * len(G), 556), (30, 30, 30)); d = ImageDraw.Draw(im); ft = U._font(20); lo, hi = Vector(P.min(0)), Vector(P.max(0)); gn = {'genel': oturt(N, *U.gorusler(lo, hi, None, 640 / 520)['genel'], 640 / 520)}
    for i, (g, (ad, _, n)) in enumerate(zip(G, lodlar)): im.paste(cek(g, gn, 640, 520, zemin_kot=zemin_kot)['genel'], (i * 640, 0)); d.text((i * 640 + 14, 526), f'{ad} · {n:,} üçgen'.replace(',', '.'), font=ft, fill=(235, 230, 220))
    im.save(cikti / 'lod.jpg', quality=88)
