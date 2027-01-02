/* Portada del juego y mapa de capítulos. Lee window.JUEGO (lo escribe construir-juego.mjs) y la partida (partida.js).
   Pasos de la portada: inicio → equipo | pega → aviso (solo si hay una partida que se va a borrar). En pantalla: «partida» es lo que copia el alumnado y «contraseña», lo que da el docente (por dentro, llave). Todo ocurre en el mismo hueco: nada salta y nada se abre encima.
   Del visor de Dualito se pasa al mapa: el mapa ES el interior de su visor. */
(() => {
const J = window.JUEGO, P = window.PARTIDA, app = document.getElementById('app'), Q = new URLSearchParams(location.search);
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sv = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SIG = sv('<path d="M9.500 6l6 6-6 6"/>'), ATR = sv('<path d="M14.500 6l-6 6 6 6"/>'), CAND = sv('<rect x="5" y="11" width="14" height="9.500" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), OK = sv('<path d="M5 12.500l4.500 4.500L19 7.500"/>');
const JUGAR = sv('<path d="M8 5.500v13L18.500 12z" fill="currentColor"/>'), COPIA = sv('<rect x="9" y="9" width="11" height="11" rx="2.500"/><path d="M5 15H4.500A1.500 1.500 0 0 1 3 13.500v-9A1.500 1.500 0 0 1 4.500 3h9A1.500 1.500 0 0 1 15 4.500V5"/>'), GRANDE_IC = sv('<path d="M4 9V5.500A1.500 1.500 0 0 1 5.500 4H9M15 4h3.500A1.500 1.500 0 0 1 20 5.500V9M20 15v3.500a1.500 1.500 0 0 1-1.500 1.500H15M9 20H5.500A1.500 1.500 0 0 1 4 18.500V15"/>'), COMPARTE = sv('<path d="M12 15V3M8 6.500L12 3l4 3.500M8 10H6.500A1.500 1.500 0 0 0 5 11.500v8A1.500 1.500 0 0 0 6.500 21h11a1.500 1.500 0 0 0 1.500-1.500v-8a1.500 1.500 0 0 0-1.500-1.500H16"/>'), MASPAN = sv('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>');
const CARA = '<span class="cara"><span class="ojos"><i></i><i></i></span></span>', REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches, TACTIL = matchMedia('(pointer: coarse)').matches;
/* el equipo se enseña tal y como lo escribió (Alberto, 2-1) */
const nom = esc;
const espera = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (s) => app.querySelector(s);
const marca = () => { const [a, r] = PAISAJE.titulo(J.titulo); return `<div class="marca"><span>Dualito${a ? ` <span class="art">${a}</span>` : ''}</span><em>${r}</em></div>`; };

/* ---------- tamaño: las mismas medidas de diseño que el motor ---------- */
let movil = false;
const mide = () => { const W = innerWidth, H = innerHeight; movil = W / H < 1.05; const [a, b] = movil ? [393, 700] : [1440, 810]; document.documentElement.style.setProperty('--u', Math.min(W / a, H / b).toFixed(4) + 'px'); };

/* ---------- portada ---------- */
/* destino: el capítulo que pide el aula virtual. pend: el equipo nuevo ({equipo}) o la partida que llega ({p}), a la espera de confirmar que se borra la que hay */
let paso = 'inicio', destino = null, pend = null;
const hay = () => P.lee(J.id);
const VOLVER = '<div class="aux solo"><button data-a="inicio">Volver</button></div>';
/* peso de los botones (Alberto, 2-1): en cada pantalla, un solo botón macizo, el primero, y es lo que conviene hacer. Lo demás va en .aux, cristal claro. Cuando lo que se pide borra algo, el macizo es «No» y el «Sí» va en .aux, en rojo y manteniendo pulsado */
const ACC = {
  inicio: () => hay() ? `<p class="eqn">Equipo <b>${nom(hay().equipo)}</b></p><button class="b p" data-a="entra">${JUGAR}<span class="cont">Continuar partida<em>${nom(hay().equipo)}</em></span></button><div class="aux"><button data-a="equipo">Partida nueva</button><button data-a="pega">Cambiar de equipo</button></div>` : `<button class="b p" data-a="equipo">${JUGAR}Partida nueva</button><div class="aux"><button data-a="pega">Seguir con mi nota</button></div>`,
  equipo: () => `<p class="preg gra">Nombre del equipo</p><form class="campo" data-f="equipo" style="--an:520"><input name="x" maxlength="${P.MAX_EQUIPO}" placeholder="Escríbelo aquí" aria-label="Nombre del equipo" autocomplete="off" autocapitalize="words" spellcheck="false"><button class="b p">${hay() ? 'Seguir' : 'Empezar'}</button></form><p class="dice mal" role="status"></p>${VOLVER}`,
  pega: () => `<p class="preg gra">Nota del equipo</p><form class="campo" data-f="pega" style="--an:520"><input name="x" placeholder="Pégala aquí" aria-label="La nota de tu equipo" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="b p">Seguir</button></form><p class="dice" role="status"></p>${VOLVER}`,
  /* borrar no tiene vuelta atrás: se dice de quién es la partida y hay que mantener pulsado (Alberto, 2-1) */
  aviso: () => `<p class="preg gra">¿Borrar la partida de <span class="nw">${nom(hay().equipo)}</span>?</p><button class="b p" data-a="inicio">No</button><div class="aux solo"><button class="man" data-t="Sí, borrar" aria-label="Sí, borrar. Mantén pulsado"><span>Sí, borrar</span></button></div>`,
  /* lo primero al empezar o continuar, antes del nombre (Alberto, 31-12). Quien dice que no, no la vuelve a ver en esa pestaña */
  grande: () => GRANDE.icono() ? `<p class="preg gra">Para verlo en grande</p><ol class="pin"><li>Toca ${COMPARTE}<b>Compartir</b><small>Si no lo ves, está en «···»</small></li><li>Elige ${MASPAN}<b>Añadir a pantalla de inicio</b></li><li>Abre el juego desde su icono</li></ol><button class="b p" data-g="0">Seguir aquí</button>` : `<p class="preg gra">¿Lo vemos en grande?</p><button class="b p" data-g="1">${GRANDE_IC}Pantalla completa</button><div class="aux solo"><button data-g="0">Seguir así</button></div>`,
};
let trasGrande = null;
/* una sola vez, en la portada. En el iPhone no hay botón que valga: se explica cómo ponerlo en la pantalla de inicio, y solo antes de tener partida, porque el icono guarda la suya aparte */
const pregunta = () => !GRANDE.contesto() && !GRANDE.si() && (GRANDE.admite() || GRANDE.icono() && !hay());
const PARRA = [{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }];
/* lo que se va se funde encima mientras entra lo nuevo: el hueco nunca se queda vacío */
function sombra(a) { const s = a.cloneNode(true), r = a.getBoundingClientRect(), q = app.getBoundingClientRect(); s.inert = true; s.style.cssText = `position:absolute;inset:auto;box-sizing:border-box;left:${r.left - q.left}px;top:${r.top - q.top}px;width:${r.width}px;height:${r.height}px;margin:0;z-index:4;pointer-events:none`; return () => { app.append(s); s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, easing: 'ease-out', fill: 'forwards' }).onfinish = () => s.remove(); }; }
/* fuera del inicio sobra el título: se queda la cabeza de Dualito, centrada sobre la pregunta. El hueco es el mismo, así que nada más se mueve (Alberto, 2-1) */
function sola(p) { const c = $('.cent'), k = $('.cent>.cara'), si = p !== 'inicio'; if (!c || c.classList.contains('sola') === si) return; const r = k.getBoundingClientRect(); c.classList.toggle('sola', si); if (REDUCE) return; const q = k.getBoundingClientRect();
  k.animate([{ transform: `translate(${r.left + r.width / 2 - q.left - q.width / 2}px,${r.top + r.height / 2 - q.top - q.height / 2}px) scale(${r.width / q.width})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }); }
function pinta(p) { paso = p; const a = $('.acc');
  if (!REDUCE && a.children.length) sombra(a)();
  a.innerHTML = ACC[p](); sola(p); if (!REDUCE) [...a.children].forEach((e, i) => e.animate(PARRA, { duration: 300, delay: 100 + i * 40, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' })); a.querySelector('input,.b')?.focus({ preventScroll: true }); }
function portada() {
  app.className = `pag ${movil ? 'mv' : 'pc'}`;
  app.innerHTML = `<div class="halo ${J.paisaje ? 'cielo' : ''}"></div>${J.paisaje ? '' : '<i class="rayo r1"></i><i class="rayo r2"></i><i class="rayo r3"></i>'}${PAISAJE.html(J.paisaje)}<div class="cent${paso === 'inicio' ? '' : ' sola'}">${CARA}${marca()}<div class="acc">${ACC[paso]()}</div></div><span class="pie">${CREDITOS.pie}</span>`;
  if (J.paisaje) PAISAJE.encaja($('.cent')); PAISAJE.arranca(app, parseFloat(document.documentElement.style.getPropertyValue('--u')));
}

/* ---------- capítulos y casos: dos pantallas con las mismas filas y una sola pregunta cada una ----------
   sel === null: «Elige un capítulo». sel === n: los casos de ese capítulo. En un capítulo se entra siempre; lo que va cerrado con contraseña es cada caso. llave: el caso cuya fila es ahora el hueco de la contraseña */
let sel = null, llave = null, enMapa = false, saluda = 0;
const capDe = (n) => J.capitulos.find((c) => c.n === n), listo = (c) => c.casos.some((k) => k.ruta);
/* el prólogo es el capítulo 0: abierto siempre, sin contraseña y sin lista de casos. Tocar su fila es entrar a jugarlo (Alberto, 2-1) */
const directo = (c) => c.n === 0;
/* el capítulo por donde se sigue: el del caso a medias o el último; si ese ya está entero, el siguiente que tenga casos */
const entero = (c, p) => c.casos.length > 0 && c.casos.every((k) => p.casos[`${c.n}.${k.n}`] != null);
function sigueEn(p) { const n = +(p.curso || p.ult).split('.')[0], c = capDe(n), s = J.capitulos.find((x) => x.n > n && (n || listo(x))); return !p.curso && c && entero(c, p) && s && listo(s) ? s.n : n; }
function situa(p) {
  sel = llave = null; const m = destino ?? Q.get('mapa'), n = m !== null ? +m : p.curso || p.ult ? sigueEn(p) : null, c = n === null ? null : capDe(n); if (!c || !listo(c) || directo(c)) return; sel = n; }
/* el primer caso sin resolver que ya se puede jugar */
const toca = (c, p) => c.casos.find((k) => k.ruta && p.casos[`${c.n}.${k.n}`] == null);
const nomCap = (c) => c.n ? `Capítulo ${c.n}` : 'Prólogo';
/* la nota que se copia: la del último caso que se ha terminado, también si era uno repetido (así, si han mejorado, el aula virtual se queda con la nueva); el texto lleva además la de todos los demás casos hechos de ese capítulo. Si en el capítulo que se mira no hay nada hecho, la del último. Siempre en el mismo sitio (Alberto, 2-1) */
const conNota = (p) => { const n = sel === null ? null : sel, hecho = (c) => c && [...c.casos].reverse().map((k) => `${c.n}.${k.n}`).find((id) => p.casos[id] != null), u = p.ult && p.casos[p.ult] != null ? p.ult : ''; if (u && (n === null || u.startsWith(n + '.'))) return u;
  return hecho(n === null ? null : capDe(n)) || u || [...J.capitulos].reverse().map(hecho).find(Boolean) || ''; };
/* al enseñar los casos se va trayendo el que toca (página, código y calle): así, al entrar, el fundido a oscuras dura lo justo */
const traidos = new Set();
function precarga(ruta) {
  if (traidos.has(ruta) || !/^http/.test(location.protocol)) return; traidos.add(ruta); const b = new URL(`${ruta}/`, location.href);
  setTimeout(async () => { try { const h = await (await fetch(b)).text(); [...h.matchAll(/(?:src|href)="([\w-]+\.(?:js|css))"/g)].forEach((m) => fetch(new URL(m[1], b)).catch(() => {}));
    const q = J.portada?.paisaje || {}; [...(q.calle || []), ...(q.acera || []), q.carretera, ...(q.quietos || [])].forEach((e) => { if (e?.img) new Image().src = new URL(`img/${e.img}`, b); }); } catch { /* sin red: se carga al entrar */ } }, 350);
}
/* los casos se hacen en orden: para abrir uno hay que acabar el anterior (Alberto, 2-1). Después puede pedir, además, su contraseña */
const antes = (c, k) => c.casos.filter((x) => x.ruta && x.n < k.n).pop();
const libre = (c, k, p) => { const a = antes(c, k), id = `${c.n}.${k.n}`; return !a || p.casos[id] != null || p.curso === id || p.casos[`${c.n}.${a.n}`] != null; };
/* capítulos y casos son la misma lista (Alberto, 2-1): un camino con un punto por fila (Dualito, hecho o candado) y, al lado, «2. Las marcas del palé» en grande, en dos líneas si hace falta. El capítulo añade su objeto. La lista enseña unos pocos, se difumina por los bordes y se coloca sola en el que toca (`centra`).
   Un capítulo sin casos va siempre cerrado con su candado, esté antes o después del que se juega (Alberto, 2-1) */
const PIDE = 'Pídesela a tu profe';
const nume = (n, t) => `<span class="tt"><i class="nu">${n}.</i><b>${esc(t)}</b></span>`;
const fila = (cl, nodo, dentro, at) => `<li class="cs ${cl}"><i class="nd">${nodo}</i>${at === null ? dentro : `<button class="pas" ${at}>${dentro}</button>`}</li>`;
const filaCap = (c, p, aqui) => { const si = listo(c), ya = si && entero(c, p), ya0 = c.n === aqui, n = `${c.objeto ? `<img src="img/${esc(c.objeto)}" alt="">` : ''}${nume(c.n, c.titulo)}`, v = `${nomCap(c)}, ${esc(c.titulo)}`, k = directo(c) && c.casos.find((x) => x.ruta);
  if (!si) return fila('no', CAND, n, `disabled aria-label="${v}. Cerrado"`);
  if (k && ya0) precarga(k.ruta);
  return fila(ya0 ? 'ya' : ya ? 'hecho' : 'otro', ya0 ? CARA : ya ? OK : '', n, `${k ? `data-caso="${c.n}.${k.n}"` : `data-cap="${c.n}"`} aria-label="${v}${ya ? '. Resuelto' : ''}"`); };
const filaCaso = (c, k, cl, nodo, der, at) => fila(cl, nodo, `${nume(k.n, k.titulo)}<em>${der}</em>`, at);
/* el que pide contraseña se ve como cualquiera que se pueda jugar, con su flecha. Al tocarlo, la misma pieza crece y enseña dónde escribirla; nada más se vuelve a pintar (Alberto, 2-1) */
const filaLlave = (c, k, id) => fila(`ya pide${llave === id ? ' ab' : ''}`, CARA, `<div class="pas"><button class="cabL" data-llave="${id}" aria-expanded="${llave === id}" aria-label="Jugar el caso ${k.n}, ${esc(k.titulo)}. Pide contraseña">${nume(k.n, k.titulo)}<em>${JUGAR}</em></button><div class="cajL"${llave === id ? '' : ' inert'}><div><p class="dice" role="status">${PIDE}</p><form class="campo" data-f="llave"><input name="x" placeholder="Contraseña" aria-label="Contraseña de ${esc(k.titulo)}" autocomplete="off" inputmode="numeric" maxlength="4" spellcheck="false" enterkeyhint="go"><button class="b p" aria-label="Entrar">${JUGAR}</button></form></div></div></div>`, null);
function filas(p) {
  if (sel === null) { const a = p.curso || p.ult ? sigueEn(p) : J.capitulos.find((c) => listo(c) && !entero(c, p))?.n; return J.capitulos.map((c) => filaCap(c, p, a)).join(''); }
  const c = capDe(sel), sig = toca(c, p), aMedias = p.curso?.startsWith(c.n + '.');
  return c.casos.map((k) => { const id = `${c.n}.${k.n}`, pts = p.casos[id], cur = p.curso === id, ya = cur || !aMedias && k === sig;
    if (!k.ruta) return filaCaso(c, k, 'no', CAND, '', `disabled aria-label="${esc(k.titulo)}. Cerrado"`);
    if (!libre(c, k, p)) return filaCaso(c, k, 'no', CAND, '', `data-antes="${antes(c, k).n}" aria-label="${esc(k.titulo)}. Cerrado: antes hay que resolver el caso ${antes(c, k).n}"`);
    if (!P.puede(J, p, id)) return filaLlave(c, k, id);
    if (ya) precarga(k.ruta);
    return filaCaso(c, k, ya ? 'ya' : 'hecho', ya ? CARA : pts != null ? OK : k.n, ya ? JUGAR : `${pts}<small>/100</small>`, `data-caso="${id}" aria-label="${ya ? `${cur ? 'Continuar' : 'Jugar'} el caso ${k.n}, ${esc(k.titulo)}` : `Repetir el caso ${k.n}, ${esc(k.titulo)}. ${pts} de 100`}"`); }).join('');
}
/* toda la pantalla es un cristal puesto delante de la calle de la portada, que sigue detrás, sin coches y a paso lento (Alberto, 2-1): se reconoce de dónde se viene y se ve que esto es otra pantalla. Azul, como los retos */
const CU = 'cubic-bezier(.3,.9,.25,1)';
/* un trozo del capítulo (su objeto o su nombre) viaja de la fila a la cabecera, o al revés */
const mideT = (e) => { const t = e.querySelector?.('h1,b') || e, r = t.getBoundingClientRect(); return { x: r.left, y: r.top, w: t === e ? r.height : parseFloat(getComputedStyle(t).fontSize) }; };
const viaja = (e, d) => { const h = mideT(e), t = e.querySelector?.('h1,b') || e, r = e.getBoundingClientRect(), q = t.getBoundingClientRect(), k = d.w / h.w, ox = q.left - r.left, oy = q.top - r.top; e.animate([{ transformOrigin: '0 0', transform: `translate(${d.x - h.x + ox - ox * k}px,${d.y - h.y + oy - oy * k}px) scale(${k})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 520, easing: CU }); };
const dentro = (p, c) => `<div class="cab">${c ? c.objeto ? `<img class="obj" src="img/${esc(c.objeto)}" alt="">` : '' : CARA}<div class="tt"><h1>${c ? esc(c.titulo) : 'Elige un capítulo'}</h1></div></div><ol class="${c ? 'casos' : 'caps'}">${filas(p)}</ol>`;
/* la lista solo enseña unos pocos. El que toca queda en el medio; por arriba y por abajo se difumina solo si hay más */
const EQUIPO = '<img src="img/ic_equipo.webp" alt="" width="160" height="127" decoding="sync">';
const borde = (o) => { const d = o.clientHeight * .17; o.style.setProperty('--fa', `${Math.min(d, o.scrollTop)}px`); o.style.setProperty('--fb', `${Math.min(d, Math.max(0, o.scrollHeight - o.clientHeight - o.scrollTop - 1))}px`); };
function centra(suave, n) { const o = $('.mPan>ol:not(.va)'), l = (n != null && o.querySelector(`[data-cap="${n}"]`)?.closest('li')) || o.querySelector('.ya') || [...o.querySelectorAll('.hecho')].pop(); o.onscroll = () => borde(o); const y = l ? Math.max(0, Math.min(o.scrollHeight - o.clientHeight, l.offsetTop - (o.clientHeight - l.offsetHeight) / 2)) : 0;
  if (!suave || y < 2) { o.scrollTop = y; borde(o); return; } o.scrollTop = 0; borde(o); setTimeout(() => rueda(o, y, 900), 750); }
/* la lista se mueve sola y suave; en cuanto alguien la toca, manda quien la toca */
function rueda(o, y, ms) { if (REDUCE) { o.scrollTop = y; return; } const a = o.scrollTop, v = o._v = (o._v || 0) + 1; let t0 = 0; ['wheel', 'pointerdown'].forEach((e) => o.addEventListener(e, () => { if (o._v === v) o._v++; }, { once: true, passive: true }));
  requestAnimationFrame(function paso(t) { if (o._v !== v || !o.isConnected) return; t0 ||= t; const x = Math.min(1, (t - t0) / ms), q = Math.min(y, o.scrollHeight - o.clientHeight); o.scrollTop = a + (q - a) * (x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2); borde(o); if (x < 1) requestAnimationFrame(paso); }); }
/* abrir o cerrar el hueco de la contraseña. En el móvil la pieza sube hasta arriba de la lista: así el teclado no la tapa */
function pideLlave(b) { const l = b.closest('li'), o = l.parentElement, ab = !l.classList.contains('ab'), i = l.querySelector('input'); llave = ab ? b.dataset.llave : null; l.querySelector('.cajL').inert = !ab; clearTimeout(o._p); if (ab) o.classList.add('abre'); else o._p = setTimeout(() => { o.classList.remove('abre'); borde(o); }, 460); l.classList.toggle('ab', ab); b.setAttribute('aria-expanded', ab);
  if (ab) i.focus({ preventScroll: true }); else { i.blur(); i.value = ''; encaja(i); l.querySelector('.campo').classList.remove('mal'); const d = l.querySelector('.dice'); d.textContent = PIDE; d.classList.remove('mal'); }
  const caja = l.querySelector('.cajL>div').scrollHeight, al = b.offsetHeight + (ab ? caja : 0), d = o.clientHeight * .17; rueda(o, Math.max(0, ab && movil ? l.offsetTop - d : l.offsetTop - (o.clientHeight - al) / 2), 440); }
/* lo escrito se lee entero siempre: si no cabe, la letra encoge un poco */
function encaja(i) { i.style.fontSize = ''; const w = i.clientWidth, q = i.scrollWidth; if (q > w + 1) i.style.setProperty('font-size', `${Math.max(16, parseFloat(getComputedStyle(i).fontSize) * w / q * .95)}px`, 'important'); }
function mapa(anima) {
  const p = hay(); if (!p) { enMapa = false; portada(); return; } enMapa = true;
  const c = sel === null ? null : capDe(sel), pan = anima && $('.mPan'), id = conNota(p), nota = id ? `<button class="cnF" data-nota="${id}">${COPIA}<span>Copiar nota</span></button>` : '<span class="cnF" aria-hidden="true"></span>', at = `data-a="${c ? 'capitulos' : 'portada'}" aria-label="${c ? 'Ver los capítulos' : 'Volver a la portada'}"`;
  const primera = !$('.mPan');
  if (!pan) {
    app.className = `pag mapa ${movil ? 'mv' : 'pc'}`;
    app.innerHTML = `<div class="halo ${J.paisaje ? 'cielo' : ''}"></div>${PAISAJE.html(J.paisaje, { sinCoches: true, ritmo: .16 })}<i class="crs"></i>${PAISAJE.polvo()}<button class="at" ${at}>${ATR}</button><div class="lista"><div class="mPan">${dentro(p, c)}</div><div class="pieM"><span class="eq">${EQUIPO}<span>${saluda > Date.now() ? '<b class="hola">¡Hola, </b>' : ''}${nom(p.equipo)}${saluda > Date.now() ? '<b class="hola">!</b>' : ''}</span></span>${nota}</div></div>`;
    PAISAJE.arranca(app, parseFloat(document.documentElement.style.getPropertyValue('--u'))); centra(primera);
  } else {
    /* la tarjeta no se mueve ni cambia de tamaño. La fila elegida crece hasta ser la cabecera, las demás se apartan y los casos salen de debajo de ella. Al volver, lo mismo al revés */
    const n = c ? c.n : +pan.dataset.cap, v = c ? pan.querySelector(`[data-cap="${n}"]`) : pan.querySelector('.cab'), ho = v && mideT(v.querySelector('.obj,img')), to = v && mideT(v.querySelector('.tt')), y0 = v?.getBoundingClientRect().top;
    const R = pan.getBoundingClientRect(), viejo = [...pan.children].map((e) => { const r = e.getBoundingClientRect(); return [e, r, [...e.querySelectorAll('li')].map((l) => l.getBoundingClientRect().top)]; });
    viejo.forEach(([e, r]) => { e.inert = true; e.classList.add('va'); e.style.cssText = `position:absolute;margin:0;left:${r.left - R.left}px;top:${r.top - R.top}px;width:${r.width}px;height:${r.height}px`; });
    pan.insertAdjacentHTML('beforeend', dentro(p, c)); $('.at').outerHTML = `<button class="at" ${at}>${ATR}</button>`; centra(false, c ? null : n);
    if (REDUCE) viejo.forEach(([e]) => e.remove()); else {
      viejo.forEach(([e, , tops]) => { if (e.matches('.cab')) { if (!c) e.style.visibility = 'hidden'; else e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }); }
        [...e.querySelectorAll('li')].forEach((l, i) => { const el = c && l.querySelector(`[data-cap="${n}"]`); if (el) el.querySelectorAll('img,.tt').forEach((x) => { x.style.visibility = 'hidden'; }); l.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: el ? '0 0' : `0 ${!c ? -22 : tops[i] < y0 ? -26 : 26}px` }], { duration: el ? 220 : 150, easing: 'ease-out', fill: 'forwards' }); }); setTimeout(() => e.remove(), 340); });
      const des = c ? $('.mPan>.cab:not(.va)') : $(`.mPan>ol:not(.va) [data-cap="${n}"]`); if (des && ho) { let d = des;
        /* de vuelta, el objeto y el nombre cruzan el borde de la lista, que los cortaría: viaja una copia por encima y, al posarse, se enseña la de verdad */
        if (!c) { const li = des.closest('li'), q = li.getBoundingClientRect(), g = document.createElement('ol'), x = li.cloneNode(true); g.className = 'caps fant'; x.inert = true; x.style.cssText = `position:absolute;left:${q.left - R.left}px;top:${q.top - R.top}px;width:${q.width}px;height:${q.height}px`; g.append(x); pan.append(g); d = x.querySelector('.pas'); const ver = [...des.children]; ver.forEach((e) => { e.style.visibility = 'hidden'; }); setTimeout(() => { ver.forEach((e) => { e.style.visibility = ''; }); g.remove(); }, 520); }
        viaja(d.querySelector('.obj,img'), ho); viaja(d.querySelector('.tt'), to); if (c) d.querySelector('.tt').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); /* de vuelta, el nombre viaja claro sobre el azul y se oscurece al posarse en su fila */ if (!c) d.querySelectorAll('.tt>*').forEach((e) => { const k = getComputedStyle(e).color; e.animate([{ color: '#fff' }, { color: '#fff', offset: .45 }, { color: k, offset: .8 }, { color: k }], { duration: 520 }); }); }
      if (!c) $('.mPan>.cab:not(.va)').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, delay: 200, fill: 'backwards' });
      $('.mPan>ol:not(.va,.fant)').querySelectorAll('li').forEach((l, i) => { const el = !c && l.contains(des); if (el) l.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 60, fill: 'backwards' }); else l.animate([{ opacity: 0, translate: `0 ${c ? -24 : 0}px` }, { opacity: 1, translate: '0 0' }], { duration: 380, delay: 200 + i * (c ? 70 : 30), easing: CU, fill: 'backwards' }); });
    }
  }
  const P0 = $('.mPan'); if (c) P0.dataset.cap = c.n;
  if (pan) { $('.cnM')?.remove(); $('.cnF').outerHTML = nota; }
}

