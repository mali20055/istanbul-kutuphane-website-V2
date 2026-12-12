'use client';
// Ebru (MOTION.md İmza 1): giriş kapısının arka planında çok yavaş akan mermerleme. Çıplak WebGL,
// kütüphane yok. Düşük çözünürlükte çizilip büyütülür (ebru zaten yumuşaktır), 30 fps, sekme
// gizliyken durur. Azaltılmış harekette ve düşük güçte tek kare çizilir. WebGL yoksa CSS zemini kalır.
import { useEffect, useRef } from 'react';
import { isLowPower, useReducedMotion } from '@/lib/motion';

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 r;uniform float t;uniform float light;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1.,0.)),u.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r.y*.62;
  float T=t*.6;
  vec2 q=vec2(fbm(uv*1.3+vec2(0.,T*.020)),fbm(uv*1.3+vec2(5.2,1.3)-T*.016));
  vec2 w=vec2(fbm(uv*1.5+3.6*q+vec2(1.7,9.2)+T*.028),fbm(uv*1.5+3.6*q+vec2(8.3,2.8)-T*.022));
  float f=fbm(uv*1.1+3.8*w);
  float s=sin((f*6.+w.x*3.5)*3.14159);
  float vein=smoothstep(.78,1.,abs(s));
  float fine=smoothstep(.9,1.,abs(sin((f*13.+q.y*4.)*3.14159)));
  vec3 base=mix(vec3(.071,.047,.029),vec3(.96,.93,.87),light);
  vec3 deep=mix(vec3(.17,.105,.06),vec3(.88,.82,.71),light);
  vec3 gold=mix(vec3(.85,.66,.27),vec3(.62,.45,.12),light);
  vec3 lapis=mix(vec3(.25,.43,.64),vec3(.16,.33,.52),light);
  vec3 coral=mix(vec3(.55,.20,.15),vec3(.62,.22,.15),light);
  vec3 c=mix(base,deep,smoothstep(.2,.9,f));
  c=mix(c,coral,.16*smoothstep(.55,.95,w.x));
  c=mix(c,gold,vein*.62*smoothstep(.25,.8,w.y));
  c=mix(c,lapis,vein*.45*smoothstep(.45,.95,q.x));
  c=mix(c,gold,fine*.14);
  gl_FragColor=vec4(c,1.);
}`;

export function Ebru({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    // Tuval her takmada yeniden yaratılır: kaybedilmiş (loseContext) bir bağlam yeniden kullanılmaz.
    const canvas = document.createElement('canvas');
    canvas.className = 'ebru-canvas';
    host.appendChild(canvas);
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!gl) {
      canvas.remove();
      return;
    }
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      canvas.remove();
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, 'r');
    const uT = gl.getUniformLocation(prog, 't');
    const uL = gl.getUniformLocation(prog, 'light');

    const scale = 0.5; // düşük çözünürlük: ebru yumuşak, GPU rahat
    const resize = () => {
      const w = Math.max(1, Math.round(canvas.clientWidth * scale));
      const h = Math.max(1, Math.round(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    const t0 = performance.now() - 40_000 * Math.random();
    const draw = (now: number) => {
      resize();
      gl.uniform2f(uR, canvas.width, canvas.height);
      gl.uniform1f(uT, (now - t0) / 1000);
      gl.uniform1f(uL, document.documentElement.dataset.theme === 'light' ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const still = reduced || isLowPower();
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden || now - last < 33) return;
      last = now;
      draw(now);
    };
    if (still) draw(performance.now());
    else raf = requestAnimationFrame(loop);
    canvas.dataset.ready = '1';
    const onResize = () => still && draw(performance.now());
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    };
  }, [reduced]);

  return <div ref={ref} aria-hidden className={`ebru ${className}`} />;
}
