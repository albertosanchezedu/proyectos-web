/* LO QUE DICE LA INTERROGACIÓN, EN UN SOLO SITIO (Alberto, 31-12). Se cambia aquí y cambia en todos: los casos, la portada de cada juego, la de la saga y los banners del aula virtual.
   html(): la tarjeta de «?». titulo: el del juego, tal cual sale en la portada (PAISAJE.logo), nunca «Dualito en juego»; extra: un botón propio de la pantalla (p. ej. «Reiniciar caso»).
   pie: la línea pequeña de abajo. */
{
  const AUTOR = 'Alberto Sánchez Cabanillas', WEB = 'https://albertoideando.com', CARGO = 'Docente de Comercio y Marketing';
  const DERECHOS = '© Todos los derechos reservados';
  globalThis.CREDITOS = {
    autor: AUTOR, pie: `© ${AUTOR}`,
    html: ({ titulo = '', extra = '' } = {}) => `<div class="fCrT">${titulo}</div><div class="fCrA"><span>Creado por</span><a href="${WEB}" target="_blank" rel="noopener" aria-label="${AUTOR}. ${CARGO}. Su web (se abre en otra pestaña)"><b>${AUTOR}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9l6-6M4.200 3H9v4.800"/></svg></b><span>${CARGO}</span></a></div>${extra}<small class="fCrD">${DERECHOS}</small>`,
  };
}
/* nada se selecciona, se arrastra ni abre el menú del móvil, tampoco con doble toque o dejando el dedo. Solo los campos donde se escribe (motor/progreso/visor.css lleva la misma norma en CSS) */
for(const ev of ['dragstart','selectstart','contextmenu'])addEventListener(ev,(e)=>{const t=e.target.nodeType===1?e.target:e.target.parentElement;if(!t?.closest('input,textarea,[contenteditable]'))e.preventDefault()});
/* con teclado se ve el aro de foco; con ratón o dedo, no (html.tec, motor/estilos/cristal.css) */
addEventListener('keydown',(e)=>{if(e.key==='Tab'||e.key.startsWith('Arrow'))document.documentElement.classList.add('tec')},true);
addEventListener('pointerdown',()=>document.documentElement.classList.remove('tec'),true);
