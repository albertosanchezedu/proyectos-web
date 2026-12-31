/* Pantalla completa, igual en la portada y en los casos. Al cambiar de página el navegador la quita: por eso, con ella puesta, la portada no se va, sino que abre el caso
   en un marco que ocupa toda la pantalla (abre). El que está a pantalla completa es siempre el documento de fuera (doc). En iPhone no existe. */
window.GRANDE = (() => {
  let w = window; try { if (w.frameElement?.id === 'dualGrande') w = w.parent; } catch { /* dentro de otra web */ }
  const doc = w.document, raiz = doc.documentElement, dentro = w !== window, K = 'dualito:grande', UA = navigator.userAgent;
  /* el iPad dice ser un Mac: se le reconoce por los dedos */
  const APPLE = /iP(hone|od|ad)/.test(UA) || /Macintosh/.test(UA) && navigator.maxTouchPoints > 1;
  const si = () => !!(doc.fullscreenElement || doc.webkitFullscreenElement);
  const admite = () => !APPLE && !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled) && !!(raiz.requestFullscreen || raiz.webkitRequestFullscreen);
  const apunta = (v) => { try { sessionStorage.setItem(K, v ? '1' : '0'); } catch { /* sin memoria */ } };
  const dijoNo = () => { try { return sessionStorage.getItem(K) === '0'; } catch { return false; } };
  /* espera a que la pantalla deje de cambiar de medida */
  const quieta = () => new Promise((f) => { let u = 0, t = 0; const L = () => innerWidth + 'x' + innerHeight; let a = L(); (function v() { const b = L(); b === a ? u++ : (u = 0, a = b); u > 5 || ++t > 60 ? f() : setTimeout(v, 40); })(); });
  const pone = async () => { try { await (raiz.requestFullscreen ? raiz.requestFullscreen({ navigationUI: 'hide' }) : raiz.webkitRequestFullscreen()); } catch { /* el navegador no deja */ } await new Promise((r) => setTimeout(r, 120)); await quieta(); };
  const quita = async () => { try { await (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc); } catch { /* ya estaba fuera */ } };
  /* en grande, en un móvil, lo de arriba se aparta de la cámara: clase «grande» y --camara (cristal.css). El marco no sabe cuánto mide: se lo dice el de fuera */
  const pinta = () => { const h = document.documentElement; h.classList.toggle('grande', si() && matchMedia('(pointer:coarse)').matches); if (!dentro) return;
    const m = doc.createElement('i'); m.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top,0px)'; doc.body.append(m); h.style.setProperty('--camara', w.getComputedStyle(m).paddingTop); m.remove(); };
  ['fullscreenchange', 'webkitfullscreenchange', 'resize'].forEach((ev) => { doc.addEventListener(ev, pinta); if (ev === 'resize') addEventListener(ev, pinta); }); if (dentro) pinta();
  /* ir a otra página sin perderla. «Atrás» del navegador cierra el marco y vuelve a la portada */
  const abre = (url) => { if (dentro || !si()) { location.href = url; return; } const f = document.createElement('iframe'); f.id = 'dualGrande'; f.title = document.title; f.allow = 'fullscreen; autoplay; clipboard-write'; f.src = url; f.style.cssText = 'position:fixed;inset:0;z-index:999;width:100%;height:100%;border:0;background:#17151c';
    history.pushState({ dualGrande: 1 }, ''); document.body.append(f); f.addEventListener('load', () => f.contentWindow.focus()); addEventListener('popstate', () => location.reload(), { once: true }); };
  return { si, admite, dijoNo, apunta, pone, quita, abre };
})();
