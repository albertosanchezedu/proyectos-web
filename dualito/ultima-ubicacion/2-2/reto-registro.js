/* Retos con piezas (puzles). Cada tipo es un archivo de esta carpeta que se apunta con RETOS.tipo('nombre',{…}).
   Aquí está lo común: la página «El encargo», arrastrar con ratón o dedo, tocar y tocar, teclado, y el movimiento de las piezas.
   Los tipos solo tienen datos y dibujo; no saben nada de pantallas ni de casos. Receta: docs/motor/RETOS.md
   Con «intro», la primera página lleva su propia pregunta: sirve para varios puzles encadenados en un reto.
   Un tipo tiene:
     nuevo(p)            estado inicial (JSON, se guarda en la partida)
     pinta(p,s,o)        HTML. Lo que se mueve lleva data-pz="id"; donde se suelta, data-ps="id"; lo que se pulsa, data-pa="acción"
     pon(p,s,pieza,sitio,i,o)  coloca. Devuelve un texto si no se puede (la pieza vuelve y se lee el motivo). i, a qué altura de la pila; o, sobre qué pieza cae:
                         {sobre, lado:-1|0|1, centro, toque}. El mismo «pon» sirve para enseñar, mientras se arrastra, cómo quedaría todo: no puede tener otros efectos
     toca(p,s,accion)    opcional, para lo que se pulsa
     toque(p,s,pieza)    opcional: al tocar una pieza, a qué sitio va sola (null, a ninguno)
     tic(p,s,dt)         opcional, cada 0,2 s: devuelve 1 si hay que volver a pintar. Se para con el cuaderno abierto o la pestaña oculta. late(caja,p,s) mueve el reloj sin repintar
     tras(caja,p,s)      opcional, después de pintar: animaciones propias
     pasos(p,s)          opcional: la parte sale en la cabecera como varios pasos, [{t:'Ronda 1',c:'act'}]
     repite(p,s)         opcional: vuelve a empezar la ronda (botón del cuaderno)
     hecha(p,s), bien(p,s)
     soluciones(p)       todas las que valen. El validador exige que haya una
     revisa(p)           lista de fallos en los datos
     sol(p)              estado resuelto (panel y solución)
     dibujo(p)           lo que acompaña al encargo; ayuda: la línea de qué hacer */
