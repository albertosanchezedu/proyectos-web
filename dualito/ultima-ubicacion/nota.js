/* Código de nota: lo que el equipo copia al terminar y pega en el cuestionario del aula virtual. Guía: docs/AULA_VIRTUAL.md
   «7KQ2-M4XPTR»: las cuatro primeras salen al azar en cada partida; las seis últimas dicen la nota de ese caso.
   Cada nota tiene VAR finales distintos y cambian de un caso a otro, así que comparando códigos no se ve el patrón.
   Lo usan el juego (script normal) y herramientas/aula-virtual.mjs, que escribe el cuestionario con estas mismas cuentas.
   OJO: si cambian CLAVE, VAR, las cuentas o el enlace del juego, los cuestionarios ya repartidos dejan de reconocer las notas. */
globalThis.NOTA=(()=>{
 const AB='23456789BCDFGHJKMNPQRSTVWXYZ',VAR=6,CLAVE='pasillo-9/tarima-azul/k4'; // sin 0 O 1 I L ni vocales: ni se confunden ni salen palabras
 const mezcla=t=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
  a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return 4294967296*(2097151&b)+(a>>>0)};
 const letras=(n,l)=>{let s='';while(l--){s+=AB[n%AB.length];n=Math.floor(n/AB.length)}return s};
 const final=(caso,nota,v)=>letras(mezcla([CLAVE,caso,nota,v].join('|')),6);
 return {VAR,final,
  sello:()=>Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>AB[n%AB.length]).join(''),
  /* caso: su enlace («juego/2-1»). El sello es de la partida: copiar dos veces da siempre el mismo código */
  codigo:(caso,nota,sello)=>sello+'-'+final(caso,nota,mezcla(sello)%VAR),
  /* lo que copia el equipo: su partida, la nota de cada caso hecho del capítulo y, al final, la del caso copiado.
     junta('5D9QERVZ',{1:'NPTW-TNN2W7',2:'7KQ2-62KQTT'},2) → «5D9QERVZ-1NPTWTNN2W7-27KQ262KQTT-7KQ2-62KQTT». El cuestionario reparte cada nota en su caso */
  junta:(partida,notas,caso)=>[partida.replace(/-/g,''),...Object.keys(notas).sort((a,b)=>a-b).map(n=>n+notas[n].replace('-','')),notas[caso]].join('-'),
  /* al revés: {partida, notas, caso}, o null. Vale también «partida-sello-nota» y «sello-nota» */
  separa:texto=>{const m=String(texto).trim().toUpperCase().match(new RegExp(`^(?:([0-9A-HJKMNP-TV-Z]{6,200})-)?((?:[1-9][${AB}]{10}-)*)([${AB}]{4}-[${AB}]{6})$`));if(!m)return null;
   const notas={};let caso=null;for(const x of m[2].split('-'))if(x){notas[x[0]]=x.slice(1,5)+'-'+x.slice(5);if(notas[x[0]]==m[3])caso=+x[0]}return {partida:m[1]||'',notas,caso,nota:m[3]}},
  /* para el docente: qué caso y qué nota hay en un código, o null */
  lee:(codigo,casos)=>{const f=codigo.trim().toUpperCase().split('-').pop();for(const caso of casos)for(let n=0;n<=100;n++)for(let v=0;v<VAR;v++)if(final(caso,n,v)==f)return {caso,nota:n};return null}};
})();
