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
/* parado: la calle quieta y los vehículos aparcados (cierre y final). sinCoches: solo la calle. delante: lo que va en primer término, sobre la acera. ritmo: 1 es el de un coche; a pie, menos. doble: la calle entera en una tira que se repite (solo el banner, que no usa arranca). farolas: una entre cosa y cosa de la acera, para que siempre haya alguna a la vista */
function html(P0, { base = 'img/', parado = false, sinCoches = false, delante = '', ritmo = 1, farolas = false, doble = false } = {}) {
  if (!P0) return ''; FILA ||= { calle: barajados(P0.calle), acera: [...(P0.acera || []), ...(P0.acera || [])] };
  const V = (P0.velocidad || [50, 170]).map((v) => v * ritmo), src = (f) => `${base}${esc(f)}`;
  const luz = farolas && FILA.acera.find((e) => e.farol), fila = (k) => (k === 'acera' && luz ? FILA.acera.filter((e) => !e.farol).flatMap((e) => [luz, e]) : FILA[k]);
  const tira = (k, v) => { if (!FILA[k].length) return ''; const t = fila(k).map((e, i) => { const im = (h) => `<img src="${src(e.img)}" alt="" style="height:${h}%">`; return e.farol ? `<span class="pFar" style="height:${e.alto / 2}%;--n:${i % 5}">${im(100)}<i style="left:${e.farol[0] * 100}%;top:${e.farol[1] * 100}%"></i></span>` : im(e.alto / 2); }).join(''); return `<div class="pTira ${k}" data-v="${v}">${t}${doble ? t : ''}</div>`; };
  const coche = (q, i) => `<div class="pCoche" style="--an:${q.ancho};--x:${q.x}%;--xm:${q.xMovil ?? q.x}%;--va:${q.vaiven || 0};--n:${i}"><div class="pBota"><img src="${src(q.img)}" alt="">${parado ? '' : (q.ruedas || []).map(([x, y, d]) => `<i style="left:${x * 100}%;top:${y * 100}%;width:${d * 100}%"><img src="${src(q.img)}" alt="" style="width:${100 / d}%;left:${-(x - d / 2) / d * 100}%" data-y="${y}"></i>`).join('')}</div></div>`;
  const c = P0.carretera, suelo = c ? `<div class="pSuelo" style="--an:${c.ancho};--t:${(c.ancho / V[1]).toFixed(2)}s"><i style="background-image:url('${src(c.img)}')"></i></div>` : '';
  return `<div class="pMov ${parado ? 'parado' : ''}" aria-hidden="true">${tira('calle', V[0])}${suelo}${tira('acera', V[1])}${sinCoches ? '' : (P0.quietos || []).map(coche).join('')}${delante}</div>`;
}
/* la franja entra cuando están todas sus fotos: entonces se sabe lo que mide. Cada edificio, farola o árbol es una pieza suelta que cruza la pantalla y vuelve a empezar por la derecha.
   Antes se movía la calle entera en una sola capa de miles de píxeles, y el navegador la soltaba y la volvía a pintar a trozos: eran los parpadeos (Alberto, 1-1). Cada rueda es un recorte redondo de la propia foto, que gira */
