/* pizarra · lo común a los retos para la pizarra digital. La hoja del reto se ensancha y se parte en 2, 3 o 4 zonas. Sale una persona de cada equipo y juegan todos a la vez.
   Un reto nuevo hace R.tipo('nombre',{...R.enPizarra({…}),revisa,sol,…}) y solo escribe lo suyo.
   enPizarra recibe:
     modo        'una' (hay una meta común) o 'contra' (compiten). Cada reto está pensado para UNA manera de jugar: no se elige
     empieza(p,s)      prepara la ronda s.ron
     zona(p,s,z)       {q, h, c}: qué hace el equipo (bajo su nombre), lo de dentro y una clase
     banda(p,s)        opcional: lo que mira toda la clase (fecha, avisos). Va arriba, junto al reloj
     encima(p,s)       opcional: un aviso que tapa las zonas un momento
     ver(p,s)          opcional: qué se enseña al acabar la ronda en lugar de las zonas
     titulo(p,s)       el titular del marcador
     pulsa(p,s,q,x)    los botones propios
     corre(p,s,dt)     cada 0,2 s mientras se juega: 1 si hay que pintar. Para acabar la ronda, R.acabaRonda(p,s)
     segs(p,s)         segundos que se dan
     tope(p)           puntos que se pueden sacar en todo el reto (para las barras)
   Fases (s.fase): sale (salen a la pizarra) → cuenta (3, 2, 1) → juego → ver (cómo ha ido) → puntos (marcador, sale otra persona) → cuenta…
   Estado común: q (los colores que juegan, en su orden en la pizarra), n, pr ('si' o 'no', con reloj), ron, t (lo que queda), r (puntos de la ronda), pt (total), pa (total antes de la ronda), acaba. */
