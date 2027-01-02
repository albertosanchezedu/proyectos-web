/* equipo · lo común a todos los retos en equipo: quién es cada uno, con quién se juega y el candado que se abre entre todos.
   Un reto en equipo nuevo hace R.tipo('nombre',{...R.enEquipo({…}),encargo,pinta,pulsa,bien,…}) y solo escribe lo suyo: qué se ve en «El caso» y en «Resolver».
   enEquipo recibe: cifras (del código), limpia(s) (vacía lo resuelto al cambiar de equipo), codigo(p,s) (el de lo que se ha hecho; null si falta), clave(p,s,i) (el bueno del equipo i) y hecha(p,s).
   Estado común: m ('dos', 'tres' o 'solos'), g (qué equipo es esta pantalla) y k (los códigos de los demás). p.dos y p.tres dicen si se puede jugar así. */
(()=>{const R=window.RETOS,e=R.esc,COL=R.COL=['azul','naranja','verde','morado'];
/* iconos en la rejilla del motor: 24 de lado, trazo 2,4 y puntas redondas, como sv() de pantallas.js. Las formas son de Lucide (ISC), igual que el engranaje de Ajustes */
const ICO={caja:'<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12M3.29 7 12 12l8.71-5"/>',
 tienda:'<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"/><path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"/><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"/>',
 vuelta:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',persona:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
 euro:'<path d="M4 10h12M4 14h9"/><path d="M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2"/>',reloj:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.6 2"/>',lista:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8.5 9h7M8.5 14.5h7"/>'};
const ico=R.ico=n=>`<svg class="pzI" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n]||ICO.lista}</svg>`;
/* cada equipo es una pantalla de su color con los ojos de Dualito dentro de su forma: círculo, triángulo, cuadrado o rombo. Así se distingue sin ver el color */
const FOR={azul:['<circle cx="13" cy="9.5" r="7.2"/>',7.1],naranja:['<path d="M13 3.9 19.6 15H6.4z" stroke-width="2.6" stroke-linejoin="round"/>',9.3],morado:['<path d="M13 1.9 20.6 9.5 13 17.1 5.4 9.5z" stroke-width="1.6" stroke-linejoin="round"/>',7.1],verde:['<rect x="6.2" y="2.7" width="13.6" height="13.6" rx="2"/>',7.1]};
const panta=R.pantalla=c=>`<svg class="pzPt ${c}" viewBox="0 0 26 23" aria-hidden="true"><path d="M13 18v3.6M9 21.7h8" fill="none" stroke-width="2.4" stroke-linecap="round"/><rect class="r" width="26" height="19" rx="4.4"/><g class="f">${FOR[c][0]}</g><g class="o"><rect x="9.7" y="${FOR[c][1]}" width="2.1" height="4.8" rx="1.05"/><rect x="14.2" y="${FOR[c][1]}" width="2.1" height="4.8" rx="1.05"/></g></svg>`,May=R.May=t=>t[0].toUpperCase()+t.slice(1);
const MODO=[['dos',2,'Junto a otro equipo',''],['tres',3,'Junto a otros dos equipos','Si en clase queda un equipo suelto']];
R.boton=(a,h,si,c)=>`<button class="pzOp${c?' '+c:''}${si?' sel':''}" data-pa="${a}" aria-pressed="${!!si}">${h}</button>`;
const otros=s=>s.m=='solos'?[1]:[0,1,2].slice(0,s.m=='tres'?3:2).filter(i=>i!=s.g);
R.enEquipo=D=>({
 nuevo:()=>{const s={m:null,g:null,k:{}};D.limpia(s);return s},listo:(p,s)=>!!s&&!!s.m&&s.g!=null,hecha:(p,s)=>!!s.m&&s.g!=null&&D.hecha(p,s),
 toca(p,s,a){const [q,x]=a.split(':');if(q=='m'){if(s.m!=x){s.m=x;s.g=x=='solos'?0:null;s.k={};D.limpia(s)}}else if(q=='g'){if(s.g!=+x){s.g=+x;s.k={};D.limpia(s)}}else this.pulsa(p,s,q,x)},
 /* página 1 · con quién */
 equipo:{q:'¿Con quién jugáis?',regla:'Cada pantalla es un equipo.',ayuda:'Elegid para poder seguir',
  pinta:(p,s)=>{const n=s.m=='tres'?3:2,no=!s.m||s.m=='solos';return `<div class="pzEq1"><div class="pzMd">${MODO.filter(x=>p[x[0]]).map(([m,n,t,d])=>R.boton('m:'+m,`<span class="pzPs">${COL.slice(0,n).map(panta).join('')}</span><b>${t}</b>${d?`<small>${d}</small>`:''}`,s.m==m)).join('')}</div>${R.boton('m:solos','<b>Estoy en casa, lo hago solo</b>',s.m=='solos','pzSolo')}<div class="pzCo${no?' no':''}"${no?' inert':''}><h5>Cada equipo, un color</h5><div>${COL.slice(0,n).map((c,i)=>R.boton('g:'+i,panta(c)+`<b>${May(c)}</b>`,!no&&s.g==i)).join('')}</div></div></div>`}},
 /* última página · el candado. Solos, el otro código lo pone Dualito */
 candado:{q:'¿Abrís el candado?',ayuda:'Escribid el código de los demás',
  pinta:(p,s)=>{const yo=s.g||0,O=otros(s),L=[yo,...O].sort(),solo=s.m=='solos',nada='–'.repeat(D.cifras),mio=D.codigo(p,s),w=i=>`<label class="pzRu">${panta(COL[i])}${i==yo||solo?`<b>${i==yo?mio==null?nada:mio:D.clave(p,s,i)}</b>`:`<input class="pzIn" data-w="${i}" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="${D.cifras}" value="${e(s.k[i]||'')}" placeholder="${nada}" aria-label="Código del equipo ${COL[i]}">`}<small>${i==yo?solo?'Tu código':'El vuestro':solo?'Dualito':May(COL[i])}</small></label>`;
   return `<div class="pzCn">${solo?'':`<p class="pzAc">Poneos de acuerdo: si un equipo falla, <b>falláis ${O.length>1?'todos':'los dos'}</b>.</p>`}<div class="pzCa"><svg viewBox="0 0 120 62" aria-hidden="true"><path d="M22 62V41a27 27 0 0 1 27-27h22a27 27 0 0 1 27 27v21" fill="none" stroke="#8b93a1" stroke-width="19"/></svg><div class="pzRu3">${L.map(w).join('')}</div></div></div>`},
  hecha:(p,s)=>!!s&&!!s.m&&s.g!=null&&D.hecha(p,s)&&(s.m=='solos'||otros(s).every(i=>(s.k[i]||'').length==D.cifras)),bien:(p,s)=>s.m=='solos'||otros(s).every(i=>+s.k[i]==D.clave(p,s,i)),escribe:(p,s,v,w)=>{s.k[w]=v}}});
})();
