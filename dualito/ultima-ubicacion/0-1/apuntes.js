/* Los apuntes de Dualito (Alberto, 2-1-2027). Una sola hoja, la misma en todas partes:
   - durante el caso, el botón «Apuntes» del cuaderno abre una pantalla con la hoja que Dualito está escribiendo. Ahí no se descarga: lo dice abajo.
   - al final del caso es la misma pantalla con «Descargar», que baja el PDF. El PDF sale de esta misma hoja: npm run apuntes.
   El texto lo trae el caso: CASO.apuntes = {titulo, autor, pdf, apartados:[{reto, t, h}]}. Cada apartado aparece al resolver su reto. */
(()=>{
const A=()=>window.CASO&&CASO.apuntes,cruz='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const caso=()=>window.JUEGO?JUEGO.caso:'';
const nombre=()=>{const t=CASO.titulo.join(' ').replace(/^y\s+/,'');return t[0].toUpperCase()+t.slice(1)};
/* la hoja: hay = retos ya resueltos */
const hoja=hay=>{const a=A(),si=a.apartados.map((p,i)=>({...p,n:i+1})).filter(p=>hay.includes(p.reto)),q=a.apartados.findIndex(p=>!hay.includes(p.reto));
 return `<article class="ojH"><div class="ojC"><div><small>Capítulo ${caso().split('.')[0]}. Caso ${caso()}</small><h1>${a.titulo}</h1></div><img src="img/apuntes_alb.webp" alt=""></div>${si.map(p=>`<section data-r="${p.reto}"><small>Apartado ${p.n}</small><h2>${p.t}</h2>${p.h}</section>`).join('')}${q<0?'':`<p class="ojS"><i class="ojK"><b>Dualito</b></i><span>${q?'Sigo':'Empiezo'} cuando resuelvas el reto ${q+1}.</span></p>`}<footer class="ojN"><img src="img/apuntes_pie.webp" alt=""><b>${a.autor}</b><span>${a.cargo}</span><span class="ojL">${a.licencia}</span><i>1</i></footer></article>`};
const cuerpo=(hay,fin)=>{const a=A(),n=a.apartados.filter(p=>hay.includes(p.reto)).length,N=a.apartados.length;
 return `<nav class="ojI"><small>Apartados</small>${a.apartados.map((p,i)=>{const s=hay.includes(p.reto);return `<button data-r="${p.reto}" ${s?'':'disabled'}><i>${i+1}</i><span>${s?p.t:'Por escribir'}</span></button>`}).join('')}</nav><div class="ojM"><div class="ojR"></div>${hoja(hay)}</div><div class="ojE"><span>${n} de ${N} apartados</span>${fin?`<a class="ojB" download="Apuntes. ${nombre()}.pdf" href="${a.pdf}">Descargar</a>`:'<span>Podrás descargarlos al final</span>'}</div>`};
/* la hoja es un A4 de verdad (794 × 1123), el mismo que se descarga. Aquí solo se aleja o se acerca entera: en el móvil cabe a lo ancho y «Ampliar» la acerca */
const mide=w=>{const M=w.querySelector('.ojM'),H=w.querySelector('.ojH'),c=getComputedStyle(M),an=M.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight),u=w.offsetWidth&&parseFloat(getComputedStyle(w.querySelector('.ojX')).width)/40||1,cabe=an/794,z=w._cerca?Math.max(cabe*1.9,u*.9):Math.min(u*(w.closest('.pc')?1:9),cabe);H.style.zoom=w.querySelector('.ojR').style.zoom=z;return z};
const acerca=(w,x,y)=>{const M=w.querySelector('.ojM'),H=w.querySelector('.ojH'),a=mide(w),r=H.getBoundingClientRect(),fx=x==null?0:(x-r.left)/r.width,fy=y==null?(M.getBoundingClientRect().top-r.top)/r.height:(y-r.top)/r.height;w._cerca=!w._cerca;const b=mide(w);w.classList.toggle('cerca',!!w._cerca);w.querySelector('.ojZ').textContent=w._cerca?'Ver entera':'Ampliar';
 M.scrollLeft=w._cerca?fx*794*b-M.clientWidth/2:0;M.scrollTop=Math.max(0,y==null?fy*1123*b:fy*1123*b-M.clientHeight/2);if(!RED())H.animate([{transform:`scale(${a/b})`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.32,.85,.25,1)'})};
/* el índice: marca por dónde vas y lleva a cada apartado */
const vida=d=>{const M=d.querySelector('.ojM'),B=[...d.querySelectorAll('.ojI button:not(:disabled)')],S=k=>M.querySelector(`section[data-r="${k}"]`);
 const marca=()=>{let q=B[0];const fn=M.scrollTop+M.clientHeight>M.scrollHeight-8&&M.scrollTop>4,y=M.getBoundingClientRect().top+M.clientHeight*.3;B.forEach(b=>{if(fn||S(b.dataset.r).getBoundingClientRect().top<y)q=b});B.forEach(b=>b.classList.toggle('on',b===q))};M.onscroll=marca;marca();
 B.forEach(b=>b.onclick=()=>{const r=M.getBoundingClientRect(),k=M.offsetHeight/(r.height||1);M.scrollTo({top:M.scrollTop+(S(b.dataset.r).getBoundingClientRect().top-r.top)*k-48,behavior:'smooth'})})};
const RED=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
/* lo último que ha apuntado se escribe delante de ti la primera vez que lo abres */
const escribe=(d,reto)=>{const s=reto&&d.querySelector(`section[data-r="${reto}"]`);if(!s)return;const M=d.querySelector('.ojM'),r=M.getBoundingClientRect(),k=M.offsetHeight/(r.height||1);M.scrollTop=Math.max(0,(s.getBoundingClientRect().top-r.top)*k-70);if(RED())return;
 [...s.children].flatMap(e=>e.matches('table')?[...e.rows]:[e]).forEach((e,i)=>e.animate([{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0 0 0)'}],{duration:420,delay:420+i*190,easing:'ease-out',fill:'backwards'}))};
/* la pantalla de los apuntes: ocupa todo y sale del botón que se ha pulsado. Al cerrarla se vuelve a donde estaba, con el cuaderno como se dejó.
   de: lo que se ha pulsado · hay: retos resueltos · o.fin: con «Descargar» (solo al final del caso) · o.nuevo: reto cuyo apartado se escribe delante de ti */
const ESC=e=>{if(e.key=='Escape')document.querySelectorAll('.ojW .ojX').forEach(b=>b.click())};document.addEventListener('keydown',ESC);
window.APU={hoja,abre(sc,de,hay,o={}){if(!A()||sc.querySelector('.ojW'))return;const w=document.createElement('div');w.className='ojW';w.setAttribute('role','region');w.setAttribute('aria-label','Apuntes de Dualito');
  w.innerHTML=`<div class="ojT"><b>Apuntes de Dualito</b><button class="ojZ">Ampliar</button><button class="ojX" aria-label="Cerrar">${cruz}</button></div><div class="ojD">${cuerpo(hay,o.fin)}</div>`;sc.append(w);mide(w);new ResizeObserver(()=>mide(w)).observe(w);w.querySelector('.ojZ').onclick=()=>acerca(w);if(w.closest('.mv'))w.querySelector('.ojH').onclick=e=>acerca(w,e.clientX,e.clientY);vida(w);escribe(w,o.nuevo);
  const R=sc.getBoundingClientRect(),k=sc.offsetWidth/(R.width||1),r=de.getBoundingClientRect(),i=[r.top-R.top,R.right-r.right,R.bottom-r.bottom,r.left-R.left].map(x=>Math.max(0,x*k)+'px').join(' '),chico=`inset(${i} round 18px)`,todo='inset(0px 0px 0px 0px round 0px)',t=RED()?1:520,e='cubic-bezier(.32,.85,.25,1)';
  w.animate([{clipPath:chico,opacity:0},{opacity:1,offset:.22},{clipPath:todo,opacity:1}],{duration:t,easing:e});const d=w.querySelector('.ojD');d.animate([{opacity:0},{opacity:1}],{duration:t*.6,delay:t*.3,easing:'ease-out',fill:'backwards'});
  w.querySelector('.ojX').onclick=()=>{if(w._va)return;w._va=1;w.style.pointerEvents='none';w.querySelector('.ojX svg').animate([{rotate:'0deg'},{rotate:'90deg'}],{duration:t/2,fill:'forwards'});w.animate([{clipPath:todo,opacity:1},{opacity:1,offset:.7},{clipPath:chico,opacity:0}],{duration:t*.75,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}).onfinish=()=>w.remove()}}};
/* solo para sacar el PDF: la hoja completa, sola en la página */
if(new URLSearchParams(location.search).has('hoja')&&A())addEventListener('load',()=>{document.body.className='ojP fListo';document.body.innerHTML=hoja(A().apartados.map(p=>p.reto))});
})();