(()=>{const R=window.RETOS,e=R.esc,COL=R.COL;
const MODOS={una:['Todos a una','Hay una meta para toda la clase.'],contra:['Competición','Cada equipo, lo suyo. A la vez.']};
const cara=()=>window.DUA?window.DUA.DM:'',seg=t=>{t=Math.max(0,Math.ceil(t));return `${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`};
R.zonas=s=>Array.from({length:s.n},(_,i)=>i);R.col=(s,z)=>COL[s.q[z]];
R.acabaRonda=(p,s)=>{s.fase='ver'};
const fila=s=>`<span class="pzFs">${R.zonas(s).map(z=>`<span class="${R.col(s,z)}">${R.pantalla(R.col(s,z))}<b>${R.May(R.col(s,z))}</b></span>`).join('')}</span>`;
const orden=(s,P)=>R.zonas(s).sort((a,b)=>P[b]-P[a]||a-b);
const chev='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 6l6 6-6 6"/></svg>',sigue=(t,c)=>`<button class="pzSg" data-pa="paso:1">${t}${chev}</button>`;
R.enPizarra=D=>{
 const arranca=(p,s)=>{s.r=R.zonas(s).map(()=>0);s.ver=0;D.empieza(p,s);s.t=D.segs(p,s);s.pre=3;s.fase='cuenta'};
 const cero=s=>{s.ron=0;s.acaba=0;s.fase='sale';s.pt=[];s.pa=[]};
 const paso=(p,s)=>{if(s.fase=='sale'){s.pt=R.zonas(s).map(()=>0);s.pa=s.pt.slice();arranca(p,s)}else if(s.fase=='ver'){s.pa=s.pt.slice();s.pt=s.pt.map((x,z)=>x+(s.r[z]||0));s.fase='puntos';if(s.ron==p.rondas.length-1)s.acaba=1}else if(s.fase=='puntos'&&!s.acaba){s.ron++;arranca(p,s)}};
 const marcador=(p,s)=>{const L=orden(s,s.pt),T=Math.max(1,D.tope(p,s)),lug=L.map(z=>1+s.pt.filter(x=>x>s.pt[z]).length);return `<div class="pzMc">${cara()}<h3><small>${s.acaba?'Final':`Ronda ${s.ron+1} de ${p.rondas.length}`}</small>${D.titulo(p,s)}</h3><div class="pzTa">${L.map((z,i)=>`<div class="pzTf ${R.col(s,z)}" data-z="${z}" data-de="${s.pa[z]}" data-a="${s.pt[z]}" data-an="${orden(s,s.pa).indexOf(z)}"><i class="lu">${lug[i]}</i>${R.pantalla(R.col(s,z))}<b>${R.May(R.col(s,z))}</b><span class="ba"><i style="width:${Math.round(100*s.pt[z]/T)}%"></i></span><em>+${s.r[z]||0}</em><strong>${s.pt[z]}</strong></div>`).join('')}</div>${s.acaba?`<button class="pzSg fComp" data-a="comp">Terminar${chev}</button>`:`<p>Ahora sale otra persona de cada equipo</p>${sigue(`Ronda ${s.ron+2}`)}`}</div>`};
 return {multi:1,pizarra:1,modo:D.modo,ayuda:'',nuevo:()=>({q:[],n:0,pr:'si',ron:0,acaba:0,fase:'sale',pt:[],pa:[]}),listo:(p,s)=>!!s&&s.q.length>1,hecha:(p,s)=>!!s.acaba,bien:(p,s)=>!!s.acaba,soluciones:()=>[1],
 /* las rondas son pasos de la hoja, como las demás partes */
 pasos:(p,s)=>p.rondas.map((_,i)=>({t:`Ronda ${i+1}`,c:s&&s.q.length>1&&(i<s.ron||s.acaba)?'ok':i==(s?s.ron:0)?'act':'pend'})),
 equipo:{q:'¿Qué equipos jugáis?',regla:'Tocad vuestro color en el orden en que os ponéis delante de la pizarra.',ayuda:'Elegid dos, tres o cuatro',
  pinta:(p,s)=>`<div class="pzEq1 pzEz"><div class="pzQn">${COL.map((c,i)=>{const o=s.q.indexOf(i);return R.boton('q:'+i,`${R.pantalla(c)}<b>${R.May(c)}</b><i>${o<0?'':o+1}</i>`,o>=0,c)}).join('')}</div><div class="pzMd pzRj">${R.boton('pr:si',R.ico('reloj')+'<b>Con tiempo</b>',s.pr=='si')}${R.boton('pr:no','<b>Sin prisa</b>',s.pr=='no')}</div></div>`},
 dibujo:p=>`<div class="pzPics">${D.pasos?D.pasos(p):''}<div><span class="pzPs">${COL.slice(0,2).map(R.pantalla).join('')}</span><span><b>${MODOS[D.modo][0]}</b>${MODOS[D.modo][1]}</span></div><div>${R.ico('persona')}<span><b>${p.rondas.length} rondas</b>En cada una, sale otra persona</span></div></div>`,
 /* volver a empezar la ronda: se llama desde el cuaderno. Si ya se habían sumado sus puntos, se quitan */
 repite:(p,s)=>{if(s.fase=='sale')return;if(s.fase=='puntos')s.pt=s.pa.slice();s.acaba=0;arranca(p,s)},
 toca(p,s,a){const [q,x]=a.split(':');if(q=='q'){const i=s.q.indexOf(+x);i<0?s.q.push(+x):s.q.splice(i,1);s.n=s.q.length;cero(s)}else if(q=='pr'){if(s.pr!=x){s.pr=x;cero(s)}}else if(q=='paso')paso(p,s);else if(s.fase=='juego')D.pulsa(p,s,q,x)},
 tic(p,s,dt){if(s.fase=='cuenta'){const a=Math.ceil(s.pre);s.pre-=dt;if(s.pre<=0){s.fase='juego';return 1}return Math.ceil(s.pre)!=a}if(s.fase!='juego')return 0;return D.corre(p,s,dt)},
 /* el reloj se mueve sin volver a pintar */
 late:(c,p,s)=>{const r=c.querySelector('.pzTi');if(!r)return;r.style.setProperty('--q',Math.max(0,s.t/D.segs(p,s)));r.querySelector('b').textContent=seg(s.t);r.classList.toggle('ya',s.t<=5)},
 /* el marcador: primero suman, después cada equipo se mueve a su sitio */
 tras(c,p,s){const y=s.fase=='puntos'?s.ron+1:0;if(y&&c._mc!=y){const F=[...c.querySelectorAll('.pzTf')],h=F.length>1?F[1].offsetTop-F[0].offsetTop:0;F.forEach((f,i)=>{const de=+f.dataset.de,a=+f.dataset.a,d=(+f.dataset.an-i)*h,b=f.querySelector('.ba i'),w=b.style.width,n=f.querySelector('strong'),t0=performance.now()+500;
   if(d)f.animate([{transform:`translateY(${d}px)`},{transform:`translateY(${d}px) scale(1)`,offset:.62,easing:'cubic-bezier(.4,0,.2,1)'},{transform:`translateY(${d*.5}px) scale(${d>0?1.03:.98})`,offset:.81},{transform:'none'}],{duration:2700});f.style.zIndex=d>0?2:1;f.querySelector('.lu').animate([{opacity:0},{opacity:0,offset:.85},{opacity:1}],{duration:2900});
   b.animate([{width:a?parseFloat(w)*de/a+'%':'0%'},{width:w}],{duration:900,delay:500,fill:'backwards',easing:'cubic-bezier(.3,.8,.3,1)'});n.textContent=de;(function g(){if(!n.isConnected)return;const k=Math.min(1,Math.max(0,(performance.now()-t0)/900));n.textContent=Math.round(de+(a-de)*k);if(k<1)requestAnimationFrame(g)})()})}c._mc=y;D.tras&&s.fase=='juego'&&D.tras(c,p,s)},
 pinta(p,s){if(!s.n)return '<div class="pzZs"></div>';
  if(s.fase=='puntos')return `<div class="pzZs osc">${marcador(p,s)}</div>`;
  if(s.fase=='sale'||s.fase=='cuenta')return `<div class="pzZs osc"><div class="pzMc">${s.fase=='sale'?cara():''}<h3><small>Ronda ${s.ron+1} de ${p.rondas.length}</small>${s.fase=='sale'?'Sale una persona de cada equipo':'¿Preparados?'}</h3>${s.fase=='sale'?fila(s)+sigue('Ya estamos'):`<b class="pzCu" aria-live="assertive">${Math.ceil(s.pre)}</b>${fila(s)}`}</div></div>`;
  const ver=s.fase=='ver',V=ver&&D.ver;return `<div class="pzZs n${s.n} ${D.c||''}"><div class="pzAl">${D.banda&&!ver?D.banda(p,s):''}${ver?sigue('Ver los puntos'):s.pr=='si'?`<span class="pzBn pzTi${s.t<=5?' ya':''}" style="--q:${Math.max(0,s.t/D.segs(p,s))}">${R.ico('reloj')}<b>${seg(s.t)}</b><i></i></span>`:''}</div>${V?`<div class="pzVe">${D.ver(p,s)}</div>`:`<div class="pzZg">${R.zonas(s).map(z=>{const o=D.zona(p,s,z);return `<section class="pzZo ${R.col(s,z)} ${o.c||''}" aria-label="Equipo ${R.col(s,z)}"><div class="pzZi"><header class="pzFj"><span class="pzOj${o.dur?' dur':''}">${R.pantalla(R.col(s,z))}</span><b>${R.May(R.col(s,z))}${o.q?`<small>${o.q}</small>`:''}</b><span class="pzMa" aria-label="${s.pt[z]+(s.r[z]||0)} puntos">${s.pt[z]+(s.r[z]||0)}<small>puntos</small></span></header>${o.h}</div></section>`}).join('')}</div>`}${D.encima?D.encima(p,s):''}</div>`}}};
})();