/* ---------- de los ojos al mapa: la cara cierra los ojos y crece (abiertos, se iban uno a cada lado y parecía bizco), y dentro se enciende el mapa. Capas planas, como TR.visor en flujos.js ---------- */
let ocupado = false;
async function entra() {
  if (ocupado) return; ocupado = true; situa(hay());
  if (REDUCE) { mapa(); ocupado = false; return; }
  const c = $('.cent .cara'), r = c.getBoundingClientRect(), W = innerWidth, H = innerHeight, T = 1450, E = 'cubic-bezier(.62,.02,.3,1)', x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, w0 = r.width, w1 = Math.max(1.95 * W, 2.7 * H);
  const OJ = [...c.querySelectorAll('.ojos i')].map((i) => { const q = i.getBoundingClientRect(); return { dx: (q.left + q.width / 2 - x0) / w0, dy: (q.top + q.height / 2 - y0) / w0, al: q.height / w0 / (39 / 150) }; });
  const v = document.createElement('div'); v.className = 'vis'; v.innerHTML = `<img class="vb" src="img/visor.webp" alt="" style="width:${w0 * 1.2307}px"><i class="vn"></i><i class="vo"></i><i class="vo"></i>`; app.append(v); c.style.visibility = 'hidden';
  app.querySelectorAll('.cent>*,.marca>*').forEach((e) => { if (e !== c) e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease', fill: 'forwards' }); });
  const M = [[x0, y0, w0], [W / 2 + (x0 - W / 2) * .98, H / 2 + (y0 - H / 2) * .98, w0 * .94], [W / 2, H / 2, w1]], of = [0, .16, 1], an = (e, K) => e.animate(K.map((k, i) => ({ ...k, offset: of[i], ...(i === 1 ? { easing: E } : {}) })), { duration: T, fill: 'forwards' });
  /* crece la propia foto del visor, y su cristal se funde con el color del interior */
  an(v.children[0], M.map((m, i) => ({ transform: `translate(${m[0].toFixed(1)}px,${m[1].toFixed(1)}px) translate(-50%,-50%) scale(${(m[2] / w0).toFixed(4)})` }))); v.children[1].animate([{ opacity: 0 }, { opacity: 0, offset: .72 }, { opacity: 1, offset: .92 }, { opacity: 1 }], { duration: T, fill: 'forwards' });
  const em = Math.min(w1, W * 2.2) / 150;
  [v.children[2], v.children[3]].forEach((e, i) => { const s = i ? 1 : -1, o = OJ[i], bg = i ? '#ffa457' : '#8fd0ff'; e.style.cssText = `width:${15.3 * em}px;height:${39 * em}px;margin:${-19.5 * em}px 0 0 ${-7.65 * em}px;border-radius:${8 * em}px;background:${bg};box-shadow:0 0 ${14 * em}px ${bg}aa`;
    const pos = (m, x, y, a) => { const z = m[2] / 150 / em; return { transform: `translate(${(m[0] + x * m[2]).toFixed(1)}px,${(m[1] + y * m[2]).toFixed(1)}px) scale(${z.toFixed(4)},${(z * a).toFixed(4)})` }; };
    an(e, [pos(M[0], o.dx, o.dy, Math.max(.08, Math.min(1, o.al))), pos(M[1], s * 31.65 / 150, 0, 1), pos(M[2], s * 31.65 / 150, 0, 1)]); e.animate([{ clipPath: 'inset(-60px)' }, { clipPath: 'inset(-60px)', offset: .15 }, { clipPath: 'inset(46% 0 46% 0)', offset: .33 }, { clipPath: 'inset(46% 0 46% 0)' }], { duration: T, fill: 'forwards' }); e.animate([{ opacity: 1 }, { opacity: 1, offset: .32 }, { opacity: 0, offset: .4 }, { opacity: 0 }], { duration: T, fill: 'forwards' }); });
  await espera(T + 40); mapa();
  const t = document.createElement('div'); t.className = 'telon'; app.append(t); t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-out', fill: 'forwards' }).onfinish = () => t.remove();
  app.querySelectorAll('.mPan>.cab,.mPan li,.cnF').forEach((e, i) => e.animate([{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }], { duration: 460, delay: 180 + i * 70, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
  await espera(900); ocupado = false;
}
/* al caso: todo se oscurece y el caso abre desde el mismo color */
async function alCaso(id) { if (ocupado) return; ocupado = true; const [c, k] = id.split('.').map(Number), ruta = J.capitulos.find((x) => x.n === c).casos.find((x) => x.n === k).ruta; P.empieza(J.id, id);
  const t = document.createElement('div'); t.className = 'telon'; app.append(t); if (!REDUCE) await t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-in', fill: 'both' }).finished; GRANDE.abre(`${ruta}/`); }
async function atras() { enMapa = false; sel = llave = destino = null; paso = 'inicio'; try { history.replaceState(null, '', location.pathname); } catch { /* maqueta */ } const t = document.createElement('div'); t.className = 'telon'; app.append(t); if (!REDUCE) await t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: 'both' }).finished; portada(); app.append(t); t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: REDUCE ? 1 : 420, fill: 'forwards' }).onfinish = () => t.remove(); }

/* ---------- toques ---------- */
const alPorta = async (t) => { try { await navigator.clipboard.writeText(t); return true; } catch { const a = Object.assign(document.createElement('textarea'), { value: t }); a.style.cssText = 'position:fixed;opacity:0;font-size:16px'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* sin permiso */ } a.remove(); return ok; } };
app.addEventListener('click', async (e) => {
  if (ocupado) return; const cap = e.target.closest('button[data-cap]'), caso = e.target.closest('[data-caso]'), b = e.target.closest('[data-a]');
  const cerr = e.target.closest('[data-llave]'), nota = e.target.closest('[data-nota]');
  /* igual que al acabar un caso: color, halo y qué hacer con la nota. El mensaje sale en el centro del pie, y el equipo y el botón se apartan los dos mientras tanto (Alberto, 2-1) */
  if (nota) { const pie = nota.closest('.pieM'); if (pie.querySelector('.cnM')) return; const ok = await alPorta(P.texto(J.id, J.enlace, nota.dataset.nota)), m = document.createElement('span'); m.className = `cnM${ok ? '' : ' no'}`; m.setAttribute('role', 'status'); m.innerHTML = `${ok ? OK : COPIA}<span>${ok ? 'Pégala en el aula virtual' : 'No se ha copiado'}</span>`; pie.append(m);
    if (!REDUCE) [...m.children].forEach((x) => x.animate([{ opacity: 0, translate: '0 5px' }, { opacity: 1, translate: '0 0' }], { duration: 240, delay: 120, fill: 'backwards' }));
    setTimeout(() => { if (!m.isConnected) return; if (REDUCE) return m.remove(); m.classList.add('va'); m.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: .97 }], { duration: 240, easing: 'ease-in', fill: 'forwards' }).onfinish = () => m.remove(); }, 3200); return; }
  if (cap) { sel = +cap.dataset.cap; llave = null; return mapa(true); }
  const an = e.target.closest('[data-antes]'); if (an) { /* cerrado: solo contesta su candado */ const q = an.closest('li').querySelector('.nd svg'); if (q && !REDUCE) q.animate([{ rotate: '0deg' }, { rotate: '-14deg' }, { rotate: '11deg' }, { rotate: '-6deg' }, { rotate: '0deg' }], { duration: 420, easing: 'ease-in-out' }); return; }
  if (cerr) return pideLlave(cerr);
  if (caso) return alCaso(caso.dataset.caso); const g = e.target.closest('[data-g]');
  if (g) { if (g._o) return; g._o = 1; const s = trasGrande; GRANDE.apunta(g.dataset.g === '1'); if (g.dataset.g === '1') await GRANDE.pone(); if (s === 'entra') { paso = 'inicio'; return entra(); } return pinta(s); }
  if (!b) return; const a = b.dataset.a;
  if (paso === 'inicio' && !enMapa && ['entra', 'equipo', 'pega'].includes(a) && pregunta()) { trasGrande = a; return pinta('grande'); }
  if (a === 'entra') return entra(); if (a === 'portada') return atras(); if (a === 'capitulos') { sel = null; return mapa(true); }
  if (a === 'inicio') pend = null;
  pinta(a);
});
/* entra un equipo. Si con eso se pierde la partida de otro, antes se avisa; si es la nota del mismo equipo, se juntan y no se pierde nada */
const pisa = (x) => hay() && !(x.p && P.mismo(x.p.equipo, hay().equipo));
function acepta() { const x = pend; pend = null; if (x.p) P.recibe(J.id, x.p, J.cajas); else { P.borra(J.id, J.cajas); P.nueva(J.id, x.equipo); } saluda = Date.now() + 5200; paso = 'inicio'; return entra(); }
const llega = (x) => { pend = x; return pisa(x) ? pinta('aviso') : acepta(); };
/* mantener pulsado: se llena en 1,2 s y, si se suelta antes, se vacía y dice cómo se hace, igual que «Saltar tutorial» (Alberto, 2-1). Con teclado, igual (Intro o espacio). Un lector de pantalla no puede mantener: le vale su clic */
let suj = 0; const MAN = 1200;
const sujeta = (b) => { if (suj || ocupado) return; b.classList.add('va'); clearTimeout(b._t); b.firstElementChild.textContent = b.dataset.t; suj = setTimeout(() => { suj = 0; b.classList.add('ya'); acepta(); }, MAN); };
const suelta = () => { if (!suj) return; clearTimeout(suj); suj = 0; const b = $('.man'); if (b) { const s = b.firstElementChild; b.classList.remove('va'); s.textContent = 'Mantén pulsado'; b._t = setTimeout(() => { s.textContent = b.dataset.t; }, 2200); } };
app.addEventListener('pointerdown', (e) => { const b = e.target.closest('.man'); if (b && !e.button) sujeta(b); }); ['pointerup', 'pointercancel', 'blur'].forEach((t) => addEventListener(t, suelta));
app.addEventListener('keydown', (e) => { const b = e.target.closest('.man'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (!e.repeat) sujeta(b); } }); addEventListener('keyup', suelta); app.addEventListener('contextmenu', (e) => { if (e.target.closest('.man')) e.preventDefault(); });
app.addEventListener('click', (e) => { if (e.target.closest('.man') && !e.detail && !e.pointerType && !suj && pend) acepta(); });
const NO_VALE = 'Esa nota no vale. Cópiala otra vez.', mal = (f, t) => { f.classList.remove('mal'); void f.offsetWidth; f.classList.add('mal'); const d = app.querySelector('.dice'); if (d) { d.textContent = t; d.classList.add('mal'); } const x = f.elements.x; x.setSelectionRange(0, x.value.length, 'backward'); x.scrollLeft = 0; };
app.addEventListener('submit', (e) => {
  e.preventDefault(); const f = e.target, x = f.elements.x.value;
  if (f.dataset.f === 'equipo') { const eq = P.limpiaEquipo(x).trimEnd(); if (!eq) return mal(f, 'Escribe un nombre'); f.elements.x.blur(); return llega({ equipo: eq }); }
  if (f.dataset.f === 'pega') { const p = P.leeTexto(J.id, x); if (!p) return mal(f, NO_VALE); f.elements.x.blur(); return llega({ p }); }
  if (f.dataset.f === 'llave') { const [c, k] = llave.split('.').map(Number); if (P.huellaLlave(J.id, llave, x) !== capDe(c).casos.find((q) => q.n === k).llave) return mal(f, 'No coincide. Revísala.'); const id = llave; llave = null; P.abre(J.id, id); f.elements.x.blur(); return alCaso(id); }
});
app.addEventListener('input', (e) => { const f = e.target.closest('.campo'); if (!f) return; f.classList.remove('mal'); if (f.dataset.f === 'llave') { encaja(e.target); const d = app.querySelector('.dice'); if (d.classList.contains('mal')) { d.textContent = PIDE; d.classList.remove('mal'); } } if (f.dataset.f === 'equipo') { const i = e.target, v = P.limpiaEquipo(i.value); if (v !== i.value && v !== i.value.trimEnd()) { const k = i.selectionStart; i.value = v; i.setSelectionRange(k, k); } } });

