/* Portada del juego y mapa de capítulos. Lee window.JUEGO (lo escribe construir-juego.mjs) y la partida (partida.js).
   Pasos de la portada: inicio → equipo | pega | extras → equipos | borrar. En pantalla: «partida» es lo que copia el alumnado y «contraseña», lo que da el docente (por dentro, llave). Todo ocurre en el mismo hueco: nada salta y nada se abre encima.
   Del visor de Dualito se pasa al mapa: el mapa ES el interior de su visor. */
(() => {
const J = window.JUEGO, P = window.PARTIDA, app = document.getElementById('app'), Q = new URLSearchParams(location.search);
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sv = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SIG = sv('<path d="M9.500 6l6 6-6 6"/>'), ATR = sv('<path d="M14.500 6l-6 6 6 6"/>'), CAND = sv('<rect x="5" y="11" width="14" height="9.500" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), OK = sv('<path d="M5 12.500l4.500 4.500L19 7.500"/>');
const JUGAR = sv('<path d="M8 5.500v13L18.500 12z" fill="currentColor"/>'), AJUS = sv('<path d="M4 8h8M18 8h2M4 16h2M12 16h8"/><circle cx="15" cy="8" r="2.600"/><circle cx="9" cy="16" r="2.600"/>'), METE = sv('<path d="M13 4h4.500A2.500 2.500 0 0 1 20 6.500v11a2.500 2.500 0 0 1-2.500 2.500H13M4 12h10M10 8l4 4-4 4"/>'), COPIA = sv('<rect x="9" y="9" width="11" height="11" rx="2.500"/><path d="M5 15H4.500A1.500 1.500 0 0 1 3 13.500v-9A1.500 1.500 0 0 1 4.500 3h9A1.500 1.500 0 0 1 15 4.500V5"/>'), GRANDE_IC = sv('<path d="M4 9V5.500A1.500 1.500 0 0 1 5.500 4H9M15 4h3.500A1.500 1.500 0 0 1 20 5.500V9M20 15v3.500a1.500 1.500 0 0 1-1.500 1.500H15M9 20H5.500A1.500 1.500 0 0 1 4 18.500V15"/>'), COMPARTE = sv('<path d="M12 15V3M8 6.500L12 3l4 3.500M8 10H6.500A1.500 1.500 0 0 0 5 11.500v8A1.500 1.500 0 0 0 6.500 21h11a1.500 1.500 0 0 0 1.500-1.500v-8a1.500 1.500 0 0 0-1.500-1.500H16"/>'), MASPAN = sv('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>'), GENTE = sv('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 4.800a3.500 3.500 0 0 1 0 6.400M18.500 14.500A6.500 6.500 0 0 1 21.500 20"/>'), CUBO = sv('<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13"/>');
const CARA = '<span class="cara"><span class="ojos"><i></i><i></i></span></span>', REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches, TACTIL = matchMedia('(pointer: coarse)').matches;
/* «ANA LUIS Y MARTA» → «Ana Luis y Marta» */
const nom = (t) => esc(t.toLowerCase().replace(/(^| )(\S)/g, (m, a, b) => a + b.toUpperCase()).replace(/ (Y|E|De|Del|La)(?= )/g, (m) => m.toLowerCase()));
const espera = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (s) => app.querySelector(s);
const marca = () => { const [a, r] = PAISAJE.titulo(J.titulo); return `<div class="marca"><span>Dualito${a ? ` <span class="art">${a}</span>` : ''}</span><em>${r}</em></div>`; };

/* ---------- tamaño: las mismas medidas de diseño que el motor ---------- */
let movil = false;
const mide = () => { const W = innerWidth, H = innerHeight; movil = W / H < 1.05; const [a, b] = movil ? [393, 700] : [1440, 810]; document.documentElement.style.setProperty('--u', Math.min(W / a, H / b).toFixed(4) + 'px'); };

/* ---------- portada ---------- */
/* destino: el capítulo que pide el aula virtual. ajeno: se llega de allí sin partida y en el aparato hay la de alguien */
let paso = 'inicio', destino = null, ajeno = false;
const hay = () => P.lee(J.id);
const ACC = {
  inicio: () => hay() ? `${hay().equipo ? `<p class="eqn">Equipo <b>${nom(hay().equipo)}</b></p>` : ''}<button class="b p" data-a="entra">${JUGAR}<span class="cont">Continuar partida${hay().equipo ? `<em>${nom(hay().equipo)}</em>` : ''}</span></button>${ajeno ? `<button class="b s" data-a="equipos">${GENTE}No somos este equipo</button>` : `<button class="b s" data-a="extras">${AJUS}Extras</button>`}` : `<button class="b p" data-a="equipo">${JUGAR}Nueva partida</button><button class="b s" data-a="${P.equipos(J.id).length ? 'equipos' : 'pega'}">${P.equipos(J.id).length ? `${GENTE}Elegir equipo` : `${METE}Tengo una partida`}</button>`,
  equipo: () => `<form class="campo" data-f="equipo" style="--an:520"><input name="x" maxlength="${P.MAX_EQUIPO}" placeholder="Nombre del equipo" aria-label="Nombre del equipo" autocomplete="off" autocapitalize="characters" spellcheck="false" style="text-transform:uppercase"><button class="b p">Empezar</button></form><p class="dice mal" role="status"></p><button class="txt" style="margin-top:calc(-14*var(--u))" data-a="inicio">Volver</button>`,
  pega: () => `<form class="campo" data-f="pega" style="--an:560"><input name="x" placeholder="Pega tu nota" aria-label="Tu nota" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="b p">Abrir</button></form><p class="dice mal" role="status"></p><button class="txt" style="margin-top:calc(-14*var(--u))" data-a="${hay() && !ajeno ? 'extras' : 'inicio'}">Volver</button>`,
  extras: () => `<div class="par"><button class="b s" data-a="equipos">${GENTE}Cambiar equipo</button><button class="b s" data-a="pega">${METE}Pegar nota</button><button class="b s" data-a="copia" ${Object.keys(hay()?.casos || {}).length ? '' : 'disabled'}>${COPIA}Copiar nota</button><button class="b s" data-a="borrar">${CUBO}Borrar partida</button></div><button class="txt" data-a="inicio">Volver</button>`,
  equipos: () => `<div class="par eqs">${P.equipos(J.id).map((n) => `<button class="b s" data-eq="${esc(n)}"><span>${nom(n)}</span></button>`).join('')}</div><div class="par"><button class="b s" data-a="equipo">${JUGAR}Equipo nuevo</button><button class="b s" data-a="pega">${METE}Pegar nota</button></div><button class="txt" data-a="${hay() && !ajeno ? 'extras' : 'inicio'}">Volver</button>`,
  /* lo primero al empezar o continuar, antes del nombre (Alberto, 31-12). Quien dice que no, no la vuelve a ver en esa pestaña */
  grande: () => GRANDE.icono() ? `<p class="preg gra">Para verlo en grande</p><ol class="pin"><li>Toca ${COMPARTE}<b>Compartir</b><small>Si no lo ves, está en «···»</small></li><li>Elige ${MASPAN}<b>Añadir a pantalla de inicio</b></li><li>Abre el juego desde su icono</li></ol><button class="b p" data-g="0">Seguir aquí</button>` : `<p class="preg gra">¿Lo vemos en grande?</p><button class="b p" data-g="1">${GRANDE_IC}Pantalla completa</button><button class="b s" data-g="0">Seguir así</button>`,
  borrar: () => { const e = hay()?.equipo; return `<p class="preg">${e ? `¿Borrar la partida de<br>${nom(e)}?` : '¿Borrar la partida?'}</p><div class="par"><button class="b s bor" data-a="borra">${CUBO}Sí, borrar</button><button class="b s" data-a="extras">No</button></div>`; },
};
let trasGrande = null;
/* una sola vez, en la portada. En el iPhone no hay botón que valga: se explica cómo ponerlo en la pantalla de inicio, y solo antes de tener partida, porque el icono guarda la suya aparte */
const pregunta = () => !GRANDE.contesto() && !GRANDE.si() && (GRANDE.admite() || GRANDE.icono() && !hay());
const PARRA = [{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }];
/* lo que se va se funde encima mientras entra lo nuevo: el hueco nunca se queda vacío */
function sombra(a) { const s = a.cloneNode(true), r = a.getBoundingClientRect(), q = app.getBoundingClientRect(); s.inert = true; s.style.cssText = `position:absolute;inset:auto;box-sizing:border-box;left:${r.left - q.left}px;top:${r.top - q.top}px;width:${r.width}px;height:${r.height}px;margin:0;z-index:4;pointer-events:none`; return () => { app.append(s); s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, easing: 'ease-out', fill: 'forwards' }).onfinish = () => s.remove(); }; }
function pinta(p) { paso = p; const a = $('.acc');
  if (!REDUCE && a.children.length) sombra(a)();
  a.innerHTML = ACC[p](); if (!REDUCE) [...a.children].forEach((e, i) => e.animate(PARRA, { duration: 300, delay: 100 + i * 40, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' })); a.querySelector('input,.b')?.focus({ preventScroll: true }); }
function portada() {
  app.className = `pag ${movil ? 'mv' : 'pc'}`;
  app.innerHTML = `<div class="halo ${J.paisaje ? 'cielo' : ''}"></div>${J.paisaje ? '' : '<i class="rayo r1"></i><i class="rayo r2"></i><i class="rayo r3"></i>'}${PAISAJE.html(J.paisaje)}<div class="cent">${CARA}${marca()}<div class="acc">${ACC[paso]()}</div></div><span class="pie">${CREDITOS.pie}</span>`;
  if (J.paisaje) PAISAJE.encaja($('.cent')); PAISAJE.arranca(app, parseFloat(document.documentElement.style.getPropertyValue('--u')));
}

/* ---------- capítulos y casos: dos pantallas con las mismas filas y una sola pregunta cada una ----------
   sel === null: «Elige un capítulo». sel === n: los casos de ese capítulo. En un capítulo se entra siempre; lo que va cerrado con contraseña es cada caso. llave: el caso cuya fila es ahora el hueco de la contraseña */
let sel = null, llave = null, enMapa = false;
const capDe = (n) => J.capitulos.find((c) => c.n === n), listo = (c) => c.casos.some((k) => k.ruta);
/* el capítulo por donde se sigue: el del caso a medias o el último; si ese ya está entero, el siguiente que tenga casos */
const entero = (c, p) => c.casos.length > 0 && c.casos.every((k) => p.casos[`${c.n}.${k.n}`] != null);
function sigueEn(p) { const n = +(p.curso || p.ult).split('.')[0], c = capDe(n), s = J.capitulos.find((x) => x.n > n); return !p.curso && c && entero(c, p) && s && listo(s) ? s.n : n; }
function situa(p) {
  sel = llave = null; const m = destino ?? Q.get('mapa'), n = m !== null ? +m : p.curso || p.ult ? sigueEn(p) : null, c = n === null ? null : capDe(n); if (!c || !listo(c)) return; sel = n;
  const id = `${n}.${Q.get('caso') || toca(c, p)?.n}`; if (!p.curso?.startsWith(n + '.') && c.casos.some((k) => k.ruta && `${n}.${k.n}` === id) && !P.puede(J, p, id)) llave = id; }
/* el primer caso sin resolver que ya se puede jugar */
const toca = (c, p) => c.casos.find((k) => k.ruta && p.casos[`${c.n}.${k.n}`] == null);
/* t: el título de un caso o el capítulo entero, que lleva encima «Capítulo 2» y a la izquierda su objeto (portada/capitulo-<n>.webp) */
const nomCap = (c) => c.n ? `Capítulo ${c.n}` : 'Prólogo';
const fila = (n, t, der, cl, at, extra = '') => `<li${extra && ' class="dos"'}><button class="fl ${cl}" ${at}><i>${n}</i><span>${t.titulo ? `<small>${nomCap(t)}</small>${esc(t.titulo)}` : esc(t)}</span><em>${der}</em></button>${extra}</li>`;
/* «Copiar nota»: un solo botón, en el último caso resuelto, porque lleva la nota de todos los hechos del capítulo (docs/AULA_VIRTUAL.md) */
const botNota = (id) => `<button class="cn" data-nota="${id}" aria-label="Copiar nota">${COPIA}<span>Copiar nota</span></button>`;
function filas(p) {
  if (sel === null) return J.capitulos.map((c) => { const id = c.n, n = c.objeto ? `<img src="img/${esc(c.objeto)}" alt="">` : c.n || 'P'; return listo(c) ? fila(n, c, entero(c, p) ? OK : SIG, 'ab', `data-cap="${id}"`) : fila(n, c, 'Pronto', 'no', 'disabled'); }).join('');
  const c = capDe(sel), sig = toca(c, p), fin = [...c.casos].reverse().find((k) => p.casos[`${c.n}.${k.n}`] != null), aMedias = p.curso?.startsWith(c.n + '.');
  return c.casos.map((k) => { const id = `${c.n}.${k.n}`, pts = p.casos[id]; if (!k.ruta) return fila(k.n, k.titulo, 'Pronto', 'no', 'disabled');
    if (llave === id) return `<li><form class="fl campo" data-f="llave"><i>${k.n}</i><input name="x" placeholder="Contraseña" aria-label="Contraseña de ${esc(k.titulo)}" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="b p">Entrar</button></form></li>`;
    if (!P.puede(J, p, id)) return fila(k.n, k.titulo, CAND, 'cerr', `data-llave="${id}" aria-label="${esc(k.titulo)}, cerrado con contraseña"`); const cur = p.curso === id, ya = cur || !aMedias && k === sig;
    return fila(k.n, k.titulo, cur ? 'Continuar' + JUGAR : pts != null ? `${pts} de 100` : 'Jugar' + JUGAR, ya ? 'ab ya' : 'ab', `data-caso="${id}"`, k === fin ? botNota(id) : ''); }).join('');
}
/* las motas que flotan al abrir un reto (.bok .pt en motor/juego/base.html) */
const POLVO = `<span class="polvo" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="--x:${(i * 37 + 9) % 100}%;--y:${(i * 61 + 17) % 100}%;--t:${3 + i % 4};--d:${16 + i * 7 % 13}s;--r:-${i * 5 % 23}s"></i>`).join('')}</span>`;
function mapa(anima) {
  const p = hay(); if (!p) { enMapa = false; portada(); return; } enMapa = true;
  const c = sel === null ? null : capDe(sel), sale = anima && !REDUCE && $('.lista') && sombra($('.lista')); app.className = `pag mapa ${movil ? 'mv' : 'pc'}`;
  app.innerHTML = `${POLVO}<button class="at" data-a="${c ? 'capitulos' : 'portada'}" aria-label="${c ? 'Ver los capítulos' : 'Volver a la portada'}">${ATR}</button><span class="eq">${nom(p.equipo)}</span><div class="lista">${c?.objeto ? `<img class="obj" src="img/${esc(c.objeto)}" alt="">` : CARA}<h1>${c ? `<small>${nomCap(c)}</small>${esc(c.titulo)}` : 'Elige un capítulo'}</h1><p class="dice" role="status">${llave !== null ? `Pide a tu docente la contraseña de «${esc(c.casos.find((k) => `${c.n}.${k.n}` === llave).titulo)}»` : c ? 'Elige un caso' : ''}</p><ol>${filas(p)}</ol></div>`;
  if (anima && !REDUCE) app.querySelectorAll('.lista>*:not(ol),.lista li').forEach((e, i) => e.animate(PARRA, { duration: 340, delay: 90 + i * 35, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
  if (sale) sale();
  if (llave !== null && !TACTIL) $('.campo input').focus({ preventScroll: true });
}

/* ---------- de los ojos al mapa: la cara crece, los ojos salen por los lados y dentro se enciende el mapa. Capas planas, como TR.visor en flujos.js ---------- */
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
    an(e, [pos(M[0], o.dx, o.dy, Math.max(.08, Math.min(1, o.al))), pos(M[1], o.dx, o.dy, 1), pos(M[2], s * 70 / 150, 0, 1)]); e.animate([{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0, offset: .9 }, { opacity: 0 }], { duration: T, fill: 'forwards' }); });
  await espera(T + 40); mapa();
  const t = document.createElement('div'); t.className = 'telon'; app.append(t); t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-out', fill: 'forwards' }).onfinish = () => t.remove();
  app.querySelectorAll('.lista>*:not(ol),.lista li').forEach((e, i) => e.animate([{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }], { duration: 460, delay: 180 + i * 70, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
  await espera(900); ocupado = false;
}
/* al caso: todo se oscurece y el caso abre desde el mismo color */
async function alCaso(id) { if (ocupado) return; ocupado = true; const [c, k] = id.split('.').map(Number), ruta = J.capitulos.find((x) => x.n === c).casos.find((x) => x.n === k).ruta; P.empieza(J.id, id);
  const t = document.createElement('div'); t.className = 'telon'; app.append(t); if (!REDUCE) await t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-in', fill: 'both' }).finished; GRANDE.abre(`${ruta}/`); }
async function atras() { enMapa = false; sel = llave = destino = null; ajeno = false; paso = 'inicio'; try { history.replaceState(null, '', location.pathname); } catch { /* maqueta */ } const t = document.createElement('div'); t.className = 'telon'; app.append(t); if (!REDUCE) await t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: 'both' }).finished; portada(); app.append(t); t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: REDUCE ? 1 : 420, fill: 'forwards' }).onfinish = () => t.remove(); }

/* ---------- toques ---------- */
const alPorta = async (t) => { try { await navigator.clipboard.writeText(t); return true; } catch { const a = Object.assign(document.createElement('textarea'), { value: t }); a.style.cssText = 'position:fixed;opacity:0;font-size:16px'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* sin permiso */ } a.remove(); return ok; } };
app.addEventListener('click', async (e) => {
  if (ocupado) return; const cap = e.target.closest('[data-cap]'), caso = e.target.closest('[data-caso]'), b = e.target.closest('[data-a]');
  const cerr = e.target.closest('[data-llave]'), nota = e.target.closest('[data-nota]');
  if (nota) { if (nota._t) return; const ok = await alPorta(P.texto(J.id, J.enlace, nota.dataset.nota)), d = $('.lista .dice'), s = nota.querySelector('span'); nota.classList.toggle('hecho', ok); if (ok) { nota.querySelector('svg').outerHTML = OK; s.textContent = 'Copiada'; } else d.textContent = 'No se ha copiado. Prueba otra vez.';
    nota._t = setTimeout(() => { nota._t = 0; if (!nota.isConnected) return; nota.classList.remove('hecho'); nota.querySelector('svg').outerHTML = COPIA; s.textContent = 'Copiar nota'; if (!ok) d.textContent = 'Elige un caso'; }, ok ? 1900 : 4000); return; }
  if (cap) { sel = +cap.dataset.cap; llave = null; return mapa(true); }
  if (cerr) { llave = cerr.dataset.llave; mapa(); return $('.campo input').focus({ preventScroll: true }); }
  if (caso) return alCaso(caso.dataset.caso); const eq = e.target.closest('[data-eq]'); if (eq) return P.cambiaA(J.id, eq.dataset.eq, J.cajas) ? (ajeno = false, entra()) : undefined; const g = e.target.closest('[data-g]');
  if (g) { if (g._o) return; g._o = 1; const s = trasGrande; GRANDE.apunta(g.dataset.g === '1'); if (g.dataset.g === '1') await GRANDE.pone(); if (s === 'entra') { paso = 'inicio'; return entra(); } return pinta(s); }
  if (!b) return; const a = b.dataset.a;
  if (paso === 'inicio' && !enMapa && ['entra', 'equipo', 'equipos', 'pega'].includes(a) && pregunta()) { trasGrande = a; return pinta('grande'); }
  if (a === 'entra') return entra(); if (a === 'portada') return atras(); if (a === 'capitulos') { sel = null; return mapa(true); }
  if (a === 'borra') { P.borra(J.id, J.cajas); return pinta('inicio'); }
  if (a === 'copia') { const ok = await alPorta(P.texto(J.id, J.enlace, hay().casos[hay().ult] != null ? hay().ult : Object.keys(hay().casos).pop())); if (!b.isConnected || b._t) return; b.style.width = b.offsetWidth + 'px'; b.innerHTML = ok ? `${OK}Copiada` : 'No se ha copiado'; b._t = setTimeout(() => { b._t = 0; if (b.isConnected) { b.innerHTML = COPIA + 'Copiar nota'; b.style.width = ''; } }, 1900); return; }
  pinta(a);
});
const NO_VALE = 'Esa nota no vale. Cópiala otra vez.', mal = (f, t) => { f.classList.remove('mal'); void f.offsetWidth; f.classList.add('mal'); const d = app.querySelector('.dice'); if (d) { d.textContent = t; d.classList.add('mal'); } const x = f.elements.x; x.setSelectionRange(0, x.value.length, 'backward'); x.scrollLeft = 0; };
app.addEventListener('submit', (e) => {
  e.preventDefault(); const f = e.target, x = f.elements.x.value;
  if (f.dataset.f === 'equipo') { const eq = P.limpiaEquipo(x).trimEnd(); if (!eq) return mal(f, ''); if (hay()?.equipo === eq || P.equipos(J.id).includes(eq)) return mal(f, 'Ya hay un equipo con ese nombre'); P.aparta(J.id, J.cajas); P.nueva(J.id, eq); f.elements.x.blur(); return entra(); }
  if (f.dataset.f === 'pega') { const p = P.leeTexto(J.id, x); if (!p || !P.recibe(J.id, p, J.cajas)) return mal(f, NO_VALE); f.elements.x.blur(); return entra(); }
  if (f.dataset.f === 'llave') { const [c, k] = llave.split('.').map(Number); if (P.huellaLlave(J.id, llave, x) !== capDe(c).casos.find((q) => q.n === k).llave) return mal(f, 'Esa contraseña no abre este caso'); const id = llave; llave = null; P.abre(J.id, id); f.elements.x.blur(); return alCaso(id); }
});
app.addEventListener('input', (e) => { const f = e.target.closest('.campo'); if (!f) return; f.classList.remove('mal'); if (f.dataset.f === 'equipo') { const i = e.target, v = P.limpiaEquipo(i.value); if (v !== i.value.toUpperCase()) i.value = v; } });

/* ---------- arranque ---------- */
let ancho = 0, alto = 0;
/* el teclado del móvil cambia el alto: mientras se escribe no se recoloca nada */
const alGirar = () => { if (ocupado || innerWidth === ancho && document.activeElement?.tagName === 'INPUT') return; if (innerWidth === ancho && innerHeight === alto) return; ancho = innerWidth; alto = innerHeight; mide(); enMapa ? mapa() : portada(); };
mide(); ancho = innerWidth; alto = innerHeight;
/* el botón del cuestionario del aula virtual abre …/#capitulo=2&partida=XXXX (o solo #capitulo=2 si aún no hay nota). Con partida, la portada
   enseña el equipo un momento y se entra sola a ese capítulo. Sin ella, si en el aparato hay la de alguien, se pregunta quién juega */
const AULA = /^#(capitulo|partida)=/i, deFuera = AULA.test(location.hash) ? new URLSearchParams(location.hash.slice(1)) : null;
if (deFuera) {
  try { history.replaceState(null, '', location.pathname); } catch { /* maqueta */ }
  const n = +deFuera.get('capitulo'), t = deFuera.get('partida'), p = t && P.leeTexto(J.id, t), bien = p && P.recibe(J.id, p, J.cajas);
  if (deFuera.has('capitulo') && capDe(n) && listo(capDe(n))) destino = n;
  if (t && !bien) paso = 'pega'; else if (!t && hay()) ajeno = true;
  portada(); if (t && !bien) mal($('.campo'), NO_VALE);
  if (bien) Promise.race([document.fonts.ready, espera(1500)]).then(() => espera(1500)).then(() => { if (!enMapa && !ocupado && paso === 'inicio') entra(); });
} else if (Q.has('mapa') && hay()) { situa(hay()); mapa(); } else portada();
addEventListener('resize', alGirar); addEventListener('hashchange', () => { if (AULA.test(location.hash)) location.reload(); }); addEventListener('pageshow', (e) => { if (e.persisted) { ocupado = false; app.querySelectorAll('.telon,.vis').forEach((t) => t.remove()); enMapa ? mapa() : portada(); } });
navigator.storage?.persist?.().catch(() => {});
Promise.race([document.fonts.ready, espera(1500)]).then(() => { if (!enMapa && J.paisaje) PAISAJE.encaja($('.cent')); document.body.classList.add('listo'); });
})();
