'use client';
// GSAP ve eklentileri tek yerde kaydedilir (hepsi 3.13'ten beri ücretsiz paketin içinde).
import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { CustomEase } from 'gsap/CustomEase';
import { Observer } from 'gsap/Observer';
import { Flip } from 'gsap/Flip';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

let ready = false;
let matrix = false;

export function setupGsap() {
  if (ready || typeof window === 'undefined') return;
  gsap.registerPlugin(ScrollToPlugin, DrawSVGPlugin, CustomEase, Observer);
  // Kamera: ağır kalkış, uzun süzülüş, yumuşak iniş. Perde: çizgiler ve geçişler.
  CustomEase.create('kamera', 'M0,0 C0.45,0 0.2,1 1,1');
  CustomEase.create('perde', 'M0,0 C0.55,0.04 0.22,1 1,1');
  ready = true;
}

/**
 * Flip ve MotionPath, kayıt olurken sayfaya deneme öğesi koyup ölçüm yapar (zorunlu yerleşim). Açılışta
 * değil, ilk kullanıldıkları an kaydedilir (K-39): sayfa ilk yüklenirken bütün belge yeniden ölçülmesin.
 */
export function setupGsapMatrix() {
  setupGsap();
  if (matrix || typeof window === 'undefined') return;
  gsap.registerPlugin(Flip, MotionPathPlugin);
  matrix = true;
}

export { gsap, Observer, Flip };
