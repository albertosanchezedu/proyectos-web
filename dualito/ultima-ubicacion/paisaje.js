/* Paisaje de la portada, el cierre y el final. Lo usan motor/portada y motor/juego (script clásico: PAISAJE).
   Solo imágenes (juego.json, portada.paisaje), nada dibujado con código. Planos, de atrás adelante: calle (edificios, despacio), suelo (acera y calzada), acera (farolas, árboles…, a la velocidad del suelo) y quietos (los vehículos, que no avanzan pero botan y se acercan).
   {velocidad:[calle, suelo], calle:[{img, alto}], acera:[{img, alto, farol:[x,y]}] (farol: dónde tiene la luz, de 0 a 1; solo se enciende con cielo de tarde o noche), carretera:{img, ancho}, quietos:[{img, ancho, x, xMovil, vaiven, ruedas:[[x,y,diámetro]]}]}. Alto, sobre 200; ancho y vaivén, en unidades de diseño; ruedas, de 0 a 1 sobre la imagen; velocidad, en unidades por segundo. */
(() => {
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* los edificios salen barajados varias veces, sin repetir ninguno cerca */
function barajados(L) {
  const o = [], vueltas = L.length > 11 ? 2 : 3; for (let v = 0; v < vueltas; v++) { const q = [...L]; for (let i = q.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [q[i], q[k]] = [q[k], q[i]]; }
    const fin = o.slice(-Math.floor(L.length / 2)); q.sort((x, y) => fin.includes(x) - fin.includes(y)); o.push(...q); }
  return o;
}
let FILA = null;
/* parado: la calle quieta y los vehículos aparcados (cierre y final). sinCoches: solo la calle. delante: lo que va en primer término, sobre la acera. ritmo: 1 es el de un coche; a pie, menos. farolas: una entre cosa y cosa de la acera, para que siempre haya alguna a la vista */
function html(P0, { base = 'img/', parado = false, sinCoches = false, delante = '', ritmo = 1, farolas = false } = {}) {
  if (!P0) return ''; FILA ||= { calle: barajados(P0.calle), acera: [...(P0.acera || []), ...(P0.acera || [])] };
  const V = (P0.velocidad || [50, 170]).map((v) => v * ritmo), src = (f) => `${base}${esc(f)}`;
  const luz = farolas && FILA.acera.find((e) => e.farol), fila = (k) => (k === 'acera' && luz ? FILA.acera.filter((e) => !e.farol).flatMap((e) => [luz, e]) : FILA[k]);
  const tira = (k, v) => { if (!FILA[k].length) return ''; const t = fila(k).map((e, i) => { const im = (h) => `<img src="${src(e.img)}" alt="" style="height:${h}%">`; return e.farol ? `<span class="pFar" style="height:${e.alto / 2}%;--n:${i % 5}">${im(100)}<i style="left:${e.farol[0] * 100}%;top:${e.farol[1] * 100}%"></i></span>` : im(e.alto / 2); }).join(''); return `<div class="pTira ${k}" data-v="${v}">${t}${parado ? '' : t}</div>`; };
  const coche = (q, i) => `<div class="pCoche" style="--an:${q.ancho};--x:${q.x}%;--xm:${q.xMovil ?? q.x}%;--va:${q.vaiven || 0};--n:${i}"><div class="pBota"><img src="${src(q.img)}" alt="">${parado ? '' : (q.ruedas || []).map(([x, y, d]) => `<i style="left:${x * 100}%;top:${y * 100}%;width:${d * 100}%"><img src="${src(q.img)}" alt="" style="width:${100 / d}%;left:${-(x - d / 2) / d * 100}%" data-y="${y}"></i>`).join('')}</div></div>`;
  const c = P0.carretera, suelo = c ? `<div class="pSuelo" style="--an:${c.ancho};--t:${(c.ancho / V[1]).toFixed(2)}s"><i style="background-image:url('${src(c.img)}')"></i></div>` : '';
  return `<div class="pMov ${parado ? 'parado' : ''}" aria-hidden="true">${tira('calle', V[0])}${suelo}${tira('acera', V[1])}${sinCoches ? '' : (P0.quietos || []).map(coche).join('')}${delante}</div>`;
}
/* la franja entra cuando están todas sus fotos: entonces se sabe lo que mide y cuánto tarda en dar la vuelta. Cada rueda es un recorte redondo de la propia foto, que gira */
async function arranca(raiz, u) {
  const m = raiz.querySelector('.pMov'); if (!m) return; await Promise.all([...m.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))); if (!m.isConnected) return;
  m.querySelectorAll('.pTira').forEach((t) => t.style.setProperty('--t', (t.offsetWidth / 2 / u / +t.dataset.v).toFixed(1) + 's'));
  m.querySelectorAll('.pCoche i img').forEach((r) => { r.style.top = -(r.offsetHeight * +r.dataset.y - r.parentElement.offsetHeight / 2) + 'px'; }); m.classList.add('va');
}
/* El título, portada B (norma de la saga, Alberto 31-12). Arriba, visor y «Dualito», con «y la», «y el»… pequeño detrás. Si no hay artículo, arriba queda solo «Dualito» y la «y» baja.
   Abajo, el resto: en una línea si es corto y en dos si es largo; las palabras de enlace del principio o del final de cada línea van pequeñas. Devuelve [arriba, abajo en html] */
const ENLACE = /^(y|a|al|de|del|en|con|el|la|los|las)$/i, LARGO = 20;
function titulo([a, r]) {
  const suelta = String(a).trim().toLowerCase() === 'y', w = r.trim().split(/\s+/); let c = [w];
  if (r.length > LARGO && w.length > 1) { const l = (x) => x.reduce((n, p) => n + (ENLACE.test(p) ? .6 : 1) * (p.length + 1), 0); let m = Infinity;
    for (let i = 1; i < w.length; i++) { const d = Math.max(l(w.slice(0, i)), l(w.slice(i))); if (d < m) { m = d; c = [w.slice(0, i), w.slice(i)]; } } }
  if (suelta) c[0] = ['y', ...c[0]];
  const pinta = (x) => { let i = 0, f = x.length; while (i < f && ENLACE.test(x[i])) i++; while (f > i && ENLACE.test(x[f - 1])) f--; const p = (y) => y.length ? `<small>${esc(y.join(' '))}</small>` : ''; return `<span class="tl">${[p(x.slice(0, i)), esc(x.slice(i, f).join(' ')), p(x.slice(f))].filter(Boolean).join(' ')}</span>`; };
  return [suelta ? '' : esc(a), c.map(pinta).join('')];
}
/* cada línea de abajo ocupa el ancho exacto de la de arriba (visor, «Dualito» y «y la»), sin pasar de un tope para que «Dualito» siga siendo lo mayor */
function encaja(cent) {
  const c = cent.querySelector('.cara'), s = cent.querySelector('.marca>span'); if (!c || !s) return;
  const L = cent.querySelectorAll('.tl'); L.forEach((e) => e.style.setProperty('--em', .2)); // pequeñas, para que no ensanchen la línea de arriba
  const ancho = (n) => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect(); }, q = c.getBoundingClientRect(), fila = ancho(s).right - (q.left - q.width * .11);
  L.forEach((e) => e.style.setProperty('--em', .5));
  [...L].map((e) => [e, ancho(e).width]).forEach(([e, w]) => { if (w > 0) e.style.setProperty('--em', Math.max(.3, Math.min(.74, .5 * fila / w)).toFixed(4)); });
}
/* el título de la portada, para otras pantallas: cara es el visor de esa pantalla */
const logo = (t, cara) => { const [a, r] = titulo(t); return `<div class="logo">${cara}<div class="marca"><span>Dualito${a ? ` <span class="art">${a}</span>` : ''}</span><em>${r}</em></div></div>`; };
globalThis.PAISAJE = { html, arranca, titulo, encaja, logo };
})();
