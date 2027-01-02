/* Pantalla completa, igual en la portada y en los casos. Al cambiar de página el navegador la quita: por eso, con ella puesta, la portada no se va, sino que abre el caso
   en un marco que ocupa toda la pantalla (abre). El que está a pantalla completa es siempre el documento de fuera (doc). En iPhone no existe. */
window.GRANDE = (() => {
  let w = window; try { if (w.frameElement?.id === 'dualGrande') w = w.parent; } catch { /* dentro de otra web */ }
  const doc = w.document, raiz = doc.documentElement, dentro = w !== window, K = 'dualito:grande', UA = navigator.userAgent;
  /* el iPad dice ser un Mac: se le reconoce por los dedos */
  const APPLE = /iP(hone|od|ad)/.test(UA) || /Macintosh/.test(UA) && navigator.maxTouchPoints > 1;
  const IPHONE = /iP(hone|od)/.test(UA);
  /* abierto desde el icono de la pantalla de inicio: ya ocupa toda la pantalla */
  const app = () => w.matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches && !(doc.fullscreenElement || doc.webkitFullscreenElement) || w.navigator.standalone === true;
  const pleno = () => !!(doc.fullscreenElement || doc.webkitFullscreenElement), si = () => pleno() || app();
  const admite = () => !APPLE && !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled) && !!(raiz.requestFullscreen || raiz.webkitRequestFullscreen);
  /* se pregunta una sola vez: la respuesta vale 12 horas en ese aparato, también en el caso y en otra pestaña */
  const lee = () => { try { const [v, t] = (localStorage.getItem(K) || '').split('|'); return Date.now() - t < 432e5 ? v : ''; } catch { return ''; } };
  const apunta = (v) => { try { localStorage.setItem(K, (v ? '1' : '0') + '|' + Date.now()); } catch { /* sin memoria */ } };
  const contesto = () => !!lee(), dijoNo = () => lee() === '0';
  /* espera a que la pantalla deje de cambiar de medida */
  const quieta = () => new Promise((f) => { let u = 0, t = 0; const L = () => innerWidth + 'x' + innerHeight; let a = L(); (function v() { const b = L(); b === a ? u++ : (u = 0, a = b); u > 5 || ++t > 60 ? f() : setTimeout(v, 40); })(); });
  const pone = async () => { try { await (raiz.requestFullscreen ? raiz.requestFullscreen({ navigationUI: 'hide' }) : raiz.webkitRequestFullscreen()); } catch { /* el navegador no deja */ } await new Promise((r) => setTimeout(r, 120)); await quieta(); };
  const quita = async () => { try { await (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc); } catch { /* ya estaba fuera */ } };
  /* en grande, en un móvil, lo de arriba se aparta de la cámara: clase «grande» y --camara (cristal.css). El marco no sabe cuánto mide: se lo dice el de fuera */
  const TACTIL = matchMedia('(pointer:coarse)');
  const pinta = () => { const h = document.documentElement, g = si() && TACTIL.matches; h.classList.toggle('grande', g); let c = 0;
    if (g) { const m = doc.createElement('i'); m.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top,0px)'; doc.body.append(m); c = parseFloat(w.getComputedStyle(m).paddingTop) || 0; m.remove();
      /* el móvil dice lo que mide su cámara. Si dice 0 y la página llega hasta arriba del todo, o no tiene o no lo cuenta: se dejan 24 px. Si no llega, el navegador ya la ha apartado */
      if (!c && w.innerHeight > w.innerWidth && w.innerHeight >= screen.height - 2) c = 24; }
    h.style.setProperty('--camara', c + 'px'); h.classList.toggle('conCam', c >= 20); };
  /* al pasar a pantalla completa o girar, el móvil tarda en decir cuánto mide la cámara: se vuelve a medir mientras se asienta, o unas pantallas la respetaban y otras no */
  let rep = []; const repinta = () => { rep.forEach(clearTimeout); pinta(); rep = [120, 350, 800, 1600].map((t) => setTimeout(pinta, t)); };
  ['fullscreenchange', 'webkitfullscreenchange'].forEach((ev) => doc.addEventListener(ev, repinta)); w.addEventListener('resize', repinta); w.addEventListener('orientationchange', repinta); if (dentro) addEventListener('resize', repinta);
  if (document.body) repinta(); else addEventListener('DOMContentLoaded', repinta);
  /* si se sale de la pantalla completa a propósito, no se insiste. Si se ha perdido al cambiar de página, vuelve sola con el primer toque */
  doc.addEventListener('fullscreenchange', () => { if (!pleno()) setTimeout(() => { if (!pleno() && doc.visibilityState === 'visible') apunta(0); }, 500); });
  if (!dentro && lee() === '1') addEventListener('pointerup', () => { if (!si() && admite() && lee() === '1') pone(); }, { once: true, capture: true });
  /* ir a otra página sin perderla. «Atrás» del navegador cierra el marco y vuelve a la portada */
  const abre = (url) => { if (dentro || !si()) { location.href = url; return; } const f = document.createElement('iframe'); f.id = 'dualGrande'; f.title = document.title; f.allow = 'fullscreen; autoplay; clipboard-write'; f.src = url; f.style.cssText = 'position:fixed;inset:0;z-index:999;width:100%;height:100%;border:0;background:#17151c';
    history.pushState({ dualGrande: 1 }, ''); document.body.append(f); f.addEventListener('load', () => f.contentWindow.focus()); addEventListener('popstate', () => location.reload(), { once: true }); };
  /* iPhone en el navegador: solo ocupa toda la pantalla desde su icono en la pantalla de inicio */
  const icono = () => IPHONE && !app();
  return { si, pleno, admite, icono, contesto, dijoNo, apunta, pone, quita, abre };
})();
