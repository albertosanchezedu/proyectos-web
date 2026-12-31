/* La partida de un juego entero: equipo, casos abiertos y casos resueltos. Vive en el navegador y viaja en un código.
   Script clásico, sin import: lo cargan la portada del juego, cada caso y las pruebas (herramientas/probar-partida.mjs).
   Partida: {v:2, equipo:'LOS LINCES', abiertos:['2.1','2.2'], casos:{'2.1':85}, sellos:{'2.1':'7KQ2'}, curso:'2.2'|null, ult:'2.1'} */
(() => {
  const LETRAS = ' ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789'; // 38: las que admite el nombre del equipo
  const ALFA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';          // base 32 de Crockford: sin I, L, O ni U, que se confunden
  const VERSION = 2, MAX_EQUIPO = 24, MAX_CASOS = 6, MAX_CAP = 15;

  /** Resumen de un texto en 53 bits (cyrb53). No es criptografía: basta para que nadie lo deduzca a ojo. */
  const huella = (s, semilla = 0) => {
    let a = 0xdeadbeef ^ semilla, b = 0x41c6ce57 ^ semilla;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return 4294967296 * (2097151 & b) + (a >>> 0);
  };
  const sinTilde = (s) => String(s).toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'Ñ');
  const limpiaEquipo = (s) => [...sinTilde(s)].filter((c) => LETRAS.includes(c)).join('').replace(/\s+/g, ' ').trimStart().slice(0, MAX_EQUIPO);

  /* ---------- contraseñas de caso (por dentro, llaves) ---------- */
  const normaLlave = (s) => sinTilde(s).replace(/[^A-ZÑ0-9]/g, '');
  /** Lo que se publica de una llave: su huella, nunca la llave. */
  const huellaLlave = (juego, caso, llave) => huella(`${juego}|${caso}|${normaLlave(llave)}`, 7).toString(36);

  /* ---------- código de partida ---------- */
  const flujo = (semilla, n) => Array.from({ length: n }, (_, i) => huella(`${semilla}|${i}`, 31) % 32);
  const control = (juego, cuerpo) => { const h = huella(juego + '|' + cuerpo.join(), 11); return [h % 32, Math.floor(h / 32) % 32, Math.floor(h / 1024) % 32]; };

  function codigo(juego, p) {
    const datos = [], mete = (v, base) => datos.push([v, base]);
    mete(VERSION, 8);
    const eq = limpiaEquipo(p.equipo || '').trimEnd(); mete(eq.length, MAX_EQUIPO + 1); for (const c of eq) mete(LETRAS.indexOf(c), LETRAS.length);
    // de cada caso: 0 cerrado, 1 abierto, 2 resuelto (y sus puntos)
    const con = [...p.abiertos, ...Object.keys(p.casos)].map((id) => +id.split('.')[0]), tope = Math.max(0, ...con); mete(tope, MAX_CAP + 1);
    for (let c = 0; c <= tope; c++) {
      const si = con.includes(c); mete(si ? 1 : 0, 2); if (!si) continue;
      for (let k = 1; k <= MAX_CASOS; k++) { const id = `${c}.${k}`, pts = p.casos[id]; mete(pts != null ? 2 : p.abiertos.includes(id) ? 1 : 0, 3); if (pts != null) mete(Math.max(0, Math.min(100, Math.round(pts))), 101); }
    }
    // se amontona del último al primero, para que al leer salgan en orden; el 1 del fondo marca el final
    let n = 1n; for (const [v, base] of datos.reverse()) n = n * BigInt(base) + BigInt(v);
    const cuerpo = []; for (; n > 0n; n /= 32n) cuerpo.unshift(Number(n % 32n));
    const ctl = control(juego, cuerpo), f = flujo(ctl.join() + juego, cuerpo.length);
    return [...ctl, ...cuerpo.map((v, i) => v ^ f[i])].map((v) => ALFA[v]).join('').replace(/(.{4})(?=.)/g, '$1-');
  }

  /** Devuelve la partida, o null si el código está mal copiado o es de otro juego. */
  function descifra(juego, texto) {
    const v = [...String(texto).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0')].map((c) => ALFA.indexOf(c));
    if (v.length < 6 || v.length > 200 || v.includes(-1)) return null;
    const ctl = v.slice(0, 3), f = flujo(ctl.join() + juego, v.length - 3), cuerpo = v.slice(3).map((x, i) => x ^ f[i]);
    if (control(juego, cuerpo).join() !== ctl.join()) return null;
    let n = 0n; for (const x of cuerpo) n = n * 32n + BigInt(x);
    const saca = (base) => { const x = Number(n % BigInt(base)); n /= BigInt(base); return x; };
    if (saca(8) !== VERSION) return null;
    let equipo = ''; for (let i = saca(MAX_EQUIPO + 1); i > 0; i--) equipo += LETRAS[saca(LETRAS.length)];
    const p = { v: 2, equipo, abiertos: [], casos: {}, curso: null, ult: null }, tope = saca(MAX_CAP + 1);
    for (let c = 0; c <= tope; c++) { if (!saca(2)) continue; for (let k = 1; k <= MAX_CASOS; k++) { const id = `${c}.${k}`, q = saca(3); if (!q) continue; p.abiertos.push(id); if (q === 2) { p.casos[id] = saca(101); p.ult = id; } } }
    return n === 1n ? p : null;
  }

  /* ---------- guardar en el navegador ---------- */
  const caja = (juego) => `dualito:${juego}:partida`;
  const lee = (juego) => { try { const p = JSON.parse(localStorage.getItem(caja(juego)) || 'null'); return p && p.v === 2 && Array.isArray(p.abiertos) && p.casos ? p : null; } catch { return null; } };
  const guarda = (juego, p) => { try { localStorage.setItem(caja(juego), JSON.stringify(p)); return p; } catch { return null; } };
  const nueva = (juego, equipo) => guarda(juego, { v: 2, equipo: limpiaEquipo(equipo).trimEnd(), abiertos: [], casos: {}, curso: null, ult: null });
  const cambia = (juego, f) => { const p = lee(juego); if (!p) return null; f(p); return guarda(juego, p); };
  const abre = (juego, caso) => cambia(juego, (p) => { if (!p.abiertos.includes(caso)) p.abiertos.push(caso); });
  /** ¿Puede entrar este equipo en el caso? j: datos del juego (window.JUEGO) */
  const puede = (j, p, caso) => { const [c, k] = caso.split('.').map(Number), f = j.capitulos.find((x) => x.n === c)?.casos.find((x) => x.n === k); return !!f && (!f.llave || p.abiertos.includes(caso)); };
  const empieza = (juego, caso) => cambia(juego, (p) => { p.curso = caso; p.ult = caso; });
  /** Al repetir un caso se queda la mejor puntuación, con el sello (nota.js) de la partida que la consiguió. */
  const resuelve = (juego, caso, puntos, sello) => cambia(juego, (p) => { if (sello && !(p.casos[caso] >= puntos && p.sellos?.[caso])) p.sellos = { ...p.sellos, [caso]: sello }; p.casos[caso] = Math.max(p.casos[caso] ?? 0, puntos); p.ult = caso; if (p.curso === caso) p.curso = null; });
  /** El sello de un caso resuelto. Si la partida vino de otro aparato no lo trae: se crea uno y se queda. */
  const sello = (juego, caso, crea) => lee(juego)?.sellos?.[caso] || cambia(juego, (p) => { p.sellos = { ...p.sellos, [caso]: crea() }; })?.sellos[caso];
  /** Borra la partida y lo que hubiera a medias en cada caso (cajas: las claves que usa flujos.js). */
  const borra = (juego, cajas = []) => { try { [caja(juego), ...cajas].forEach((k) => localStorage.removeItem(k)); } catch { /* sin almacenamiento no hay nada que borrar */ } };

  /* ---------- lo que copia y pega el alumnado («Copiar nota», docs/AULA_VIRTUAL.md) ---------- */
  /** La partida y, si se pide un caso resuelto, su nota y la de los demás casos hechos de ese capítulo. Siempre la mejor nota de cada uno. */
  const texto = (juego, enlace, caso) => {
    const p = lee(juego), N = globalThis.NOTA; if (!p) return '';
    const c = codigo(juego, p).replaceAll('-', ''); if (!caso || p.casos[caso] == null) return c;
    const [cap, num] = caso.split('.'), notas = {};
    for (const id of Object.keys(p.casos)) { const [a, k] = id.split('.'); if (a === cap) notas[k] = N.codigo(`${enlace}/${a}-${k}`, p.casos[id], sello(juego, id, N.sello)); }
    return N.junta(c, notas, num);
  };
  /** Saca la partida de lo que se pega: con notas detrás o suelta, con guiones o espacios. */
  const leeTexto = (juego, t) => { const s = String(t).trim().replace(/\s+/g, '-'), n = globalThis.NOTA?.separa(s); return n?.partida ? descifra(juego, n.partida) : descifra(juego, s); };

  /* ---------- varios equipos en el mismo aparato: uno a la vista y los demás guardados aparte, con sus casos a medias ---------- */
  const cajon = (juego) => `dualito:${juego}:equipos`;
  const aparte = (juego) => { try { return JSON.parse(localStorage.getItem(cajon(juego)) || '{}') || {}; } catch { return {}; } };
  /** Los nombres de los guardados aparte, del más reciente al más antiguo. */
  const equipos = (juego) => Object.entries(aparte(juego)).sort((a, b) => b[1].t - a[1].t).map(([n]) => n);
  const aparta = (juego, cajas = []) => {
    const p = lee(juego); if (!p) return true;
    try {
      const o = aparte(juego), medias = {}; for (const k of cajas) { const v = localStorage.getItem(k); if (v) medias[k] = v; }
      o[p.equipo] = { p, medias, t: Date.now() }; localStorage.setItem(cajon(juego), JSON.stringify(o));
    } catch { return false; } // si no cabe, no se toca nada
    borra(juego, cajas); return true;
  };
  const cambiaA = (juego, equipo, cajas = []) => {
    if (!aparte(juego)[equipo] || !aparta(juego, cajas)) return null;
    const o = aparte(juego), x = o[equipo]; delete o[equipo]; if (!guarda(juego, x.p)) return null;
    try { for (const [k, v] of Object.entries(x.medias || {})) localStorage.setItem(k, v); localStorage.setItem(cajon(juego), JSON.stringify(o)); } catch { /* la partida ya está a la vista */ }
    return x.p;
  };
  const orden = (id) => { const [c, k] = (id || '0.0').split('.').map(Number); return c * 100 + k; };
  /** Llega una partida de fuera. Del mismo equipo: se juntan los casos con la mejor nota de cada uno. De otro: pasa a ser la que se ve. */
  const recibe = (juego, q, cajas = []) => {
    if (lee(juego)?.equipo !== q.equipo) { if (!aparte(juego)[q.equipo]) return aparta(juego, cajas) ? guarda(juego, q) : null; if (!cambiaA(juego, q.equipo, cajas)) return null; }
    return cambia(juego, (p) => {
      p.abiertos = [...new Set([...p.abiertos, ...q.abiertos])];
      for (const [k, v] of Object.entries(q.casos)) { if (p.casos[k] == null && p.curso === k) p.curso = null; if (!(p.casos[k] >= v)) { p.casos[k] = v; if (p.sellos) delete p.sellos[k]; } }
      if (orden(q.ult) > orden(p.ult)) p.ult = q.ult;
    });
  };
  const hayMemoria = () => { try { localStorage.setItem('dualito:prueba', '1'); localStorage.removeItem('dualito:prueba'); return true; } catch { return false; } };

  globalThis.PARTIDA = { huella, limpiaEquipo, normaLlave, huellaLlave, codigo, descifra, MAX_EQUIPO, lee, nueva, guarda, abre, puede, empieza, resuelve, sello, borra, texto, leeTexto, equipos, aparta, cambiaA, recibe, hayMemoria };
})();