(()=>{
const TIPOS={},esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const R=window.RETOS={tipo:(n,t)=>{TIPOS[n]=t},de:p=>TIPOS[p&&p.tipo],TIPOS,esc,
 permuta:a=>a.length<2?[a]:a.flatMap((x,i)=>R.permuta([...a.slice(0,i),...a.slice(i+1)]).map(q=>[x,...q])),
 /* una pieza por sitio: si estaba ocupado, se cambian */
 cambia:(en,pieza,sitio)=>{const antes=en[pieza],otra=Object.keys(en).find(k=>en[k]==sitio&&k!=pieza);if(sitio=='casa'){delete en[pieza];return}en[pieza]=sitio;if(otra!=null){if(antes!=null)en[otra]=antes;else delete en[otra]}},
 /* un puzle con encargo son dos partes: el encargo y resolver. En equipo son cuatro: antes se elige con quién se juega y al final se junta lo de todos */
 prepara:C=>{Object.values(C.retos||{}).forEach(r=>{r.partes=r.partes.flatMap(p=>{const T=R.de(p);if(!T||p._enc)return[p];p._enc=1;p.tab=p.tab||(T.pizarra?'Pizarra':'Resolver');if(T.pizarra)r.pizarra=T.modo;else if(T.equipo)r.equipo=1;return [...T.equipo?[{tipo:'equipo',tab:'Equipo',q:T.equipo.q,regla:T.equipo.regla,de:p}]:[],...p.encargo?[{tipo:'encargo',tab:T.equipo&&!T.pizarra?'El caso':'El encargo',q:p.intro||p.q,texto:[].concat(p.encargo),de:p}]:[],p,...T.candado?[{tipo:'candado',tab:'Candado',q:T.candado.q,de:p}]:[]]})})}};
/* página previa de los retos en equipo: con quién se juega. Hasta que no se elige, no se pasa */
TIPOS.equipo={ayuda:'Elegid para poder seguir',nuevo:()=>1,pinta:(p,s,o)=>R.de(p.de).equipo.pinta(p.de,o.vecino||R.de(p.de).nuevo(p.de)),toca:(p,s,a,v)=>R.de(p.de).toca(p.de,v,a),hecha:(p,s,v)=>R.de(p.de).listo(p.de,v),bien:()=>true,soluciones:()=>[1],revisa:()=>[],sol:()=>1};

/* página final de los retos en equipo: juntar lo de todos */
TIPOS.candado={ayuda:'Escribid el código de los demás',nuevo:()=>1,pinta:(p,s,o)=>R.de(p.de).candado.pinta(p.de,o.vecino||R.de(p.de).nuevo(p.de)),toca:()=>{},escribe:(p,s,v,w,q)=>R.de(p.de).candado.escribe(p.de,q,v,w),hecha:(p,s,v)=>R.de(p.de).candado.hecha(p.de,v),bien:(p,s,v)=>R.de(p.de).candado.bien(p.de,v),soluciones:()=>[1],revisa:()=>[],sol:()=>1};
TIPOS.encargo={nuevo:()=>1,
 pinta:(p,s,o)=>{const T=R.de(p.de),d=T.encargo?T.encargo(p.de,o.vecino):T.dibujo?`<div class="pzD">${T.dibujo(p.de)}</div>`:'';return `<div class="pzE"><div class="pzT">${p.texto.map(t=>`<p>${esc(t)}</p>`).join('')}</div>${d}</div>`},
 toca:(p,s,a,v)=>R.de(p.de).toca(p.de,v,a),hecha:(p,s,v)=>{const T=R.de(p.de);return T.listo?T.listo(p.de,v):true},bien:()=>true,soluciones:()=>[1],revisa:()=>[],sol:()=>1};

/* ---------- en pantalla (solo en el navegador) ---------- */
R.monta=M=>{const {SS,act,pie,guarda,REDUCE,suena}=M;let sel=null,aviso='',clicMudo=0,reloj=0;const AR=new Map();
 const caja=sc=>sc.querySelector('.fHoja .pz'),k=sc=>sc.offsetWidth/(sc.getBoundingClientRect().width||1);
 const limpia=()=>{sel=null;aviso=''};R.limpia=limpia;
 const dice=t=>{aviso=t||'';SS().forEach(sc=>{const a=sc.querySelector('.pzAy');if(!a)return;const A=act();a.textContent=aviso||A&&(A.p.ayuda||A.T.ayuda)&&!A.T.hecha(A.p,A.s,A.v)&&(A.p.ayuda||A.T.ayuda)||'';a.classList.toggle('no',!!aviso)});clearTimeout(reloj);if(t)reloj=setTimeout(()=>dice(''),3200)};R.dice=dice;
 const rects=sc=>{const m={};caja(sc)?.querySelectorAll('[data-pz]').forEach(e=>{m[e.dataset.pz]=e.getBoundingClientRect()});return m};
 const marca=()=>SS().forEach(sc=>caja(sc)?.querySelectorAll('[data-pz]').forEach(e=>{const y=e.dataset.pz==sel;e.classList.toggle('sel',y);e.setAttribute('aria-pressed',y)}));
 /* se vuelve a pintar y cada pieza va de donde estaba a donde le toca. La que se suelta cae, se aplasta y se recoloca; lo de debajo lo nota */
 function pinta(suelta,vuela){const A=act();if(!A)return;SS().forEach(sc=>{const c=caja(sc);if(!c)return;const r0=rects(sc),f=document.activeElement,fk=f&&c.contains(f)&&(['pz','ps','pa'].find(x=>f.dataset[x]!=null)),fv=fk&&f.dataset[fk];if(vuela&&vuela.sc===sc)r0[vuela.id]=vuela.r;
   c.innerHTML=A.T.pinta(A.p,A.s,{m:!!sc.closest('.mv'),vecino:A.v});if(fk)c.querySelector(`[data-${fk}="${CSS.escape(fv)}"]`)?.focus({preventScroll:true});if(REDUCE)return;A.T.tras&&A.T.tras(c,A.p,A.s);const z=k(sc);
   c.querySelectorAll('[data-pz]').forEach(e=>{const a=r0[e.dataset.pz],b=e.getBoundingClientRect();if(!a)return;const dx=(a.left+a.width/2-b.left-b.width/2)*z,dy=(a.top+a.height-b.top-b.height)*z,yo=e.dataset.pz==suelta;
    if(!yo){if(Math.abs(dx)+Math.abs(dy)>1)e.animate([{transform:`translate(${dx}px,${dy}px) scale(${Math.min(2.6,Math.max(.4,a.width/(b.width||1)))})`},{transform:'none'}],{duration:340,easing:'cubic-bezier(.3,1.2,.45,1)'});return}
    const pes=Math.min(1,Math.max(.35,+e.dataset.peso||.5)),en=e.closest('[data-ps]'),t=230+Math.min(170,Math.hypot(dx,dy)*.5);e.style.zIndex=5;
    const es=Math.min(2.6,Math.max(.4,a.width/(b.width||1)));e.animate([{transform:`translate(${dx}px,${dy}px) scale(${es})`},{transform:`translate(${dx*.12}px,${Math.min(dy,-14)}px) scale(1.02)`,offset:.55,easing:'cubic-bezier(.6,0,1,.7)'},{transform:'none'}],{duration:t,easing:'cubic-bezier(.3,.7,.4,1)'}).onfinish=()=>{e.style.zIndex='';if(!en||en.dataset.ps=='casa')return;suena('pieza',{peso:pes});
     e.animate([{transform:'none'},{transform:`scale(${1+.07*pes},${1-.2*pes})`,offset:.22},{transform:`scale(${1-.03*pes},${1+.07*pes})`,offset:.5},{transform:`scale(${1+.015*pes},${1-.03*pes})`,offset:.75},{transform:'none'}],{duration:430,easing:'ease-out'});
     const q=[...en.querySelectorAll('[data-pz]')],i=q.indexOf(e);q.slice(i+1).forEach((x,n)=>x.animate([{transform:'none'},{transform:`scale(${1+.035*pes},${1-.11*pes})`,offset:.3},{transform:'scale(.995,1.02)',offset:.62},{transform:'none'}],{duration:380,delay:n*28,easing:'ease-out'}));
     en.querySelector('.pzSuelo')?.animate([{transform:'none'},{transform:`translateY(${3*pes}px)`,offset:.3},{transform:'none'}],{duration:300,delay:q.length*20})}})});
  marca();pie();dice('');guarda();AR.forEach(a=>a.va&&prende(a))}
 R.repinta=pinta;
 function pon(id,sitio,i,o,vuela){const A=act();if(!A||!A.T.pon)return;const antes=JSON.stringify(A.s),no=A.T.pon(A.p,A.s,id,sitio,i,o||{});sel=null;if(no){const s=JSON.parse(antes);Object.keys(A.s).forEach(k=>delete A.s[k]);Object.assign(A.s,s);pinta(null,vuela);dice(no);SS().forEach(sc=>caja(sc)?.querySelector(`[data-pz="${CSS.escape(id)}"]`)?.animate([0,-7,6,-4,3,0].map(x=>({translate:x+'px 0'})),{duration:360,delay:260}));return}pinta(id,vuela)}
 /* ---- arrastrar. Vuela una copia de la pieza; debajo se ve, antes de soltar, dónde va a caer y cómo se apartan o se cambian las demás.
    Cada dedo lleva la suya (AR): con multi:1 en el tipo, varias personas mueven piezas a la vez, como en la pizarra ---- */
 const RC=e=>e.getBoundingClientRect(),dentro=(r,x,y)=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom,lejos=(r,x,y)=>Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));
 const pieza=a=>caja(a.sc)?.querySelector(`[data-pz="${CSS.escape(a.id)}"]`);
 /* se miden los sitios y las piezas en reposo, una sola vez: lo que se aparta después no cambia dónde se apunta */
 function prende(a){const c=caja(a.sc),e=pieza(a);if(!e){suelta(a);return}c.querySelectorAll('[data-pz]').forEach(x=>{x.getAnimations().forEach(y=>y.cancel());x.style.translate=''});e.style.visibility='hidden';a.S=[...c.querySelectorAll('[data-ps]')].map(e=>({e,id:e.dataset.ps,r:RC(e),pila:e.dataset.pila!=null}));a.P=[...c.querySelectorAll('[data-pz]')].filter(x=>x!==e).map(e=>({e,id:e.dataset.pz,r:RC(e),s:e.closest('[data-ps]')?.dataset.ps}));a.t=undefined}
 const suelta=a=>{a.f?.remove();a.m?.remove();a.so?.classList.remove('pzSobre','pzNoVa');AR.delete(a.p);if(![...AR.values()].some(b=>b.va&&b.sc===a.sc))a.sc.classList.remove('pzArr')};
 /* a dónde apunta: manda el centro de la pieza, luego el dedo y, si no, el sitio más cercano */
 function apunta(a){const x=a.cx,y=a.cy,d=(x,y)=>a.S.filter(s=>dentro(s.r,x,y)).pop();let s=d(x,y)||d(a.ux,a.uy);if(!s){let q=46/k(a.sc);a.S.forEach(z=>{const h=lejos(z.r,x,y);if(h<q){q=h;s=z}})}if(!s)return null;
  const P=a.P.filter(z=>z.s==s.id),my=r=>r.top+r.height/2,o={};let i=null;if(s.id=='casa')return{s,i,o};if(s.pila){i=P.filter(z=>y<my(z.r)).length;const c=[...P].sort((m,n)=>Math.abs(my(m.r)-y)-Math.abs(my(n.r)-y))[0];if(c){o.sobre=c.id;o.centro=Math.abs(my(c.r)-y)<c.r.height*.22}}else if(P.length){const f=(x-s.r.left)/(s.r.width||1);o.sobre=P[0].id;o.lado=f<.27?-1:f>.73?1:0}return{s,i,o}}
 /* el ensayo: se coloca en una copia del estado, se pinta sin que se vea y se lleva cada pieza a donde quedaría */
 function ensaya(a,t){const A=act(),c=caja(a.sc),z=k(a.sc),yo=pieza(a);a.so?.classList.remove('pzSobre','pzNoVa');a.so=t&&t.s.id!='casa'?t.s.e:null;a.so?.classList.add('pzSobre');const s=JSON.parse(JSON.stringify(A.s)),no=t&&A.T.pon(A.p,s,a.id,t.s.id,t.i,t.o);if(no)a.so?.classList.add('pzNoVa');
  let R={};if(t&&!no){const d=c.cloneNode(false);d.style.cssText='position:absolute;inset:0;visibility:hidden;pointer-events:none';d.innerHTML=A.T.pinta(A.p,s,{m:!!a.sc.closest('.mv'),vecino:A.v});c.appendChild(d);d.querySelectorAll('[data-pz]').forEach(e=>{R[e.dataset.pz]=RC(e)});d.remove()}
  if(!A.T.multi)a.P.forEach(q=>{const b=R[q.id];q.e.style.transition=REDUCE?'none':'translate .2s cubic-bezier(.3,1.2,.5,1)';q.e.style.translate=b?`${(b.left+b.width/2-q.r.left-q.r.width/2)*z}px ${(b.top+b.height/2-q.r.top-q.r.height/2)*z}px`:''});
  const b=R[a.id];if(!b||!yo){a.m?.remove();a.m=null;return}if(!a.m||!a.m.isConnected){a.m=document.createElement('i');a.m.className='pzMarca';c.appendChild(a.m)}const o=RC(c);a.m.style.cssText=`left:${(b.left-o.left)*z}px;top:${(b.top-o.top)*z}px;width:${b.width*z}px;height:${b.height*z}px`}
 /* el reloj de los retos que lo llevan */
 setInterval(()=>{const A=act();if(!A||!A.T.tic||document.hidden||SS().some(s=>s.classList.contains('cuOn')||s.querySelector('.cuB')))return;if(A.T.tic(A.p,A.s,.2)){pinta();return}if(A.T.late)SS().forEach(sc=>{const c=caja(sc);c&&A.T.late(c,A.p,A.s)})},200);
 /* varios dedos en varios botones a la vez: el navegador solo da un clic, así que se cuenta cada dedo */
 const TB=new Map();
 document.addEventListener('pointerdown',e=>{const b=e.pointerType=='touch'&&e.target.closest&&e.target.closest('.fHoja .pz [data-pa]'),A=b&&act();if(A&&A.T.multi)TB.set(e.pointerId,[b.dataset.pa,b.closest('.s'),e.clientX,e.clientY])});
 addEventListener('pointercancel',e=>TB.delete(e.pointerId));
 addEventListener('pointerup',e=>{const t=TB.get(e.pointerId);TB.delete(e.pointerId);if(!t||Math.hypot(e.clientX-t[2],e.clientY-t[3])>40)return;const b=caja(t[1])?.querySelector(`[data-pa="${CSS.escape(t[0])}"]`);if(b){clicMudo=1;setTimeout(()=>clicMudo=0,350);toca(b)}});
 document.addEventListener('pointerdown',e=>{const pz=e.target.closest&&e.target.closest('.fHoja .pz [data-pz]');clicMudo=0;if(!pz||e.button||AR.has(e.pointerId))return;const A=act();if(!A||!A.T.pon||!A.T.multi&&AR.size||[...AR.values()].some(a=>a.id==pz.dataset.pz))return;const sc=pz.closest('.s');AR.set(e.pointerId,{id:pz.dataset.pz,sc,x:e.clientX,y:e.clientY,p:e.pointerId,vx:0,lx:e.clientX});if(A.T.multi)try{caja(sc).setPointerCapture(e.pointerId)}catch(x){}});
 addEventListener('pointermove',e=>{const a=AR.get(e.pointerId);if(!a)return;const dx=e.clientX-a.x,dy=e.clientY-a.y,z=k(a.sc);
  if(!a.va){if(Math.hypot(dx,dy)<6)return;const e0=pieza(a);if(!e0){AR.delete(a.p);return}const M=act().T.multi;a.va=1;try{caja(a.sc).setPointerCapture(a.p)}catch(x){}e0.getAnimations().forEach(x=>x.cancel());const r=a.r0=RC(e0),f=a.f=e0.cloneNode(true);f.removeAttribute('data-pz');f.removeAttribute('tabindex');f.classList.add('pzVa');const cv=getComputedStyle(e0).getPropertyValue('--v');if(M&&/px$/.test(cv))f.style.setProperty('--v',cv);f.style.cssText+=`;position:absolute;left:0;top:0;margin:0;width:${r.width*z}px;height:${r.height*z}px`;let h=e0.parentElement;if(M){h=caja(a.sc).parentElement.querySelector('.pzVuelo');if(!h){h=document.createElement('div');h.className='pz pzVuelo';caja(a.sc).parentElement.appendChild(h)}}h.appendChild(f);const q=RC(f);a.bx=(r.left-q.left)*z;a.by=(r.top-q.top)*z;prende(a);a.sc.classList.add('pzArr');sel=null;marca()}
  a.vx=a.vx*.8+(e.clientX-a.lx)*.2;a.lx=e.clientX;a.ux=e.clientX;a.uy=e.clientY;a.cx=a.r0.left+a.r0.width/2+dx;a.cy=a.r0.top+a.r0.height/2+dy;a.f.style.transform=`translate(${a.bx+dx*z}px,${a.by+dy*z}px) rotate(${REDUCE?0:Math.max(-7,Math.min(7,a.vx*.9)).toFixed(1)}deg) scale(1.05)`;
  const t=apunta(a),q=t&&[t.s.id,t.i,JSON.stringify(t.o)].join();if(q!==a.t){a.t=q;a.va=t||1;ensaya(a,t)}});
 const fin=(e,si)=>{const a=AR.get(e.pointerId);if(!a)return;const A=act();
  if(!a.va){AR.delete(a.p);if(si&&A&&A.T.multi){clicMudo=1;setTimeout(()=>clicMudo=0,60);toca(document.elementFromPoint(e.clientX,e.clientY)||e.target)}return}
  clicMudo=1;setTimeout(()=>clicMudo=0,60);const r=RC(a.f),yo=pieza(a);if(yo)yo.style.visibility='';const t=a.va;suelta(a);if(!A)return;const v={sc:a.sc,id:a.id,r};if(si&&t!==1)pon(a.id,t.s.id,t.i,t.o,v);else pinta(null,v)};
 addEventListener('pointerup',e=>fin(e,1));addEventListener('pointercancel',e=>fin(e,0));
 /* sin arrastrar: se toca la pieza y después el sitio. Es también el camino del teclado */
 document.addEventListener('click',e=>{if(!e.target.closest||!e.target.closest('.fHoja .pz'))return;if(clicMudo){clicMudo=0;return}toca(e.target)});
 function toca(q){const A=act();if(!A||!q.closest('.fHoja .pz'))return;const z=q.closest('[data-pz]'),l=q.closest('[data-ps]'),b=q.closest('[data-pa]');
  if(b){A.T.toca(A.p,A.s,b.dataset.pa,A.v);pinta();return}
  /* tocar una pieza y después otra: se cambian. Si la primera estaba sin colocar, va encima de la pila */
  if(sel!=null&&l&&(!z||z.dataset.pz!=sel&&l.dataset.ps!='casa')){pon(sel,l.dataset.ps,null,z?{sobre:z.dataset.pz,toque:1}:{toque:1});return}
  if(z&&A.T.toque){const l=A.T.toque(A.p,A.s,z.dataset.pz);if(l!=null)pon(z.dataset.pz,l,null,{toque:1});return}
  if(z){sel=sel==z.dataset.pz?null:z.dataset.pz;marca();return}
  if(l&&l.dataset.ps!='casa'&&A.T.unica)pon(A.T.unica(A.p),l.dataset.ps,null)}
 document.addEventListener('keydown',e=>{const t=e.target;if(t.matches&&t.matches('.pzIn')&&e.key=='Enter'){e.preventDefault();t.closest('.s').querySelector('.fComp').click();return}if((e.key=='Enter'||e.key==' ')&&t.closest&&t.closest('.fHoja .pz')&&t.matches('[role=button]')){e.preventDefault();t.click()}});
 document.addEventListener('input',e=>{if(!e.target.matches('.pzIn'))return;const A=act();if(!A)return;const v=e.target.value=e.target.value.replace(/\D/g,'').slice(0,e.target.maxLength);const w=e.target.dataset.w;A.T.escribe(A.p,A.s,v,w,A.v);SS().forEach(sc=>{const o=sc.querySelector('.fHoja .pzIn'+(w==null?'':`[data-w="${w}"]`));if(o&&o!==e.target)o.value=v});pie();dice('')});
};
})();
