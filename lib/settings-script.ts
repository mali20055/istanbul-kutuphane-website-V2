import { INTRO_ROUTES, ceremonyFlag } from './motion/intro';

export const SETTINGS_KEY = 'kitaplik-ayarlar';

/**
 * İlk boyamadan önce çalışan satır içi betik (yanıp sönme yok): tema, hareket tercihi ve bu ilk yüklemede
 * açılış töreni oynayacak mı (lib/motion/intro.ts). Tören kararı ayrı try içinde: depolama kapalıysa tema bozulmasın.
 */
export const THEME_SCRIPT = `(function(){var e=document.documentElement,s={};try{s=JSON.parse(localStorage.getItem('${SETTINGS_KEY}')||'{}')||{};var t=s.theme||'dark';var d=t==='system'?matchMedia('(prefers-color-scheme: dark)').matches:t==='dark';e.dataset.theme=d?'dark':'light';if(s.reduceMotion)e.dataset.motion='reduce';}catch(_){e.dataset.theme='dark'}try{var k=${JSON.stringify(INTRO_ROUTES)}[location.pathname];if(k&&!s.reduceMotion&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var f='${ceremonyFlag('')}'+k;if(!sessionStorage.getItem(f)){sessionStorage.setItem(f,'1');e.dataset.intro=k;}}}catch(_){}})();`;
