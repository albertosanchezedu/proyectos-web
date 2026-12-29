/* Coordenadas del caso (fracciones 0-1 de cada foto 16:9).
   COORD: pistas, señuelos, chispas y objetos por escenario. PUERTA: hueco de la puerta medido sobre la foto (luz al llamar).
   Zonas prohibidas (validador y FLzonas): y < 0,14 (barra en móvil) y la esquina x > 0,82 e y > 0,78 (visor de Dualito). */
window.COORD={
 inv_oficina:{pistas:[[.372,.785],[.505,.74],[.78,.745]],tut:[.447,.655,.115,.175],tutPista:1,cosas:[[.599,.76],[.677,.68,.05,.1],[.7,.805,.08,.06],[.577,.63],[.746,.46],[.18,.69,.07,.07],[.08,.65,.1,.14],[.12,.38,.18,.26],[.557,.32,.06,.12],[.055,.84,.08,.12]]},
 inv_acera:{ini:.8,pistas:[[.8125,.69],[.895,.709],[.805,.88],[.84,.565]],cosas:[[.345,.55,.09,.22],[.491,.675,.06,.12],[.24,.7,.1,.12],[.371,.79],[.33,.785,.04,.07],[.02,.46,.06,.14],[.5,.335,.26,.08],[.733,.65,.06,.28]]}};
window.PUERTA={puerta_h:[[.1458,.3241],[.2,.3648],[.1484,.963],[.0849,.972],[.0865,.946],[.099,.7426]],puerta_v:[[.4175,.2385],[.5775,.2742],[.4275,.7231],[.2438,.7346],[.2525,.7087],[.2938,.5269]]};
