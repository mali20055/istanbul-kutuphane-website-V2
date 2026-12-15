'use client';
// GSAP ve eklentileri tek yerde kaydedilir (hepsi 3.13'ten beri ücretsiz paketin içinde).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import { Observer } from 'gsap/Observer';
import { Flip } from 'gsap/Flip';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

let ready = false;

export function setupGsap() {
  if (ready || typeof window === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, DrawSVGPlugin, SplitText, CustomEase, Observer, Flip, MotionPathPlugin);
  // Kamera: ağır kalkış, uzun süzülüş, yumuşak iniş. Perde: çizgiler ve geçişler.
  CustomEase.create('kamera', 'M0,0 C0.45,0 0.2,1 1,1');
  CustomEase.create('perde', 'M0,0 C0.55,0.04 0.22,1 1,1');
  ScrollTrigger.config({ ignoreMobileResize: true });
  ready = true;
}

export { gsap, ScrollTrigger, SplitText, Observer, Flip };
