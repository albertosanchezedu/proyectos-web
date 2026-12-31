/* LO QUE DICE LA INTERROGACIÓN, EN UN SOLO SITIO (Alberto, 31-12). Se cambia aquí y cambia en todos: los casos, la portada de cada juego, la de la saga y los banners del aula virtual.
   html(): la tarjeta de «?». visor: la cara de Dualito de esa pantalla; juego: «Dualito y la…», ya escapado; extra: un botón propio de la pantalla (p. ej. «Reiniciar caso»).
   pie: la línea pequeña de abajo. */
{
  const AUTOR = 'Alberto Sánchez Cabanillas', WEB = 'https://albertoideando.com', CARGO = 'Docente de Comercio y Marketing', SAGA = 'Dualito en juego';
  const DERECHOS = `© El concepto, los personajes, el diseño, los textos y el código de «${SAGA}» son propiedad de ${AUTOR}. Todos los derechos reservados.`;
  globalThis.CREDITOS = {
    autor: AUTOR, pie: `© ${AUTOR}`,
    html: ({ visor = '', juego = '', extra = '' } = {}) => `<b class="fCrT">${visor}${SAGA}</b><em>${juego}</em><p>Creado por <a href="${WEB}" target="_blank" rel="noopener">${AUTOR}</a><br>${CARGO}</p>${extra}<small>${DERECHOS}</small>`,
  };
}
