/* Página de prueba: mismo motor y mismo caso que el juego, pero solo con las charlas del personaje elegido (?p=taf) */
{
  const p = new URLSearchParams(location.search).get('p') || 'taf';
  CASO.gente = { ...CASO.gente, [p]: GENTE[p] };
  CASO.pasos = EMOCIONES[p].map(([, oye, frase], i) => {
    const w = oye.slice(0, 3).toLowerCase();
    return { k: 'charla', id: 'e' + i, fondo: 'acera', objetivo: 'Habla con ' + GENTE[p].nombre, lineas: [
      [p, `${p.toUpperCase()}_D0${i + 1}_der`, frase, { pos: { [w]: oye }, esc: { izq: p, dua: 'conDer', der: w } }], [w, oye, 'Así se ve cuando contesta otro.']] };
  });
}