/* ---------- arranque ---------- */
let ancho = 0, alto = 0;
/* el teclado del móvil cambia el alto: mientras se escribe no se recoloca nada */
const alGirar = () => { if (ocupado || innerWidth === ancho && document.activeElement?.tagName === 'INPUT') return; if (innerWidth === ancho && innerHeight === alto) return; ancho = innerWidth; alto = innerHeight; mide(); enMapa ? mapa() : portada(); };
mide(); ancho = innerWidth; alto = innerHeight;
/* el botón del cuestionario del aula virtual abre …/#capitulo=2&partida=XXXX (o solo #capitulo=2 si aún no hay nota). Con partida, la portada
   enseña el equipo un momento y se entra sola a ese capítulo. Si en el aparato hay la de otro equipo, antes se avisa de que se borrará */
const AULA = /^#(capitulo|partida)=/i, deFuera = AULA.test(location.hash) ? new URLSearchParams(location.hash.slice(1)) : null;
if (deFuera) {
  try { history.replaceState(null, '', location.pathname); } catch { /* maqueta */ }
  const n = +deFuera.get('capitulo'), t = deFuera.get('partida'), p = t && P.leeTexto(J.id, t), otro = p && pisa({ p }), bien = p && !otro && P.recibe(J.id, p, J.cajas);
  if (deFuera.has('capitulo') && capDe(n) && listo(capDe(n))) destino = n;
  if (otro) { pend = { p }; paso = 'aviso'; } else if (t && !bien) paso = 'pega';
  portada(); if (t && !bien && !otro) mal($('.campo'), NO_VALE);
  if (bien) Promise.race([document.fonts.ready, espera(1500)]).then(() => espera(1500)).then(() => { if (!enMapa && !ocupado && paso === 'inicio') entra(); });
} else if (Q.has('mapa') && hay()) { situa(hay()); mapa(); } else portada();
addEventListener('resize', alGirar); addEventListener('hashchange', () => { if (AULA.test(location.hash)) location.reload(); }); addEventListener('pageshow', (e) => { if (e.persisted) { ocupado = false; app.querySelectorAll('.telon,.vis').forEach((t) => t.remove()); enMapa ? mapa() : portada(); } });
navigator.storage?.persist?.().catch(() => {});
Promise.race([document.fonts.ready, espera(1500)]).then(() => { if (!enMapa && J.paisaje) PAISAJE.encaja($('.cent')); document.body.classList.add('listo'); });
})();