async function arranca(raiz, u) {
  const m = raiz.querySelector('.pMov'); if (!m) return; await Promise.all([...m.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))); if (!m.isConnected) return;
  const W = m.offsetWidth / u, quieto = m.classList.contains('parado');
  m.querySelectorAll('.pTira').forEach((t) => { const base = [...t.children], mide = () => [...t.children].map((e) => { const g = parseFloat(getComputedStyle(e).marginRight) || 0; return [e, e.offsetWidth / u, g / u]; });
    let L = mide(), P = L.reduce((n, q) => n + q[1] + q[2], 0); const mx = Math.max(...L.map((q) => q[1])); if (!P) return;
    /* tiene que sobrar calle por los dos lados: si no llega, se repite */ for (let n = 1; n < 8 && P < W + mx * 2; n++) { base.forEach((e) => t.append(e.cloneNode(true))); L = mide(); P = L.reduce((k, q) => k + q[1] + q[2], 0); }
    let x = 0; const V = +t.dataset.v; L.forEach(([e, w, g]) => { const s = e.style; s.setProperty('--pw', w.toFixed(2)); s.setProperty('--pp', P.toFixed(2)); s.setProperty('--px', x.toFixed(2)); s.animationDuration = (P / V).toFixed(2) + 's'; s.animationDelay = (-((P - w - x + P) % P) / V).toFixed(3) + 's'; x += w + g; });
    t.classList.add('suelta', ...(quieto ? ['quieta'] : [])); });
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
/* partículas del reto y de la selección. Un lienzo a la resolución de la pantalla (a media, las motas pequeñas salían a cuadros y con cortes; Alberto, 2-1): luz que se apaga hacia el borde, nunca una bola. La posición sale solo de la hora, así que al cambiar de pantalla (o en la copia que se va) siguen donde estaban. */
let pvOn = 0, pvSp;
const azar = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const brillo = (c) => { const q = document.createElement('canvas'); q.width = q.height = 64; const g = q.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32);[[0, 1], [.12, .72], [.3, .3], [.55, .09], [1, 0]].forEach(([p, a]) => d.addColorStop(p, `rgba(${c},${a})`)); g.fillStyle = d; g.fillRect(0, 0, 64, 64); return q; };
/* polvo con brillos (Alberto, 2-1): motas cálidas casi quietas; de vez en cuando una se enciende. Nunca cae, para que no parezca nieve, salvo en el fallo. va: lo que ha subido (−) o bajado (+) desde el resultado de la comprobación */
const mod = (x) => ((x % 1) + 1) % 1, borde = (x, y) => Math.min(1, 9 * Math.min(x, 1 - x)) * Math.min(1, 9 * Math.min(y, 1 - y));
const motas = (t, W, H, u, va, pon) => { const n = W > H ? 130 : 74; for (let i = 0; i < n; i++) { const z = azar(i, 1), x = mod(azar(i, 2) + Math.sin(t * .07 + i) * .012 + t * .0012), y = mod(azar(i, 3) - t * .0022 + Math.cos(t * .06 + i) * .012 + va * (.6 + .8 * z)), b = Math.max(0, Math.sin(t * (.25 + .35 * azar(i, 4)) + i * 5)) ** 10; pon(x, y, (3 + 2.2 * z + 4 * b) * u, borde(x, y) * (.14 + .2 * z + .66 * b)); } };
const PVR = new WeakMap(), RESULTADO = 2.2;
/* en la comprobación, desde el resultado: el polvo sube si aciertan y baja si fallan, y se ve algo más que en el resto */
const rumbo = (c) => { const r = c.closest('.s')?.querySelector(':scope>.cmp'); if (!r) { PVR.delete(c); return [0, 0]; } if (!PVR.has(c)) PVR.set(c, performance.now()); const s = Math.max(0, (performance.now() - PVR.get(c)) / 1000 - RESULTADO), e = Math.min(1, s / 1.2); return [(r.classList.contains('ko') ? 1 : -1) * .075 * (s < 1.2 ? s * s / 2.4 : s - .6), e]; };
const PVQ = globalThis.matchMedia?.('(prefers-reduced-motion:reduce)');
function pinta() { const cs = document.getElementsByClassName('polvo'); if (!cs.length) { setTimeout(pinta, 250); return; } if (pvOn++ % 2 === 0) { if (!pvSp) { const C = ['255,255,255', '255,214,168', '190,224,255']; pvSp = C.map(brillo); }
    const t = PVQ?.matches ? 40 : Date.now() / 1000 % 86400; for (const c of cs) { const w = c.clientWidth, h = c.clientHeight; if (!w) continue; const k = Math.min(globalThis.devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (w * h))), W = Math.round(w * k), H = Math.round(h * k); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const g = c.getContext('2d'), u = Math.max(.45, Math.min(w, h) / 810) * k; g.clearRect(0, 0, W, H);
      const [va, e] = PVQ?.matches ? [0, 1] : rumbo(c); let n = 0; motas(t, W, H, u, va, (x, y, r, a) => { const i = n++; if (a <= .01) return; g.globalAlpha = Math.min(1, a * (.95 + .35 * e)); g.drawImage(pvSp[i % 2 ? 1 : i % 5 === 0 ? 2 : 0], x * W - r, y * H - r, r * 2, r * 2); }); g.globalAlpha = 1; } }
  requestAnimationFrame(pinta); }
const polvo = () => { if (!pvOn) { pvOn = 1; setTimeout(pinta, 0); } return '<canvas class="polvo" aria-hidden="true"></canvas>'; };
globalThis.PAISAJE = { html, arranca, titulo, encaja, logo, polvo };
})();
