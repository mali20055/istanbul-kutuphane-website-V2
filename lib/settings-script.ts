export const SETTINGS_KEY = 'kitaplik-ayarlar';

/** İlk boyamadan önce çalışan satır içi betik (yanıp sönme yok). */
export const THEME_SCRIPT = `(function(){try{var s=JSON.parse(localStorage.getItem('${SETTINGS_KEY}')||'{}');var t=s.theme||'dark';var d=t==='system'?matchMedia('(prefers-color-scheme: dark)').matches:t==='dark';var e=document.documentElement;e.dataset.theme=d?'dark':'light';if(s.reduceMotion)e.dataset.motion='reduce';}catch(_){document.documentElement.dataset.theme='dark'}})();`;
