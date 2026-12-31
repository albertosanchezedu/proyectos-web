/* LO QUE DICE LA INTERROGACIÓN, EN UN SOLO SITIO (Alberto, 31-12). Se cambia aquí y cambia en todos: los casos, la portada de cada juego, la de la saga y los banners del aula virtual.
   html(): la tarjeta de «?». titulo: el del juego, tal cual sale en la portada (PAISAJE.logo), nunca «Dualito en juego»; extra: un botón propio de la pantalla (p. ej. «Reiniciar caso»).
   pie: la línea pequeña de abajo. */
{
  const AUTOR = 'Alberto Sánchez Cabanillas', WEB = 'https://albertoideando.com', CARGO = 'Docente de Comercio y Marketing';
  const DERECHOS = '© Todos los derechos reservados';
  globalThis.CREDITOS = {
    autor: AUTOR, pie: `© ${AUTOR}`,
    html: ({ titulo = '', extra = '' } = {}) => `<div class="fCrT">${titulo}</div><div class="fCrA"><span>Creado por</span><a href="${WEB}" target="_blank" rel="noopener">${AUTOR}</a><span>${CARGO}</span></div>${extra}<small class="fCrD">${DERECHOS}</small>`,
  };
}
