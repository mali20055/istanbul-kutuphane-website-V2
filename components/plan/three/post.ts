// Son işlem (K-33), yalnız Yüksek seviyede: ortam kapanması (GTAO), animasyonda parlama, yakından bakışta
// alan derinliği. Çoklu örneklemeli hedefle kenarlar yumuşak; ton eşleme OutputPass'ta.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export type Post = {
  render: () => void;
  setSize: (w: number, h: number, dpr: number) => void;
  /** Parlama (animasyonlarda). */
  bloom: (on: boolean) => void;
  /** Alan derinliği: odak mesafesi (m) ya da kapalı. */
  focus: (dist: number | null) => void;
  dispose: () => void;
};

type GBufferHack = { _overrideVisibility: () => void; _visibilityCache: THREE.Object3D[] };

/** Derinlik tamponuna girmemesi gerekenler: saydam yüzeyler (duvar camı, seçim, parıltılar), etiketler, sırt resimleri. */
function hideNonSolid(scene: THREE.Scene, into: THREE.Object3D[]) {
  scene.traverse((o) => {
    if (!o.visible) return;
    const m = (o as THREE.Mesh).material as THREE.Material | undefined;
    if ((o as THREE.Sprite).isSprite || o.userData.noAO || (m && !Array.isArray(m) && m.transparent)) {
      o.visible = false;
      into.push(o);
    }
  });
}

export function makePost(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera): Post {
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: Math.min(4, renderer.capabilities.maxSamples) });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));

  const gtao = new GTAOPass(scene, camera, 1, 1);
  gtao.updateGtaoMaterial({ radius: 0.22, distanceExponent: 1.6, thickness: 1.2, scale: 1, samples: 16, distanceFallOff: 1, screenSpaceRadius: false });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
  gtao.blendIntensity = 0.85;
  const hack = gtao as unknown as GBufferHack;
  const base = hack._overrideVisibility.bind(gtao);
  hack._overrideVisibility = () => {
    base();
    hideNonSolid(scene, hack._visibilityCache);
  };
  composer.addPass(gtao);

  const bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.45, 0.5, 0.82);
  bloomPass.enabled = false;
  composer.addPass(bloomPass);

  const bokeh = new BokehPass(scene, camera, { focus: 1, aperture: 0.0022, maxblur: 0.0055 });
  bokeh.enabled = false;
  // Alan derinliği de kendi derinlik çizimini yapar: önde duran duvar camı odağı bozmasın.
  const bokehRender = bokeh.render.bind(bokeh);
  bokeh.render = (...args: Parameters<BokehPass['render']>) => {
    const hidden: THREE.Object3D[] = [];
    hideNonSolid(scene, hidden);
    try {
      bokehRender(...args);
    } finally {
      for (const o of hidden) o.visible = true;
    }
  };
  composer.addPass(bokeh);
  composer.addPass(new OutputPass());

  return {
    render: () => composer.render(),
    setSize: (w, h, dpr) => {
      composer.setPixelRatio(dpr);
      composer.setSize(w, h);
      gtao.setSize(Math.round(w * dpr), Math.round(h * dpr));
      bloomPass.setSize(Math.round((w * dpr) / 2), Math.round((h * dpr) / 2));
    },
    bloom: (on) => (bloomPass.enabled = on),
    focus: (d) => {
      bokeh.enabled = d != null;
      if (d != null) (bokeh.uniforms as Record<string, THREE.IUniform>).focus.value = d;
    },
    dispose: () => {
      composer.dispose();
      gtao.dispose();
      bloomPass.dispose();
      bokeh.dispose();
      target.dispose();
    },
  };
}
