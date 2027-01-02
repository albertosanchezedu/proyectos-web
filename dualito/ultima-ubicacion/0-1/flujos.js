/* Dualito · Flujos v2. Motor del recorrido: lee window.CASO (caso.js) y pinta cada paso en las tres pantallas.
   Una sola función cambia de pantalla (pasa): lo que se repite (fondo, barra, cuadro, personajes) se queda quieto
   y solo se mueve lo que entra o sale. */
(()=>{
const D=window.DUA,CASO=window.CASO,$=i=>document.getElementById(i),TODAS=['v1','v2','v3'];
/* dos maneras de abrir el mismo caso:
   · normal: el juego llena la pantalla del aparato que lo abre (v1 tumbado u ordenador, v2 iPhone, v3 Android), sin marcos ni barra de pasos
   · con ?panel: las tres pantallas a la vez, con pasos y mapa. En un móvil se ve un aparato y los otros dos se eligen arriba */
const PANEL=/[?&]panel\b/.test(location.search),UA=navigator.userAgent,ANDROID=/Android/i.test(UA),MOVIL=()=>matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<500;
const equipo=()=>!MOVIL()&&innerWidth/innerHeight>=1.05?'v1':ANDROID?'v3':'v2';
const TACTIL=()=>matchMedia('(pointer:coarse)').matches;
/* AJUSTE: el tamaño lo mide el juego y lo escribe en píxeles (--W, --H, --U). Nada depende de unidades que falten en iPhone y iPad con sistema antiguo (cqw, dvh) ni de cómo cuente Safari sus barras.
   REF: medidas de diseño de cada pantalla; LIM: proporciones entre las que llena todo el dispositivo. Fuera de ellas se centra. */
const REF={v1:[1440,810],v2:[393,700],v3:[360,690]},LIM={v1:[1.2,2.35],v2:[0,.86],v3:[0,.86]};
const SONDA=document.createElement('i');SONDA.style.cssText='position:fixed;top:0;left:0;width:0;height:100vh;height:100dvh;visibility:hidden;pointer-events:none';
/* CAMARA: lo que se reserva arriba para la cámara (--st). Se descuenta del alto útil: si no, en pantalla completa los retos no caben */
const CAMARA=document.createElement('i');CAMARA.style.cssText='position:fixed;top:0;left:0;width:0;height:0;padding-top:max(env(safe-area-inset-top,0px),var(--st,0px));visibility:hidden;pointer-events:none';
function mide(){const v=window.visualViewport,z=v&&Math.abs(v.scale-1)>.01;const W=document.documentElement.clientWidth||innerWidth;let H=z?document.documentElement.clientHeight:innerHeight;const d=SONDA.offsetHeight;if(d&&d<H)H=d;return [W,H]}
function ajusta(){if(PANEL)return;if(!SONDA.isConnected)document.body.append(SONDA,CAMARA);const [W,H]=mide(),v=IDS[0],[a,b]=REF[v],[lo,hi]=LIM[v];const w=Math.min(W,H*hi),h=lo?Math.min(H,w/lo):H,util=v=='v1'?h:h-CAMARA.offsetHeight,u=Math.min(w/a,util/b),e=document.body.style;
 e.setProperty('--W',w.toFixed(2)+'px');e.setProperty('--H',h.toFixed(2)+'px');e.setProperty('--Y',((H-h)/2).toFixed(2)+'px');e.setProperty('--U',u.toFixed(4)+'px');document.body.classList.toggle('fBajo',v!='v1'&&w/util>=.475);return [W,H]}
const ESTRECHO=PANEL&&innerWidth<=760;let IDS=!PANEL?[equipo()]:ESTRECHO?[ANDROID?'v3':'v2']:TODAS;const SS=()=>IDS.map($);
const soloUna=()=>{document.body.classList.toggle('fUna',ESTRECHO);document.body.classList.toggle('fJuego',!PANEL);TODAS.forEach(i=>{const w=$(i).parentElement.parentElement;w.hidden=!IDS.includes(i);if(w.hidden)$(i).innerHTML=''});ajusta()};soloUna();
const esc=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\b(ITF|GS1|EAN)-(?=\d)/g,'$1\u2011').replace(/: (?=(ITF|GS1|EAN)\u2011)/g,':\u00a0');/* los códigos no se parten entre dos líneas */
const NOM={ait:'Aitana',alb:'Alberto',dua:'Dualito'};Object.entries(CASO.gente||{}).forEach(([k,g])=>{NOM[k]=g.nombre;if(!D.C[k])D.C[k]=g.color||'#5b4a9e'});const CMP={ait:0,alb:1,dua:2},/* quién celebra o lamenta: solo los tres tienen esas posturas. Si el reto lo plantea un auxiliar, lo comprueba «comprueba» o, si no se dice, Aitana */quienC=r=>r.quien in CMP?r.quien:r.comprueba in CMP?r.comprueba:'ait';
const SALE='cubic-bezier(.22,1,.36,1)',ENTRA='cubic-bezier(.4,0,.2,1)';
const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
const espera=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- escenarios: fotos y coordenadas (0 a 1 sobre la foto 16:9 de investigar) ---------- */
const FONDO={
 oficina:{h:'oficina_h.jpg',v:'oficina_v.jpg',i:'oficina_i.jpg'},
 acera:{h:'acera_h.jpg',v:'acera_v.jpg',i:'acera_i.jpg'},
 puerta:{h:'puerta_h.jpg',v:'puerta_v.jpg',i:'puerta_h.jpg',l:'portal_h.jpg'}};
/* cualquier otro escenario se busca por su nombre: sitio_h.jpg, sitio_v.jpg y sitio_i.jpg */
(CASO.pasos||[]).forEach(p=>{const f=p.fondo;if(f&&!FONDO[f]){const una=CASO.fondos?.[f]?.charla,i=una?.foto||f+'_i.jpg';/* una foto por sitio: la de investigar vale también para retos y final */FONDO[f]=una?{h:i,v:i,i}:{h:f+'_h.jpg',v:f+'_v.jpg',i}}});
/* un caso sin oficina o sin calle: donde el motor las usa por defecto (cierre, grupo del final) se ve su primer o su último sitio */
{const F=(CASO.pasos||[]).map(p=>p.fondo).filter(Boolean);if(F.length){if(!F.includes('oficina'))FONDO.oficina=FONDO[F[0]];if(!F.includes('acera'))FONDO.acera=FONDO[F[F.length-1]]}}
const COORD=window.COORD||{};

/* los números se escriben. Un caso antiguo con ruedas se convierte solo: ruedas de una cifra se juntan en un campo */
/* retos con piezas: cada tipo está en motor/retos/ (RETOS). Su parte guarda su propio estado */
const RZ=window.RETOS;RZ.prepara(CASO);const vecino=(k,n)=>{const P=CASO.retos[k].partes;return P[n].de?G.R[k].sel[P.indexOf(P[n].de)]:null};
Object.values(CASO.retos).forEach(R=>R.partes.forEach(p=>{if(p.tipo!='ruedas')return;const una=p.ruedas.every(w=>w.v.every(x=>x.length==1));p.tipo='escribir';p.campos=una?[{t:p.campo||'Número',n:p.ruedas.length,ok:p.ruedas.map(w=>w.v[w.ok]).join('')}]:p.ruedas.map(w=>({t:w.t,n:w.v[w.ok].length,ok:w.v[w.ok]}))}));
/* ---------- estado de la partida ---------- */
let G;const nueva=()=>{G={caso:CASO.titulo.join(' '),chispas:3,pts:{},fallos:0,found:{},chOk:{},cosas:{},claves:[],R:{},tutI:{},aciertos:0,sello:NOTA.sello()};Object.keys(CASO.retos).forEach(k=>G.R[k]=rNuevo(k))};
const rNuevo=k=>{const r=CASO.retos[k];return {max:r.puntos,vale:r.puntos,como:0,pistas:0,parte:0,sel:r.partes.map(p=>p.tipo=='escribir'?p.campos.map(()=>''):RZ.de(p)?RZ.de(p).nuevo(p):null),fallos:0,ok:0,toalla:0}};
nueva();
/* la partida se guarda sola en este navegador: al volver, la portada ofrece continuar */
const CAJA='dualito:'+CASO.titulo.join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+':v1';
/* el cierre acaba en una foto fija, como el último fotograma de una película: el grano y las rayas siguen y la foto solo se acerca muy despacio. st.foto={h,v}: la foto de grupo de ese caso (Flow). Sin ella, el grupo sin fondo (fin_grupo, de Alberto, 31-12) va delante del fondo de cada caso: vale para todos */
const fotoFin=st=>`<div class="fFin"><div class="fFo">${st.foto?`<picture><source media="(max-aspect-ratio:21/20)" srcset="img/${st.foto.v}"><img class="fFd" src="img/${st.foto.h}" alt="Alberto, Dualito y Aitana celebran"></picture>`:`<img class="fFd" src="img/${FONDO[st.fondo||'acera'].h}" alt=""><div class="fF3"><img src="img/fin_grupo.webp" alt="Alberto, Dualito y Aitana saltan de alegría"></div>`}</div><b>Caso cerrado</b></div>`;
/* CALLE: si el juego tiene paisaje en su portada, el cierre y el final pasan en esa misma calle, ya parada: la persecución ha terminado */
const MOM={'mañana':'man',tarde:'tar',noche:'noc'};
/* los tres en miniatura (de Alberto, 31-12). Cada uno anda a su ritmo: se mueve la imagen entera, nunca partes, ni se estira */
/* luz del cambio de lugar (Alberto, 31-12): la misma foto en tres capas, sin retocarla. Debajo, la foto a la luz de la hora; en medio, la misma foto teñida del color del cielo (.vel; nunca una máscara con su silueta: donde el navegador no la carga, sale un recuadro); encima, la foto con luz cálida (.luz), que solo asoma por el lado de la farola cuando pasa cerca */
const conLuz=(src,alt='')=>`<span class="cLuz"><img src="${src}" alt="${alt}"><img class="vel" src="${src}" alt=""><img class="luz" src="${src}" alt=""></span>`;
/* cuánto y desde dónde le da la farola más cercana a cada uno. Se mira 20 veces por segundo y solo mientras se ve el cambio de lugar */
function alumbra(sc){const M=[...sc.querySelectorAll('.fMini span[class^=m-]')],L=[...sc.querySelectorAll('.pFar i')];if(!sc.querySelector('.lgf:is(.tar,.noc)')||!M.length||!L.length)return;let t0=0,fin=0;
 const paso=t=>{fin||=t+3000;if(!sc.isConnected||!M[0].isConnected)return;if(!M[0].offsetParent){if(t<fin)requestAnimationFrame(paso);return}if(t-t0>48){t0=t;const luces=L.map(l=>{const r=l.getBoundingClientRect();return r.right>-200&&r.left<innerWidth+200?[r.left+r.width/2,+getComputedStyle(l).opacity]:0}).filter(Boolean);
  M.forEach(m=>{const r=m.getBoundingClientRect(),x=r.left+r.width/2,al=r.height*2.1;let k=0,lx=x;luces.forEach(([p,o])=>{const v=Math.max(0,1-Math.abs(p-x)/al)*o;if(v>k){k=v;lx=p}});
   m.style.setProperty('--l',(k*k*(3-2*k)).toFixed(3));m.style.setProperty('--lx',Math.max(-60,Math.min(160,(lx-r.left)/r.width*100)).toFixed(0)+'%')})}
  requestAnimationFrame(paso)};requestAnimationFrame(paso)}
const MINIS=`<div class="fMini">${[['ait','Aitana'],['dua','Dualito'],['alb','Alberto']].map(([k,n])=>`<span class="m-${k}"><i>${conLuz(`img/mini_${k}.webp`,n)}</i></span>`).join('')}</div>`;
const CALLE=window.JUEGO?.paisaje||null,calle=()=>PAISAJE.html(CALLE,{base:'../img/',sinCoches:true,ritmo:.3});
/* JUEGO: el juego al que pertenece el caso (lo escribe construir-juego.mjs si el juego tiene portada propia). NAV: se juega dentro de la partida, así que se entra y se sale por el mapa de capítulos (motor/portada) */
const JUEGO=window.JUEGO||null,NAV=!!JUEGO&&!PANEL&&PARTIDA.hayMemoria()&&!location.hash;
/* el capítulo 0 es el prólogo: tiene un solo caso y no se numera */const PROLOGO=!!JUEGO&&JUEGO.caso.startsWith('0.');
const guarda=()=>{const st=S[FL.cur];if(!st||st.k=='portada')return;if(NAV)st.k=='final'?PARTIDA.resuelve(JUEGO.id,JUEGO.caso,total(),G.sello):PARTIDA.empieza(JUEGO.id,JUEGO.caso);let p=FL.cur;if(st.k=='comp')p=st.reto+(G.R[st.reto].ok?'p':'r');if(st.k=='toalla')p=st.reto+'p';if(st.k=='fallo')p=st.reto+'r';
 try{localStorage.setItem(CAJA,JSON.stringify({p,g:G},(k,v)=>v instanceof Set?{_s:[...v]}:v))}catch(e){}};
const olvida=()=>{try{localStorage.removeItem(CAJA)}catch(e){}};
const guardada=()=>{try{const x=JSON.parse(localStorage.getItem(CAJA),(k,v)=>v&&v._s?new Set(v._s):v);if(x&&!S[x.p]&&/k$/.test(x.p))x.p=x.p.slice(0,-1)+'e';/* la pantalla «Pista clave» ya no existe */return x&&S[x.p]&&S[x.p].k!='final'&&Object.keys(CASO.retos).every(k=>x.g.R[k]&&x.g.R[k].sel.length==CASO.retos[k].partes.length)?x:null}catch(e){return null}};
const total=()=>Object.values(G.pts).reduce((a,b)=>a+b,0);
const FL=window.FL={cur:null,hist:[],get G(){return G},entrada:'visor'};

/* tutorial del cuaderno del reto: se ve entero antes de tocar el reto. «mira» enciende una parte del cuaderno y apaga las demás; «abrirPista»: el jugador abre la primera pista, de prueba y sin gastar chispas, con la mano señalando qué tocar (Alberto, 2-1). Un caso puede traer el suyo en `tutorial` del reto. «Tiro la toalla» no se cuenta: se descubre */
const TUT_RETO=[
 ['dua','dua_06','Antes de empezar: cada reto tiene su propio cuaderno. Tócalo.',{esc:{dua:'izq'},espera:'abrirCuaderno'}],
 ['dua','dua_09','Esto es lo que vale el reto. Si fallas, vale un poco menos.',{mira:'puntos'}],
 ['dua','dua_03','Y estas son tus chispas, las que encuentras al investigar.',{mira:'chispas'}],
 ['dua','dua_06','Con ellas abres pistas. Prueba tú: toca la pista 1.',{mira:'pistas',espera:'abrirPista'}],
 ['dua','dua_09','¡Ahí la tienes! Esta era de prueba y no te ha costado nada.',{mira:'pistas',prueba:1}],
 ['dua','dua_05','¿No sabes ni empezar? Te explico los pasos, pero el reto valdrá mucho menos.',{mira:'ayuda'}],
 ['dua','dua_03','Toca la cruz o fuera para cerrarlo. ¡El reto es tuyo!',{espera:'cerrarCuaderno'}]];
/* ---------- pasos ---------- */
/* calentamiento y puzle plus no llevan número ni pantallas de puntos */
const numR=r=>r.calienta?'Para calentar':r.plus?'Puzle plus':r.pizarra?'Reto en la pizarra':r.equipo?'Reto en equipo':'Reto '+r.n,suave=r=>r.calienta||r.plus||r.pizarra;
const TUTP=Object.values(CASO.retos).some(r=>'tutorial' in r),tutEn=r=>CASO.sinTutorial?false:TUTP?!!r.tutorial:r.n==1;
const S={},ORDEN=[];const add=(id,o)=>{S[id]=Object.assign({id},o);ORDEN.push(id);S[id].n=ORDEN.length};FL.pasos=ORDEN;
add('portada',{k:'portada',g:'Inicio',t:'Portada'});
{let g='',nl=0,prev=null;const enlaza=id=>{if(prev)S[prev].next=id;prev=id};enlaza('portada');
 const reto=(k,vuelve)=>{const r=CASO.retos[k],b={g,reto:k,fondo:vuelve.fondo};
  if(r.charla&&r.charla.length)add(k+'h',{...b,k:'charla',t:`Reto ${r.n} · lo plantea ${NOM[r.quien]}`,L:r.charla,objetivo:vuelve.objetivo,next:k+'i'});
  add(k+'i',{...b,k:'intro',t:`Reto ${r.n} · presentación`,next:tutEn(r)?k+'u':k+'r'});
  /* antes del primer reto, Dualito enseña el cuaderno del reto con una charla como las demás *//* sale antes del reto 1 o, si algún reto lleva «tutorial» (true o sus propias líneas), solo antes de ese */if(tutEn(r))add(k+'u',{...b,k:'charla',tutR:1,t:`Reto ${r.n} · tutorial del cuaderno`,L:Array.isArray(r.tutorial)?r.tutorial:TUT_RETO,next:k+'r'});
  add(k+'r',{...b,k:'reto',t:`Reto ${r.n} · ${r.nombre}`,next:k+'c'});
  add(k+'c',{...b,k:'comp',t:`Reto ${r.n} · comprueba ${NOM[quienC(r)]}`,next:k+'p'});
  add(k+'f',{...b,k:'fallo',t:`Reto ${r.n} · si fallas`,next:k+'r'});
  add(k+'p',{...b,k:'puntos',t:`Reto ${r.n} · puntos`,next:k+'e'});
  add(k+'t',{...b,k:'toalla',t:`Reto ${r.n} · si tiras la toalla`,next:k+'p'});S[k+'p'].trasToalla=vuelve.id;
  add(k+'e',{...b,k:'resp',t:`Reto ${r.n} · la respuesta`,next:vuelve.id});
  const des=r.despues&&r.despues.length;if(des)add(k+'d',{...b,k:'charla',t:`Reto ${r.n} · la charla sigue`,L:r.despues,objetivo:vuelve.objetivo,next:null});
  if(r.calienta&&r.charla&&r.charla.length)S[k+'h'].next=k+'r';if(suave(r))S[k+'t'].next=k+'e';
  return {entra:r.charla&&r.charla.length?k+'h':r.calienta?k+'r':k+'i',sale:k+'e',des:des?k+'d':null}};
 CASO.pasos.forEach((p,i)=>{let id=p.id||p.k+i;
  if(p.k=='lugar'){nl++;g=`${nl} · ${p.nombre}`;add(id,{...p,g,t:`Lugar: ${p.nombre}`});enlaza(id)}
  /* «En casos anteriores» (Alberto, 2-1): es una conversación, pero en película: sin barra, sin nadie de pie y con una foto en movimiento por página. Acaba con el nombre del caso sobre la última foto */
  else if(p.k=='antes'){add(id,{...p,k:'charla',peli:1,g:'Inicio',t:p.titulo||'En casos anteriores',L:p.lineas,objetivo:''});enlaza(id)}
  else if(p.k=='charla'){add(id,{...p,g,t:p.titulo||'Charla: '+p.objetivo,L:p.lineas});enlaza(id)}
  else if(p.k=='imagen'){add(id,{...p,g,t:'Imagen de apoyo'});enlaza(id)}
  else if(p.k=='investigar'){add(id,{...p,g,t:'Investigar: '+p.objetivo});enlaza(id);
   /* la charla de cada persona del escenario vuelve siempre a él */
   (p.gente||[]).forEach((x,n)=>{const c={g,k:'charla',fondo:x.fondo||p.fondo,next:id,inv:id,objetivo:p.objetivo};if(Array.isArray(x.antes))add(x.vaA=`${id}_${n}a`,{...c,t:`${x.t}: lo suyo`,L:x.antes});if(x.luego)add(x.vaL=`${id}_${n}l`,{...c,t:'Charla: '+x.t,L:x.luego,objetivo:`Habla con ${x.t}`,gen:n})});
   [...p.pistas,...(p.cosas||[]),...(p.gente||[])].forEach(x=>{if(!x.reto)return;const q=reto(x.reto,{id,fondo:p.fondo,objetivo:p.objetivo});S[q.sale].next=q.des||id;S[x.reto+'p'].trasToalla=q.des||id;if(q.des)S[q.des].next=id;x.va=q.entra;S[q.des||q.sale].inv=id;S[x.reto+'p'].inv=id;if(x.vaL)S[x.vaL].next=q.entra})}
  else if(p.k=='reto'){const ult=CASO.pasos.slice(0,i).reverse().find(x=>x.fondo);const q=reto(p.reto,{id:null,fondo:ult.fondo,objetivo:ult.objetivo});enlaza(q.entra);prev=q.des||q.sale;if(q.des)S[q.sale].next=q.des}
  else if(p.k=='cierre'){add(id,{...p,g,t:'Cierre del caso'});enlaza(id)}
  else if(p.k=='final'){add(id,{...p,g:'Final',t:'Final del caso'});enlaza(id);S[id].next='portada';if(CASO.plus){const q=reto(CASO.plus,{id,fondo:(CASO.pasos.slice(0,i).reverse().find(x=>x.fondo)||{}).fondo,objetivo:''});S[CASO.plus+'p'].trasToalla=q.sale;S[q.sale].next=q.des||id;if(q.des)S[q.des].next=id;S[id].plus=q.entra}}})}
/* al salir de un sitio, la última pantalla decide: si quedan pistas, se sigue buscando */
const siguiente=id=>{const st=S[id];let n=st.next;if(st.k=='puntos'&&G.R[st.reto].toalla){n=st.trasToalla||S[st.reto+'e'].next;const c=CASO.retos[st.reto].clave;if(c&&!G.claves.some(x=>x[0]==c[0])){G.claves.push(c);G.porAp=st.reto}}const a=st.inv&&S[st.inv];if(a&&n==st.inv&&hecho(a))n=a.next;return n};

/* ---------- piezas ---------- */
/* si la pantalla es más cuadrada que la foto (iPad tumbado), se recorta por el lado contrario a la puerta */
const ladoP=f=>{const q=/_h\./.test(f)&&PUERTA[f.replace(/.*\/|\..*/g,'')];if(!q)return .5;const x=q.reduce((a,b)=>a+b[0],0)/q.length;return x<.33?0:x>.67?1:.5};
/* fondo de la conversación sacado de la foto de investigar (caso: fondos:{sitio:{charla:{ojos,x,z,zm}}}). ojos: altura, de 0 a 1, a la que queda la vista de una persona de pie en esa foto; es la línea del horizonte, donde se juntan las líneas que se alejan, no donde quede bonito: si se pone más abajo, el suelo sube por detrás de las cabezas y parece una foto tomada desde arriba (Alberto, 2-1). El motor la hace coincidir con los ojos de quien habla, para que parezcan puestos ahí. foto: una foto de frente solo para hablar, si la de investigar no sirve. x y xm: qué parte se ve en ordenador y en móvil; z y zm: aumento en ordenador y en móvil. Lo que falte por abajo, detrás del cuadro, se rellena con la misma foto reflejada */
const ENCUADRE={};for(const k in CASO.fondos||{})ENCUADRE[k]=CASO.fondos[k].charla;
const foto=(st,m)=>{const F=FONDO[st.fondo||'oficina'],c=st.k=='charla'&&ENCUADRE[st.fondo||'oficina'];if(c){const e=`style="--ojos:${c.ojos};--x:${(m=='v'?c.xm:null)??c.x??.5};--z:${m=='v'?c.zm||1.25:c.z||1.3}" alt=""`;const s=c.foto||F.i;return `<img class="foto fEnc" src="img/${s}" ${e}><img class="fEnc fSue" src="img/${s}" ${e}>`}const f=F[m];return `<img class="foto" src="img/${f}" style="object-position:${ladoP(f)*100}% 50%" alt="">`};
/* diálogo sin botones (Alberto, 2-1): se avanza tocando la pantalla; el triángulo sale al acabar la frase y la flecha curva vuelve atrás. fSig sigue ahí, oculto, para el teclado y los lectores de pantalla */
const TRI='<i class="flT" aria-hidden="true"><svg viewBox="0 0 20 15"><path d="M3 2.500h14L10 12.500z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg></i>',VUELVE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.500 4.500L4 9l4.500 4.500"/><path d="M4 9h10a5.500 5.500 0 0 1 0 11H9"/></svg>';
const fondoReto=(st,m)=>D.fondoR(m).replace(/img\/oficina_[hv]\.jpg/,'img/'+FONDO[st.fondo||'oficina'][m]);
const barraN=o=>D.barra(esc(o||''),0),barraRe=r=>D.barraR(r.n,esc(r.nombre)).replace(`Reto ${r.n}`,numR(r));
/* el código se dibuja a partir del número (codigos.js). marca:'(17)' resalta ese dato en la solución */
const hrH=(hr,marca)=>[...String(hr).matchAll(/\((\d+)\)[^()\s]*|[^()\s]+/g)].map(m=>{const t=`<span class="ai">${esc(m[0])}</span>`;return marca&&m[0].startsWith(marca)?`<mark>${t}</mark>`:t}).join('<wbr>');
/* material de un reto que no es un código: documento {doc:['Albarán','Nº 118'],filas:[['Cajas','2'],…]} o foto {img:'x.jpg',tit:'…'}. marca = nombre de la fila que se resalta en la solución */
const esCod=e=>!!e.cod,labDoc=(e,cab,marca)=>`<div class="lab mini fDoc"><div class="cab2"><span>${esc(cab&&/^(Muestra|Entrega|Palé|Opción)/.test(cab[0])?cab[0]:(e.doc||[e.tit||''])[0])}</span><span>${esc(cab&&/^(Muestra|Entrega|Palé|Opción)/.test(cab[0])?(e.doc||[e.tit||''])[0]:(e.doc||[])[1]||'')}</span></div>${e.img?`<img src="img/${e.img}" alt="${esc(e.tit||'')}">`:''}${(e.filas||[]).map(([a,b])=>`<p><span>${esc(a)}</span>${marca&&marca==a?`<mark>${esc(b)}</mark>`:`<b>${esc(b)}</b>`}</p>`).join('')}</div>`;
const FMT={ean13:'EAN-13',itf14:'ITF-14',gs1:'GS1-128'},nomOp=(p,i)=>((/^(Entrega|Caja|Palé)$/.exec((p.ops[0].cab||[''])[0])||['Muestra'])[0])+' '+'ABC'[i];
const lab=(e,cab,marca)=>!esCod(e)?labDoc(e,cab,marca):`<div class="lab mini"><div class="cab2"><span>${esc(cab?cab[0]:'Etiqueta')}</span><span>${esc(cab?cab[1]:FMT[e.cod]||'')}</span></div>${window.CODIGO.svg(e.cod,e.hr)}<div class="hr">${hrH(e.hr,marca)}</div></div>`;
const CHECK='<svg class="fChk" viewBox="0 0 48 48" aria-hidden="true"><circle class="c1" cx="24" cy="24" r="22"/><circle class="c2" cx="24" cy="24" r="17.5"/><path pathLength="1" d="M16.2 24.6l5.4 5.4 10.4-11.4"/></svg>';

/* contenido de una parte del reto */
const etq=(r,p)=>p.etiqueta||r.etiqueta;
function cuerpo(k,n){const r=CASO.retos[k],p=r.partes[n],s=G.R[k],T=RZ.de(p);if(T)return `${p.regla?`<p class="pzRg">${esc(p.regla)}</p>`:''}<div class="pz">${T.pinta(p,s.sel[n],{vecino:vecino(k,n)})}</div>`;const E=etq(r,p),op=i=>s.sel[n]==null?'':s.sel[n]==i?'elg':'noelg';
 if(p.tipo=='elegir'){const largo=p.ops.some(o=>String(o.hr).length>40);return `${E?`<div class="fRef">${lab(E,E.cab||['Etiqueta del palé','GS1-128'])}</div>`:''}<div class="cajas3 fOps ${largo?'fLarga':''}">${p.ops.map((o,i)=>`<div class="cj fOp ${op(i)}" data-i="${i}" role="button" tabindex="0"><i>${'ABC'[i]}</i>${lab(o,o.cab&&/^Entrega/.test(o.cab[0])?['Entrega '+'ABC'[i],o.tit]:[nomOp(p,i),''])}</div>`).join('')}</div>`}
 if(p.tipo=='escribir')return `<div class="dos">${lab(E)}<div class="fEsc">${p.campos.map((w,i)=>`<label class="fCa" style="--nc:${w.n}"><small>${esc(w.t)}</small><input class="fIn" data-w="${i}" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="${w.n}" value="${s.sel[n][i]}" placeholder="${'–'.repeat(w.n)}" aria-label="${esc(w.t)}"></label>`).join('')}</div></div>`;
 return `<div class="dos">${E?lab(E):''}<div class="dec2 fDec">${p.ops.map((o,i)=>`<button class="fOp ${op(i)}" data-i="${i}">${esc(o)}</button>`).join('')}</div></div>`}
/* lo que se ve en la solución: la misma etiqueta del reto, con el dato que había que leer resaltado */
function pinSol(r){const z=r.partes.filter(q=>RZ.de(q)&&q.tipo!='encargo').pop();if(z)return `<div class="pzSol" inert>${RZ.de(z).pinta(z,RZ.de(z).sol(z),{})}</div>`;const p=r.partes[0];if(p.tipo=='escribir'){const E=etq(r,p);if(!E)return'';if(!esCod(E)){const v=p.campos.map(c=>c.ok).join(''),q=(E.filas||[]).find(x=>String(x[1]).replace(/\D/g,'')==v);return lab(E,null,r.marca||q&&q[0])}const v=p.campos.map(c=>c.ok),m=[...E.hr.matchAll(/(\(\d+\))([^()\s]*)/g)].find(x=>x[2]==v.join('')||x[2]==[...v].reverse().join(''));return lab(E,null,r.marca||m&&m[1])}
 if(p.tipo=='elegir')return `<div class="fSols">${r.partes.filter(q=>q.tipo=='elegir').map(q=>{const o=q.ops[q.ok];return lab(o,[q.tab||'Entrega '+'ABC'[q.ok],o.cab&&/^Entrega/.test(o.cab[0])?'':o.cab?o.cab[1]:''],r.marca||(/^\(00\).*\(/.test(o.hr)?'(00)':''))}).join('')}</div>`;return''}
const hecha=(k,n)=>{const p=CASO.retos[k].partes[n],s=G.R[k],T=RZ.de(p);if(T)return !!T.hecha(p,s.sel[n],vecino(k,n));return p.tipo=='escribir'?s.sel[n].every((x,i)=>x.length==p.campos[i].n):s.sel[n]!=null};
const resumen=(k,n)=>{const p=CASO.retos[k].partes[n],s=G.R[k];if(RZ.de(p))return p.tab;return p.tipo=='escribir'?s.sel[n].join('/'):p.tipo=='elegir'?nomOp(p,s.sel[n]):p.ops[s.sel[n]]};
/* lo respondido se ve en la ficha redonda (la letra elegida o un visto): el nombre de la parte no cambia, así nunca se sale de su sitio */
const marcaP=(k,i)=>CASO.retos[k].partes[i].tipo=='elegir'?'ABC'[G.R[k].sel[i]]:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
/* un reto en la pizarra saca cada ronda como un paso más de la cabecera */
const pasosDe=k=>{const r=CASO.retos[k],s=G.R[k];return r.partes.flatMap((x,i)=>{const T=RZ.de(x),y=i==s.parte;if(T&&!x.de&&T.pasos)return T.pasos(x,s.sel[i]).map(q=>({i,t:q.t,c:q.c=='act'&&!y?'pend':q.c}));return [{i,t:x.tab||'Parte '+(i+1),c:y?'act':hecha(k,i)?'ok':'pend',r:hecha(k,i)&&!T?resumen(k,i):''}]})};
function hoja(k){const r=CASO.retos[k],s=G.R[k],n=s.parte,p=r.partes[n],dos=r.partes.length>1;
 const falta=r.partes.findIndex((_,i)=>!hecha(k,i));
 const b=dos&&n<r.partes.length-1?['Siguiente',!hecha(k,n),'sig']:falta>=0&&falta!=n?['Ir a la parte '+(falta+1),false,'falta']:[r.pizarra?'Terminar':'Comprobar',falta>=0,'comp'],TP=dos?pasosDe(k):[];
 return `${dos?`<div class="stp2 fTabs" style="--np:${TP.length};--ip:${Math.max(0,TP.findIndex(x=>x.c=='act'))}"><i class="fPul"></i>${TP.map((x,j)=>`<button data-p="${x.i}" class="${x.c}" aria-label="${esc(x.t)}${x.r?': '+esc(x.r):''}"><em>${x.c=='ok'?marcaP(k,x.i):j+1}</em><b>${esc(x.t)}</b></button>`).join('')}</div>`:''}<div class="fCu${p.tipo=='encargo'?' pzEnc':''}"><h4>${esc(p.q)}</h4>${cuerpo(k,n)}</div><div class="pieh">${RZ.de(p)?`<p class="pzAy" role="status">${hecha(k,n)?'':esc(p.ayuda||RZ.de(p).ayuda||'')}</p>`:''}<span class="der"><button class="b p fComp${b[1]?' dis':''}" data-a="${b[2]}" ${b[1]?'aria-disabled="true"':''}>${b[2]=='falta'&&falta<n?D.sv('<path d="M14.5 6l-6 6 6 6"/>')+b[0]:b[0]+D.sv('<path d="M9.5 6l6 6-6 6"/>')}</button></span></div>`}

/* película antigua, como un proyector (Alberto, 2-1: sin puntos que suben). Nada flota: cada defecto salta de sitio a golpes de fotograma y dura un instante. Suciedad oscura y clara, pelos, rayas que tiemblan, la luz que parpadea y el cerco del cambio de bobina arriba a la derecha. Solo transform y opacity */
const PELI=(()=>{let s=9,r=()=>(s=(s*16807)%2147483647)/2147483647,h='';const M=['M3 9Q1 4 6 3T13 5Q17 9 12 12T5 13Q4 12 3 9','M2 6L7 2L12 5L15 4L13 10L8 13L4 11Z','M4 2Q9 1 10 6T14 12Q9 15 6 11T4 2','M1 8Q5 5 9 8T16 7Q12 11 8 10T1 8'];
 for(let i=0;i<26;i++)h+=`<svg class="mo${i%3?'':' cl'}" viewBox="0 0 18 16" style="--x:${(r()*92+2).toFixed(1)}%;--y:${(r()*88+3).toFixed(1)}%;--z:${(7+r()*13).toFixed(1)};--g:${(r()*360).toFixed(0)}deg;--t:${(1.3+r()*1.9).toFixed(2)}s;--d:${(-r()*3).toFixed(2)}s"><path d="${M[i%4]}"/></svg>`;
 for(let i=0;i<5;i++)h+=`<svg class="pe" viewBox="0 0 60 40" style="--x:${(6+r()*82).toFixed(0)}%;--y:${(12+r()*66).toFixed(0)}%;--g:${(r()*360).toFixed(0)}deg;--t:${(3.1+r()*2.4).toFixed(2)}s;--d:${(-r()*5).toFixed(2)}s"><path d="${['M2 30Q14 2 30 18T58 8','M4 6Q30 40 34 18T56 30','M2 20Q20 8 32 24Q40 36 50 22'][i%3]}"/></svg>`;
 return `<div class="fPeli" aria-hidden="true"><i class="gr"></i><i class="lz2"></i>${h}<i class="ra"></i><i class="ra b"></i><i class="ra c"></i><i class="bo"></i></div>`})();
/* las páginas de «En casos anteriores»: una foto por página, cada una con su movimiento. l[3]: {foto, x (qué parte se ve, 0 a 1), sube (cuánto se sube la foto, para que la franja de abajo no tape lo que está en el suelo; hasta .24), gente:[posturas], lado} */
const enPeli=st=>`<div class="fAnt">${st.L.map((l,i)=>{const q=l[3]||{};return q.foto?`<div class="fAnP${i%2?' otra':''}" data-i="${i}"><img class="fAnF" src="img/${q.foto}" alt="" style="object-position:${(q.x??.5)*100}% 50%${q.sube?`;top:${-q.sube*100}%`:''}">${(q.gente||[]).map((g,j,a)=>`<img class="fAnG" src="img/${/^(dn|dua)_/.test(g)?g.replace('dua_','dn_'):`pz2/${g}_base`}.webp" alt="" style="--gx:${a.length>1?[27,73][j]:(q.lado??.7)*100}%">`).join('')}</div>`:''}).join('')}<div class="fAnV"></div>${PELI}<i class="fB1"></i><i class="fB2"></i><b class="fAnT">${esc(st.titulo||'En casos anteriores')}</b><div class="fAnC"><small>${JUEGO?PROLOGO?'Prólogo':'Caso '+JUEGO.caso:'Caso nuevo'}</small><b>${esc(rotCaso())}</b></div></div>`;
/* la foto de esta página; si la frase no trae, sigue la de antes */
const pagPeli=(c,i)=>{let j=i;while(j>0&&!(c.st.L[j][3]||{}).foto)j--;SS().forEach(sc=>{const a=sc.querySelector('.fAnt');if(!a)return;a.querySelectorAll('.fAnP').forEach(f=>{const si=+f.dataset.i==j;f.classList.toggle('on',si);if(si)f.classList.add('ya')})})};
const rotCaso=()=>{const t=JUEGO?nomCaso():CASO.titulo.join(' ').replace(/^y /,'');return t[0].toUpperCase()+t.slice(1)};
/* ---------- pantallas ---------- */
const PINTA={
 portada:(st,m)=>`<div class="halo"></div><i class="rayo r1"></i><i class="rayo r2"></i><i class="rayo r3"></i><div class="cent">${D.D}${D.marca(...CASO.titulo)}${guardada()?`<button class="b p xl fGo" data-sigue="1">Continuar</button><button class="fCero">Empezar de cero</button>`:'<button class="b p xl fGo">Empezar</button>'}</div>${D.firma}`,
 /* cambio de lugar (Alberto, 31-12): sin hora escrita, sin visor y sin marco. Manda el cielo, que dice si es mañana, tarde o noche (st.momento), y la calle de la portada, sin coches, pasa detrás de los tres en miniatura. Un juego sin paisaje conserva los tejados de antes */
 lugar:(st,m)=>`<div class="lgf ${MOM[st.momento]||'man'}">${CALLE?'':D.SKY}</div>${CALLE?PAISAJE.html(CALLE,{base:'../img/',sinCoches:true,ritmo:.42,farolas:true,delante:MINIS}):''}<div class="lg fLug${CALLE?' conC':''}"><div class="info"><small class="tipo">${esc(st.tipo)}</small><b>${esc(st.nombre)}</b></div></div>`,
 charla:(st,m)=>`${st.peli?enPeli(st):st.tutR?fondoReto(st,m):foto(st,m)}<div class="cv fcv" data-boca="mueve"></div>${st.peli?'':st.tutR?barraRe(CASO.retos[st.reto]):barraN(st.objetivo)}<div class="panel fPan"><div class="tx"><span class="quien"></span><p class="dice"></p></div><div class="bots"><button class="b at fAt" aria-label="Atrás">${VUELVE}</button>${D.SIG('Siguiente','fSig')}</div>${st.peli?'<small class="fToca" aria-hidden="true">Toca para seguir</small>':TRI}</div>`,
 investigar:(st,m)=>invHtml(st,m),
 imagen:(st,m)=>`<div class="fImg"><img src="img/${st.foto}" alt="${esc(st.alt||'')}"></div><span class="insT fOn">Toca para seguir</span>`,
 intro:(st,m)=>{const r=CASO.retos[st.reto];return `${fondoReto(st,m)}${barraRe(r)}<div class="pts os fPts">${D.DM}<h3><small>${numR(r)}</small>${esc(r.nombre)}</h3>${r.equipo?`<p class="fEqu">${RZ.pantalla('azul')}${RZ.pantalla('naranja')}Junto a otro equipo</p>`:r.pizarra?`<p class="fEqu">${RZ.COL.map(RZ.pantalla).join('')}${r.pizarra=='una'?'Todos a una':'Competición'}</p>`:''}${r.plus||r.pizarra?'<span class="fNum fExt">Solo por gusto</span>':`<span class="fNum"><b>${G.R[st.reto].vale}</b> puntos</span>`}${D.SIG('Empezar','fGo')}</div>`},
 reto:(st,m)=>{const r=CASO.retos[st.reto];return `${fondoReto(st,m)}${barraRe(r)}<div class="hoja ancha r fHoja">${hoja(st.reto)}</div>`},
 comp:(st,m)=>{const r=CASO.retos[st.reto],c=FL.res||(FL.res={ok:1}),P=D.P.find(x=>x.id=='resultado'),v=CMP[quienC(r)],O=c.toalla?2:c.ok?(c.euf?1:0):2;
  const h=P.r(m,v,O),i=h.indexOf('<div class="cmp');return fondoReto(st,m).replace('<div class="bok',`<div class="cf${O==2?' ko':''}"><i></i><i></i><i></i></div>$&`)+h.slice(i).replace(/<div class="franja">.*?<\/div>/,`<div class="franja">${c.t[0]}<small>${c.t[1]}</small></div>`).replace(/<span class="sigue3">.*?<\/span>/,`<span class="sigue3">${D.SIG(c.toalla?'Continuar':c.ok?(suave(r)?'Seguir':'Ver los puntos'):'Intentarlo otra vez','fGo')}</span>`)},
 fallo:(st,m)=>{const r=CASO.retos[st.reto],s=G.R[st.reto];return `${fondoReto(st,m)}${barraRe(r)}<div class="pts os fPts">${D.DM}<h3><small>${numR(r)}</small>Ahora vale</h3><span class="fNum" data-de="${s.antes||r.puntos}" data-a="${s.vale}"><b>${s.antes||r.puntos}</b> de ${r.puntos}</span>${D.SIG('Volver al reto','fGo')}<button class="fSec fCuad">${D.BOMB}Ver pistas en el cuaderno</button></div>`},
 puntos:(st,m)=>{const r=CASO.retos[st.reto],p=G.pts[st.reto]||0,t=total(),no=G.R[st.reto].toalla;return `${fondoReto(st,m)}<div class="pts os fPts">${D.DM}<h3><small>${no?'Otra vez será':'¡Bien hecho!'}</small>${numR(r)} ${no?'no superado':'superado'}</h3><div class="filas vidrio"><div class="fila"><small>Sumas</small><span class="fN2" data-de="0" data-a="${p}" data-pre="${no?'':'+'}">${no?'':'+'}0</span></div><div class="fila col"><div class="fx"><small>Total del caso</small><span class="fN2" data-de="${t-p}" data-a="${t}"><b>${t-p}</b><i>de 100</i></span></div><div class="bar"><i class="fBar" style="width:${t-p}%" data-a="${t}"></i></div></div></div>${D.SIG(no?'Continuar':'Ver la respuesta','fGo')}</div>`},
 /* la barra está arriba desde el principio; al pulsar «Seguir» recoge el apunte (Alberto, 2-1) */resp:(st,m)=>{const r=CASO.retos[st.reto];return `${fondoReto(st,m)}${barraN(objDe(st))}<div class="sol fSol"><div class="solc"><div class="solh">${CHECK}<span><small>Solución del reto</small>${esc(r.solucion)}</span></div>${pinSol(r)}<div class="solv">${esc(r.explicacion)}</div></div></div><div class="panel fPan"><div class="tx"><span class="quien" style="--qc:${D.C.dua}">Dualito</span><p class="dice" data-t="${esc(r.apuntado||'¡Apuntado! Así no se nos olvida.')}"></p></div><div class="bots">${D.SIG('Seguir','fGo')}</div></div>`},
 toalla:(st,m)=>PINTA.comp(st,m),
 cierre:(st,m)=>`<div class="fCine"><img src="img/${FONDO[st.fondo||'acera'].i}" alt=""><div class="fCv"></div>${PELI}<i class="fB1"></i><i class="fB2"></i><p></p>${fotoFin(st)}</div><small class="fToca">Toca para seguir</small></div>`,
 final:(st,m)=>`${CALLE?`<div class="halo cielo"></div>${calle()}`:`<div class="halo"></div><div class="lgf pap finS halo2">${D.SKY}</div>`}<div class="pts finP fPts${JUEGO?' conSal':''}">${D.D}<h3>${JUEGO?`${PROLOGO?'Prólogo resuelto':'Caso resuelto'}<small>${PROLOGO?'':JUEGO.caso.split('.')[1]+'. '}${esc(nomCaso())}</small>`:'Caso resuelto'}</h3><div class="filas vidrio"><div class="fila col"><div class="fx"><small>Puntuación final</small><span class="cntF"><span class="fN2" data-de="0" data-a="${total()}">0</span><i>de 100</i></span></div><div class="bar"><i class="fBar" style="width:0%" data-a="${total()}"></i></div></div><div class="fila"><small>Fallos</small><span class="flF">${G.fallos}</span></div></div>${botPlus(st)}${JUEGO?'<div class="fSalT">':''}<button class="b p fCopN"><span>Copiar nota</span>${ICOP()}</button>${JUEGO?salidas()+'</div>':''}</div>${D.firma}`};
/* después del caso: los apuntes y el mapa de capítulos. Nada más (Alberto, 2-1) */
function nomCaso(){const [c,k]=JUEGO.caso.split('.').map(Number);return JUEGO.capitulos.find(x=>x.n===c).casos.find(x=>x.n===k).titulo}
function salidas(){return `<div class="fSal">${CASO.apuntes?'<button class="fApu">Apuntes</button>':''}<button data-ir="../?mapa=${JUEGO.caso.split('.')[0]}">Capítulos</button></div>`}
document.addEventListener('click',async e=>{const b=e.target.closest('.fSal button');if(!b||!NAV||!b.dataset.ir)return;const v=velo(b.closest('.s'),'background:#17151c;z-index:99;opacity:0');v.style.pointerEvents='auto';await v.animate([{opacity:0},{opacity:1}],{duration:REDUCE?1:420,fill:'forwards'}).finished;location.href=b.dataset.ir});
/* «Copiar nota»: el texto que el equipo pega en el aula virtual. Lleva la partida entera y la nota de los casos hechos del capítulo (partida.js y nota.js) */
const ICOP=()=>'<svg class="iCop" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.500V4.500A1.500 1.500 0 0 1 4.500 3h9A1.500 1.500 0 0 1 15 4.500V5"/></svg>',IOK=()=>'<svg class="iCop" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
const codNota=()=>NAV?PARTIDA.texto(JUEGO.id,JUEGO.enlace,JUEGO.caso):NOTA.codigo(window.CASO_ID,total(),G.sello||(G.sello=NOTA.sello()));FL.codNota=codNota;
/* puzle plus: se abre a quien ha resuelto todos los retos sin tirar la toalla. No cambia la nota */
const todoHecho=()=>Object.keys(CASO.retos).every(k=>CASO.retos[k].plus||CASO.retos[k].pizarra||G.R[k].ok);
const botPlus=st=>!CASO.plus?'':todoHecho()?`<button class="b p fPlus"><span>${G.R[CASO.plus].ok?'Puzle plus resuelto':'Abrir el puzle plus'}</span>${D.sv('<path d="M9.5 6l6 6-6 6"/>')}</button>`:'<p class="fPlusNo">El puzle plus se abre al resolver todos los retos</p>';
const objDe=st=>{if(st.objetivo)return st.objetivo;const h=S[st.reto+'h'];return h?h.objetivo:''};
const OSC=st=>st.peli||['intro','reto','comp','toalla','fallo','puntos','resp','cierre'].includes(st.k);

/* ---------- precarga: nunca se ve una pantalla en blanco ---------- */
const LISTA=new Map(),LISTAS=new Set();
const carga=u=>{if(!LISTA.has(u)){const i=new Image();i.src=u;LISTA.set(u,(i.decode?i.decode():Promise.resolve()).catch(()=>{}).then(()=>{LISTAS.add(u);return i}))}return LISTA.get(u)};
/* los del cuaderno se traen al arrancar y se quedan guardados: al abrirlo por primera vez ya están */['gorro','moneda','bombilla'].forEach(k=>carga(`img/ic_${k}.webp`));
const urls=h=>[...h.matchAll(/(?:src="|url\('?)([^"')]+\.(?:webp|png|jpg|svg))/g)].map(x=>x[1]);
const lista=hs=>Promise.race([Promise.all(hs.flatMap(urls).map(carga)),espera(3000)]);
/* Lo que tarda tiene su hueco y un esqueleto (DISENO.md §5). Las letras: hasta que llegan, cada texto es un bloque gris con su sitio.
   Las fotos y las figuras: el hueco queda reservado y entran con un fundido, nunca de golpe. */
const LETRAS=document.fonts?Promise.race([Promise.all(['750 20px Bri','600 20px Int'].map(f=>document.fonts.load(f))).catch(()=>{}),espera(4000)]):Promise.resolve();
/* una imagen que ya está traída se pinta en el acto: si además se fundiera, durante un instante no habría nada detrás (Alberto, 2-1) */
const tarda=r=>r.querySelectorAll('img').forEach(i=>{if(LISTAS.has(i.getAttribute('src'))){i.decoding='sync';return}if(i.complete||i._tarda)return;i._tarda=1;i.classList.add('fTarda');let h;
 if(i.matches('.foto,.fImg img,.bg,.fCine>img')){h=document.createElement('i');h.className='fEsqF';i.before(h)}
 const ya=()=>{i.classList.remove('fTarda');i._tarda=0;if(h)setTimeout(()=>h.remove(),320)};i.decode?i.decode().then(ya,ya):(i.onload=i.onerror=ya)});
/* pantallas que se pueden usar aunque la foto del fondo no haya llegado: esperan por ella, pero poco */
const SIN_FOTO=['intro','reto','fallo','puntos','resp'];
/* solo las posturas que salen en este caso, y solo por el lado en el que sale cada persona */
const USADAS=()=>{const J=JSON.stringify(CASO),lados={},U=new Set();for(const m of J.matchAll(/"(izq|der)":"(\w+)"/g))(lados[m[2]]=lados[m[2]]||new Set()).add(m[1]);
 for(const m of new Set(J.match(/\b(?!dn_|dua_)[A-Z]{3}_D\d\d(?:_der)?/g)||[]).add('ALB_D01_der').add('AIT_D01').add('SER_D01_der'))(lados[m.slice(0,3).toLowerCase()]||['izq','der']).forEach(l=>{for(const h of [0,1]){const k=D.LADO(D.NUEVA(m,h),l);if(D.PZ2[k])U.add(k)}});return [...U]};
FL.usadas=USADAS();FL.usadas.forEach(k=>(D.CONBOCA(k)?['base','boca1','boca2']:['base']).forEach(n=>carga(`img/${n=='base'?D.CARP(k):'pz2'}/${k}_${n}.webp`)));D.DUAQ.forEach(k=>carga(`img/${k}.webp`));D.DUAO.forEach(k=>carga(`img/${k}_o.webp`));
/* los fondos van en 2K: cada aparato baja primero los de su orientación, y los de la otra solo si se gira */
const FONDOS=()=>Object.values(FONDO).forEach(f=>Object.entries(f).forEach(([k,x])=>{if(k!=(innerHeight>innerWidth?'h':'v'))carga('img/'+x)}));FONDOS();addEventListener('resize',FONDOS);

/* ---------- cambio de pantalla ---------- */
let ocupado=0,vez=0;
const an=(e,k,o)=>e&&e.animate(k,{easing:SALE,fill:'backwards',duration:460,...o});
/* copia quieta de la pantalla que se va */
function sombra(sc){const g=sc.cloneNode(true);g.removeAttribute('id');g.classList.add('fSom','de-'+sc.id);
 const a=sc.querySelectorAll('*'),b=g.querySelectorAll('*');a.forEach((x,i)=>{const y=b[i],c=getComputedStyle(x);y.style.setProperty('animation','none','important');y.style.setProperty('transition','none','important');if(x.matches('.cvf.dua'))['height','bottom','left','width'].forEach(p=>y.style.setProperty(p,c[p],'important'));/* la foto guarda su desenfoque: en la copia ya no cuelga de la pantalla y, sin esto, se ponía nítida de golpe */if(x.matches('.foto,.fSue'))y.style.setProperty('filter',c.filter,'important');else if(x.getAnimations&&x.getAnimations().length||c.animationName!='none'){y.style.opacity=c.opacity;y.style.transform=c.transform;y.style.translate=c.translate;y.style.scale=c.scale;y.style.filter=c.filter}});
 g.querySelectorAll('.cuB,.cuVelo,.foco,.toast').forEach(x=>x.remove());sc.after(g);return g}
/* piezas: cómo entra y cómo sale cada una */
const PIEZAS=['.hoja','.fPts','.fSol','.fAp','.panel','.fcv','.cent','.inv','.cmp'];
function cruza(sc,g,st,prev){const q=s=>sc.querySelector(':scope>'+s),h=s=>g.querySelector(':scope>'+s);
 const aIntro=st.k=='intro'&&prev&&prev.k=='charla',f1=q('.foto'),f0=h('.foto'),mismo=f1&&f0&&f1.getAttribute('src')==f0.getAttribute('src'),vr1=!!q('.velo'),vr0=!!h('.velo');
 /* fondo: si es el mismo no se toca; el velo del reto entra y sale con un fundido */
 const fuera=(e,o)=>{if(e)e.animate([{opacity:getComputedStyle(e).opacity},{opacity:0}],{duration:420,easing:ENTRA,fill:'forwards',...o})};
 if(mismo&&vr1==vr0&&!(prev&&['comp','toalla'].includes(prev.k))){f0.remove();h('.fSue')?.remove();h('.velo')?.remove();h('.bok')?.remove();h('.vis')?.remove()}
 else{const F=document.createElement('div');F.className='fFon';[...g.children].forEach(e=>{if(e.matches('.foto,.fSue,.velo,.cf,.bok,.vis,.halo,.rayo,.lgf'))F.appendChild(e)});g.prepend(F);F.animate([{opacity:1},{opacity:0}],{duration:560,easing:'ease-in-out',fill:'forwards'})}
 /* barra: la misma barra se queda y solo cambia su texto */
 const b1=q('.barra'),b0=h('.barra');
 if(b1&&b0){const w0=b0.getBoundingClientRect().width,w1=b1.getBoundingClientRect().width,k=b1.offsetWidth/(w1||1),igual=b1.classList.contains('reto')==b0.classList.contains('reto');
  if(igual){b0.querySelectorAll('.mas1p,.micA').forEach(m=>{const t=m.getAnimations()[0]?.currentTime||0;b1.append(m);m.style.animationDelay=-t+'ms'});b0.remove()}else fuera(b0,{duration:aIntro?600:320,delay:aIntro?260:0});
  if(b0.querySelector('.obj').textContent!=b1.querySelector('.obj').textContent)an(b1.querySelector('.obj'),[{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:320,delay:140});
  if(!sc.closest('.mv')&&Math.abs(w0-w1)>1)an(b1,[{width:w0*k+'px'},{width:w1*k+'px'}],{duration:380})}
 else if(b1)an(b1,[{translate:'0 -120%'},{translate:'0 0'}],{duration:380,delay:120});
 else if(b0)b0.animate([{translate:'0 0'},{translate:'0 -120%'}],{duration:300,easing:ENTRA,fill:'forwards'});
 /* cuadro de diálogo */
 const p1=q('.panel'),p0=h('.panel'),nar=p0&&p0.classList.contains('fNarr');
 if(p1&&p0&&prev.k=='resp'&&FL.vuelo){[...p0.children].forEach(e=>fuera(e,{duration:240}));p0.style.setProperty('background','none','important');p0.style.setProperty('box-shadow','none','important');p0.style.setProperty('backdrop-filter','none','important');[...p1.children].forEach(e=>an(e,[{opacity:0},{opacity:1}],{duration:300,delay:20}))}else if(p1&&p0&&!nar)p0.remove();else{if(p1)an(p1,[{translate:'0 104%'},{translate:'0 0'}],{duration:480,delay:prev?120:0});if(p0)p0.animate([{translate:'0 0'},{translate:'0 104%'}],{duration:340,easing:ENTRA,fill:'forwards'})}
 /* personajes: entran y salen con el cuadro, nunca quedan flotando */
 const c0=h('.fcv');if(c0)c0.querySelectorAll('.fAc').forEach(w=>marcha(w,w.dataset.l));
 /* tarjetas */
 const s1=q('.fSol')&&q('.fSol .solc'),vu=prev&&prev.k=='resp'&&sigueVuelo(h('.fSol .solc'),sc.id);if(vu)g.style.pointerEvents='none';
 {['.hoja','.fSol','.fPts','.cent','.lg'].forEach(s=>{const e=h(s);if(e&&!(vu&&s=='.fSol'))e.animate([{opacity:1,transform:'none'},{opacity:0,transform:s=='.hoja'?'translateY(5%)':'translateY(-3%)'}],{duration:170,easing:ENTRA,fill:'forwards'})});
  const ho=q('.hoja');if(ho)an(ho,[{opacity:0,transform:`translateY(${sc.closest('.mv')?60:24}%)`},{opacity:1,offset:.45},{opacity:1,transform:'none'}],{duration:580,delay:170});
  if(s1)an(s1,[{opacity:0,translate:'0 24px'},{opacity:1,translate:'0 0'}],{duration:460,delay:190});
  const pt=q('.fPts');if(pt)[...pt.children].forEach((e,i)=>an(e,[{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:aIntro?560:440,delay:(aIntro?640:170)+i*(aIntro?110:70)}))}
 const i1=q('.inv'),i0=h('.inv');if(i1)an(i1,[{opacity:0},{opacity:1}],{duration:460,easing:ENTRA});if(i0)fuera(i0,{duration:460});
 fuera(h('.cmp'),{duration:260});fuera(h('.fImg'));fuera(h('.fCine'));fuera(h('.pie'),{duration:200});fuera(h('.ayu'),{duration:200});
 setTimeout(()=>g.remove(),aIntro?1000:760)}
const velo=(s,css,cls='')=>{const o=document.createElement('div');o.className='viaje '+cls;o.style.cssText+=';pointer-events:auto;'+css;s.parentElement.appendChild(o);return o};
const pone=(st,hs)=>{SS().forEach((sc,i)=>{sc.className='s pal5 '+(['comp','toalla'].includes(st.k)?'':'palCO ')+'f-'+st.k+(st.peli?' f-antes':'');sc.innerHTML=hs[i];sc.closest('.mv')?.classList.toggle('osc',OSC(st))})};

async function pasa(id,tipo){const st=S[id];if(!st||ocupado)return;ocupado=1;const yo=++vez,ant=S[FL.cur];if(FL.sal){FL.sal();FL.sal=null}
 /* la charla que sigue a otra charla en el mismo sitio no cambia de pantalla: nadie se mueve y sigue el diálogo */
 if(!tipo&&ant&&ant.k=='charla'&&st.k=='charla'&&ant.fondo==st.fondo&&FL.c&&FL.c.st===ant&&!document.querySelector('.s:not(.fSom) .fNarr')){const m=estado(FL.c.st.L,FL.c.i,FL.c.b);FL.cur=id;FL.hist.push(id);document.body.dataset.paso=id;
  SS().forEach(sc=>{const o=sc.querySelector('.barra .obj b');if(o&&o.textContent!=st.objetivo){o.textContent=st.objetivo;an(o,[{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:320})}});
  clearInterval(FL.c.t);const c=FL.c={st,i:0,b:m};linea(c,0);ocupado=0;marca();barPaso();guarda();return}
 const escudo=SS().map(s=>velo(s,'background:transparent;z-index:58'));
 if(st.antes)st.antes();if(st.k=='toalla'){const r=CASO.retos[st.reto];FL.res={ok:0,toalla:1,t:['¡Qué desastre!',r.toalla||`Menos mal que ${r.quien=='dua'?'Alberto':'Dualito'} sabía resolverlo.`]}}
 prep(st);const hs=IDS.map(i=>PINTA[st.k](st,i=='v1'?'h':'v'));
 const todo=Promise.all([LETRAS,SIN_FOTO.includes(st.k)?Promise.race([lista(hs),espera(1200)]):lista(hs)]);
 if(await Promise.race([todo.then(()=>0),espera(ant?250:120).then(()=>1)])){
  if(ant)SS().forEach(s=>s.classList.add('fEspera'));/* sigue la pantalla de antes: el botón pulsado late para que se vea que ha respondido */
  else{pone(st,hs);SS().forEach(s=>{s.classList.add('fEsq','fEsqP');tarda(s);const o=s.querySelector('.fHoja');if(o)fija(o,st.reto)});document.body.classList.add('fListo');LETRAS.then(()=>SS().forEach(s=>s.classList.remove('fEsq')))}
  await todo;SS().forEach(s=>s.classList.remove('fEspera'))}
 if(!tipo)tipo=!ant?'corte':st.peli||ant.peli?'negro':ant.k=='charla'&&ant.fondo=='puerta'&&st.fondo!='puerta'&&st.k!='portada'?'umbral':ant.k=='portada'&&st.k=='lugar'?FL.entrada:st.k=='comp'||st.k=='toalla'?'telon':st.k=='lugar'||ant.k=='lugar'||[st.k,ant.k].some(k=>k=='imagen'||k=='cierre')||st.k=='portada'||st.k=='final'?'negro':'cruza';
 if(REDUCE&&!['corte','negro'].includes(tipo))tipo='negro';
 FL.cur=id;FL.hist.push(id);document.body.dataset.paso=id;const listo=t=>{setTimeout(()=>{escudo.forEach(e=>e.remove());ocupado=0},t)};
 if(tipo=='corte'){pone(st,hs);inicia(st,0,ant);listo(0)}
 else if(tipo=='cruza'){SS().forEach((sc,i)=>{const g=sombra(sc);sc.className='s pal5 '+(['comp','toalla'].includes(st.k)?'':'palCO ')+'f-'+st.k+(st.peli?' f-antes':'');sc.innerHTML=hs[i];sc.closest('.mv')?.classList.toggle('osc',OSC(st))});
  inicia(st,1,ant);SS().forEach(sc=>{const g=sc.nextElementSibling;if(g&&g.classList.contains('fSom'))cruza(sc,g,st,ant)});listo(st.k=='comp'||st.k=='toalla'?300:st.k=='intro'?900:560)}
 else try{await TR[tipo](st,hs,ant,listo)}catch(err){/* si una transición falla, la pantalla entra igual y el juego sigue */console.warn(err);document.querySelectorAll('.viaje').forEach(e=>e.remove());pone(st,hs);inicia(st,0,ant);listo(0)}
 document.body.classList.add('fListo');SS().forEach(tarda);marca();barPaso();guarda()}
window.FLir=id=>id.endsWith('-')?salta(id):pasa(id);/* textos del tutorial: {lugar} se rellena con el último cambio de escenario; zoomPC es el de ordenador */
const lugarDe=st=>{for(let i=ORDEN.indexOf(st.id);i>=0;i--)if(S[ORDEN[i]].k=='lugar')return S[ORDEN[i]].tipo.toLowerCase();return 'escena'};
/* tutorial:true enseña los seis pasos; tutorial:['radar'], solo esos (false = este paso no sale) */window.FLUJO_GUIA=(a,m)=>{const st=S[FL.cur],g=st&&st.guia;if(Array.isArray(st?.tutorial)&&!st.tutorial.includes(a))return false;const t=g&&(m=='h'&&g[a+'PC']||g[a]);return t&&t.replace('{lugar}',lugarDe(st))};window.FLUJO_COSA=1;

/* transiciones con carácter */
const yv=sc=>{const v=sc.querySelector('.fMini'),a=v&&v.getBoundingClientRect(),R=sc.getBoundingClientRect();return v?((a.top+a.height/2-R.top)/R.height*100).toFixed(1):45};
const cuadro=()=>new Promise(r=>requestAnimationFrame(()=>r()));
const TR={
 /* fundido a negro. Al salir del negro está todo colocado; después baja la barra y empieza el texto */
 async negro(st,hs,ant,listo){const L=st.k=='imagen'||ant&&ant.k=='imagen';const o=SS().map(s=>velo(s,'background:#000;z-index:57'));o.forEach(x=>x.animate([{opacity:0},{opacity:1}],{duration:L?420:400,easing:ENTRA,fill:'forwards'}));await espera(L?480:560);
  pone(st,hs);inicia(st,2,ant);const bs=SS().map(s=>s.querySelector(':scope>.barra'));bs.forEach(b=>b&&(b.style.visibility='hidden'));await espera(220);
  o.forEach(x=>x.animate([{opacity:1},{opacity:0}],{duration:600,easing:'ease-out',fill:'forwards'}).onfinish=()=>x.remove());await espera(560);
  bs.forEach(b=>{if(!b)return;b.style.visibility='';an(b,[{translate:'0 -120%',opacity:0},{translate:'0 0',opacity:1}],{duration:320})});listo(200)},
 /* 2 · Dentro del visor: la cara de Dualito crece hasta llenar la pantalla, cierra los ojos al coger impulso (si crecían con ella se iban uno a cada lado y parecía bizco), un instante a oscuras y se abre el sitio nuevo.
    Nada mide más que la pantalla: la cara es un recorte (clip-path) de una capa plana y el círculo final es un agujero en el telón. Una cara
    gigante escalada (versión anterior) dejaba trozos blancos en el móvil, porque el navegador no puede guardar capas tan grandes. */
 async visor(st,hs,ant,listo){const T=1450,E='cubic-bezier(.62,.02,.3,1)',V=SS().map(sc=>{const c=sc.querySelector('.cent .cara'),r=c.getBoundingClientRect(),R=sc.getBoundingClientRect(),k=sc.offsetWidth/R.width,
   /* los ojos salen de donde están en ese instante, con su color y su brillo: nada salta al centro */OJ=[...c.querySelectorAll('.ojos i')].slice(0,2).map(i=>{const q=i.getBoundingClientRect(),z=getComputedStyle(i);return {dx:(q.left+q.width/2-r.left-r.width/2)/r.width,dy:(q.top+q.height/2-r.top-r.height/2)/r.width,al:q.height/r.width/(39/150),bg:z.backgroundColor,em:parseFloat(z.fontSize)}}),W=sc.offsetWidth,H=sc.offsetHeight,w0=r.width*k,w1=Math.max(1.95*W,2.7*H);
   const x0=(r.left+r.width/2-R.left)*k,y0=(r.top+r.height/2-R.top)*k,v=velo(sc,'background:transparent;opacity:1;overflow:hidden;z-index:57','fVis');sc.classList.add('fQuieta');
   v.innerHTML='<i class="vh"></i><i class="vb"></i><i class="vn"></i><i class="vo a"></i><i class="vo n"></i>';c.style.visibility='hidden';
   /* tres momentos: donde está, un poco más pequeña (coge impulso) y dentro */
   const M=[[x0,y0,w0],[W/2+(x0-W/2)*.98,H/2+(y0-H/2)*.98,w0*.94],[W/2,H/2,w1]],of=[0,.16,1],an2=(e,K)=>e.animate(K.map((x,i)=>({...x,offset:of[i],...(i==1?{easing:E}:{})})),{duration:T,fill:'forwards'});
   const caja=(m,g)=>{const w=m[2]*(1+g*2),h=m[2]/1.372+m[2]*g*2,q=(a,b)=>a.map(x=>(x*b).toFixed(1)+'px').join(' ');return {clipPath:`inset(${(m[1]-h/2).toFixed(1)}px ${(W-m[0]-w/2).toFixed(1)}px ${(H-m[1]-h/2).toFixed(1)}px ${(m[0]-w/2).toFixed(1)}px round ${q([.42,.42,.39,.39],w)} / ${q([.59,.59,.29,.29],h)})`}};
   /* el halo de la cara la acompaña y se apaga al entrar */{const h=v.children[0];h.style.cssText=`width:${w0}px;height:${w0/1.5}px;margin:${-w0/3}px 0 0 ${-w0/2}px;border-radius:99px;box-shadow:${getComputedStyle(c).boxShadow}`;an2(h,M.map(m=>({transform:`translate(${m[0].toFixed(1)}px,${m[1].toFixed(1)}px) scale(${Math.min(3,m[2]/w0).toFixed(4)})`})));h.animate([{opacity:1},{opacity:1,offset:.2},{opacity:0,offset:.42},{opacity:0}],{duration:T,fill:'forwards'})}
   v.children[1].style.background='#e6d3b4';an2(v.children[1],M.map((m,i)=>caja(m,i<2?.11:.03)));an2(v.children[2],M.map(m=>caja(m,0)));
   const em=Math.min(w1,W*2.2)/150;[...v.querySelectorAll('.vo')].forEach((e,i)=>{const s=i?1:-1,o=OJ[i];e.style.cssText=`width:${15.3*em}px;height:${39*em}px;margin:${-19.5*em}px 0 0 ${-7.65*em}px;border-radius:${8*em}px;background:${o.bg};box-shadow:0 0 ${14*em}px ${o.bg.replace('rgb(','rgba(').replace(')',',.67)')}`;const pos=(m,x,y,a)=>{const z=m[2]/150/em;return {transform:`translate(${(m[0]+x*m[2]).toFixed(1)}px,${(m[1]+y*m[2]).toFixed(1)}px) scale(${z.toFixed(4)},${(z*a).toFixed(4)})`}};an2(e,[pos(M[0],o.dx,o.dy,Math.max(.08,Math.min(1,o.al))),pos(M[1],s*31.65/150,0,1),pos(M[2],s*31.65/150,0,1)]);/* y los cierra antes de llegar: así nunca se ve un ojo por cada lado */e.animate([{clipPath:'inset(-60px)'},{clipPath:'inset(-60px)',offset:.15},{clipPath:'inset(46% 0 46% 0)',offset:.33},{clipPath:'inset(46% 0 46% 0)'}],{duration:T,fill:'forwards'});e.animate([{opacity:1},{opacity:1,offset:.32},{opacity:0,offset:.4},{opacity:0}],{duration:T,fill:'forwards'})});
   [...sc.querySelector('.cent').children].forEach(e=>{if(e!==c)e.animate([{opacity:1},{opacity:0}],{duration:420,easing:ENTRA,fill:'forwards'})});return v});
  await espera(T+40);V.forEach(v=>{v.innerHTML='';v.style.background='#17151c'});await cuadro();pone(st,hs);inicia(st,1,ant);await cuadro();await cuadro();
  /* el telón se abre desde el centro del visor nuevo */
  await Promise.all(SS().map((sc,i)=>{const v=V[i],W=sc.offsetWidth,H=sc.offsetHeight,cy=yv(sc)/100*H,mx=Math.hypot(W/2,Math.max(cy,H-cy))+4;return new Promise(fin=>{const t0=performance.now(),D0=900;(function p(t){const x=Math.min(1,Math.max(0,(t-t0)/D0)),e=x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,r=(mx*e).toFixed(1),c=`path(evenodd,"M0 0H${W}V${H}H0Z M${W/2-r} ${cy}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z")`;v.style.clipPath=c;v.style.webkitClipPath=c;if(x<1)requestAnimationFrame(p);else{v.remove();fin()}})(t0)})}));listo(0)},
 /* Comprobar: todo a negro, un momento de espera y sale quien comprueba. El fondo sigue negro y se va encendiendo (flujos.css, .f-comp) */
 async telon(st,hs,ant,listo){const o=SS().map(s=>velo(s,'background:#000;z-index:57'));o.forEach(x=>x.animate([{opacity:0},{opacity:1}],{duration:360,easing:ENTRA,fill:'forwards'}));await espera(360+640);pone(st,hs);inicia(st,2,ant);await cuadro();o.forEach(x=>x.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'}).onfinish=()=>x.remove());listo(300)},
 /* La puerta: la cámara cruza el umbral y se llena de luz */
 async umbral(st,hs,ant,listo){const o=SS().map(s=>velo(s,'background:#ffe9cf;z-index:57;opacity:0'));SS().forEach(sc=>{const f=sc.querySelector('.foto');f.style.transformOrigin=sc.id=='v1'?'19% 60%':'57% 45%';f.animate([{transform:'none'},{transform:'scale(1.9)'}],{duration:1150,easing:'cubic-bezier(.6,0,.6,1)',fill:'forwards'});['.fcv','.fLuz'].forEach(q=>{const c=sc.querySelector(':scope>'+q);if(!c)return;const r=c.getBoundingClientRect(),z=f.getBoundingClientRect(),K=sc.offsetWidth/sc.getBoundingClientRect().width,o=sc.id=='v1'?[.19,.6]:[.57,.45];c.style.transformOrigin=`${(z.left+z.width*o[0]-r.left)*K}px ${(z.top+z.height*o[1]-r.top)*K}px`;c.animate([{transform:'none'},{transform:'scale(1.9)'}],{duration:1150,easing:'cubic-bezier(.6,0,.6,1)',fill:'forwards'})});/* él entra primero */sc.querySelectorAll('.fcv .fAc').forEach(w=>w.animate([{transform:'none',opacity:1},{transform:'none',opacity:0}],{duration:420,delay:60,easing:'ease-in',fill:'forwards'}));['.panel','.barra','.fPta'].forEach(q=>sc.querySelector(':scope>'+q)?.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'}))});
  o.forEach(x=>x.animate([{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:1100,easing:'ease-in',fill:'forwards'}));await espera(1160);pone(st,hs);inicia(st,2,ant);o.forEach(x=>x.animate([{opacity:1},{opacity:0}],{duration:760,easing:'ease-out',fill:'forwards'}).onfinish=()=>x.remove());listo(700)},
 /* 3 · Dos colores: el azul y el naranja de sus ojos cruzan la pantalla */
 async color(st,hs,ant,listo){const A=SS().map(s=>velo(s,'background:#8fd0ff;z-index:56;opacity:1')),B=SS().map(s=>velo(s,'background:#ef7d22;z-index:57;opacity:1'));const e={duration:420,easing:'cubic-bezier(.65,0,.35,1)',fill:'both'};
  A.forEach(x=>x.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],e));B.forEach(x=>x.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{...e,delay:120}));await espera(580);A.forEach(x=>x.remove());pone(st,hs);inicia(st,1,ant);
  B.forEach(x=>x.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 0 100%)'}],e).onfinish=()=>x.remove());listo(460)},
 /* 4 · Parpadeo: se cierran y se abren los párpados */
 async parpado(st,hs,ant,listo){const m=t=>`background:#17151c;z-index:57;opacity:1;height:52%;${t?'bottom:auto;border-radius:0 0 50% 50%/0 0 18% 18%':'top:auto;border-radius:50% 50% 0 0/18% 18% 0 0'}`;const a=SS().map(s=>velo(s,m(1))),b=SS().map(s=>velo(s,m(0)));const e={duration:300,easing:'cubic-bezier(.6,0,.8,.4)',fill:'forwards'};
  a.forEach(x=>x.animate([{translate:'0 -105%'},{translate:'0 0'}],e));b.forEach(x=>x.animate([{translate:'0 105%'},{translate:'0 0'}],e));await espera(400);pone(st,hs);inicia(st,1,ant);const f={duration:520,easing:SALE,fill:'forwards'};
  a.forEach(x=>x.animate([{translate:'0 0'},{translate:'0 -105%'}],f).onfinish=()=>x.remove());b.forEach(x=>x.animate([{translate:'0 0'},{translate:'0 105%'}],f).onfinish=()=>x.remove());listo(480)}};

/* ---------- sonido: de momento solo suena el texto de los diálogos (voces.js). Para lo demás, el motor solo avisa de lo que pasa y el futuro módulo de sonido escuchará estos avisos:
   document.addEventListener('dualito:sonido',e=>…) con e.detail = {que:'toc'|'chispa'|'guarda'|'acierto'|'fallo'|'toalla'|'linea', …} ---------- */
FL.sonido=true;const suena=(que,mas)=>{if(FL.sonido)document.dispatchEvent(new CustomEvent('dualito:sonido',{detail:{que,...mas}}))};
document.addEventListener('click',e=>{const b=e.target.closest('.cuSon');if(b)setTimeout(()=>{FL.sonido=!b.classList.contains('off');if(!FL.sonido)VOZ.calla();document.querySelectorAll('.cuSon').forEach(x=>{x.classList.toggle('off',!FL.sonido);x.setAttribute('aria-checked',FL.sonido)})},0)});

/* los apuntes: apuntes.js pinta la hoja; aquí se sabe qué retos están resueltos. Lo que se abre por primera vez se escribe delante del jugador */
const hechoR=()=>Object.keys(CASO.retos).filter(k=>{const c=CASO.retos[k].clave;return c&&G.claves.some(x=>x[0]==c[0])});
if(CASO.apuntes)window.FLUJO_APU=sc=>{const h=hechoR(),u=h[h.length-1],n=u&&G.apV!=u?u:null;APU.abre(sc,sc.querySelector('.cuPk')||sc,h,{nuevo:n});if(n){G.apV=u;guarda()}};
document.addEventListener('click',e=>{const b=e.target.closest('.fApu');if(b)APU.abre(b.closest('.s'),b,CASO.apuntes.apartados.map(p=>p.reto),{fin:1})});

/* ---------- arranque de cada pantalla ---------- */
function prep(st){if(st.k=='portada'&&FL.hist.length&&S[FL.cur]&&S[FL.cur].k=='final'){nueva();olvida()}if(st.k=='investigar')invPrep(st);
 if(st.k=='comp'&&!FL.res)FL.res={ok:1,t:['¡Correcto!','Sabía que lo verías']}}
const activo=(st,f)=>(...a)=>{if(S[FL.cur]===st)f(...a)};
/* los apuntes de Dualito se escriben solos (Alberto, 2-1): sin pantalla ni botón. Un solo movimiento: al pulsar «Seguir», la tarjeta de la solución se encoge y vuela al cuaderno mientras debajo ya se funde la conversación; al llegar, el cuaderno la recibe y de la píldora se despliega «Añadido a tus apuntes», que luego se recoge igual.
   El vuelo empieza en la pantalla que se va y sigue en su copia (cruza), por eso se guarda en FL.vuelo.
   Si se tiró la toalla no hay solución: el aviso sale en la siguiente pantalla con cuaderno. En las partidas guardadas el dato se llama «claves» */
const tApu=k=>CASO.apuntes&&(CASO.apuntes.apartados.find(p=>p.reto==k)||{}).t,VUELO=860;
function apunta(st){const k=st.k=='resp'?st.reto:G.porAp;if(!k||!CASO.retos[k]?.clave)return;const c=CASO.retos[k].clave;
 if(st.k=='resp'){if(G.claves.some(x=>x[0]==c[0]))return;G.claves.push(c);G.porAp=k;suena('guarda');FL.vuelo={t:performance.now(),k:{}};
  SS().forEach(sc=>{const b=sc.querySelector('.barra .cara'),o=sc.querySelector('.fSol .solc');if(!b||!o)return;const z=b.getBoundingClientRect(),q=o.getBoundingClientRect(),K=sc.offsetWidth/sc.getBoundingClientRect().width,x=(z.left+z.width/2-q.left-q.width/2)*K,y=(z.top+z.height/2-q.top-q.height/2)*K;
   FL.vuelo.k[sc.id]=[{transform:'none',opacity:1,easing:'cubic-bezier(.45,0,.25,1)'},{transform:`translate(${x*.5}px,${y*.62}px) scale(.42)`,opacity:1,offset:.5,easing:'cubic-bezier(.3,.3,.3,1)'},{opacity:.95,offset:.84},{transform:`translate(${x}px,${y}px) scale(.05)`,opacity:0}];sigueVuelo(o,sc.id)});return 1}
 if(!SS().every(sc=>sc.querySelector('.barra')))return;G.porAp=null;const v=FL.vuelo,T=v&&!REDUCE?Math.max(0,VUELO-performance.now()+v.t):500;setTimeout(()=>{if(FL.vuelo===v)FL.vuelo=null},VUELO);
 setTimeout(activo(st,()=>SS().forEach(sc=>{const br=sc.querySelector('.barra'),b=br?.querySelector('.cara');if(!b)return;D.cuRecibe(b,0);
  br.insertAdjacentHTML('beforeend',`<span class="micA" role="status">Añadido a tus apuntes<b>${esc(tApu(k)||c[0])}</b></span>`);const m=br.lastElementChild;setTimeout(()=>m.remove(),4400)})),Math.max(0,T-60));return 1}
function sigueVuelo(o,id){const k=FL.vuelo?.k?.[id];if(!k||!o)return;o.style.transform='none';o.style.opacity=1;o.animate(k,{duration:REDUCE?1:VUELO,fill:'both'}).currentTime=Math.min(REDUCE?1:VUELO,performance.now()-FL.vuelo.t);return 1}
function inicia(st,modo){camara();if(st.k!='resp')apunta(st);
 if((st.k=='lugar'||st.k=='final')&&CALLE)SS().forEach(sc=>{const i=document.createElement('i');i.style.cssText='position:absolute;width:calc(100*var(--u))';sc.append(i);const u=i.offsetWidth/100;i.remove();PAISAJE.arranca(sc,u||1);alumbra(sc)});
 if(st.k=='lugar'){setTimeout(activo(st,()=>pasa(st.next)),4700)}
 if(st.gen!=null){const a=G.gente=G.gente||{};(a[st.inv]=a[st.inv]||new Set()).add(st.gen)}
 if(st.k=='charla')charla(st,modo);
 if(st.k=='investigar'){SS().forEach(sc=>invPon(sc,st));if(hecho(st))setTimeout(activo(st,()=>cuando(()=>pasa(st.next))),1600);else llama(st,1400)}
 if(st.k=='resp')SS().forEach(sc=>escribe(sc.querySelector('.dice'),sc.querySelector('.dice').dataset.t,500));
 if(['fallo','puntos','final'].includes(st.k))setTimeout(activo(st,cuenta),900);
 if(st.k=='reto'){SS().forEach(sc=>fija(sc.querySelector('.fHoja'),st.reto));G.R[st.reto].parte=G.R[st.reto].parte||0;}
 if(st.k=='comp'||st.k=='toalla'){const c=FL.res;setTimeout(activo(st,()=>suena(c.toalla?'toalla':c.ok?'acierto':'fallo',{quien:quienC(CASO.retos[st.reto])})),2200)}
 if(st.k=='comp'||st.k=='toalla')FL.sal=()=>{FL.res=null};
 if(st.k=='cierre')cierre(st)}
function cuenta(){SS().forEach(sc=>{sc.querySelectorAll('.fNum[data-de],.fN2').forEach(e=>{const a=+e.dataset.de,b=+e.dataset.a,b0=e.querySelector('b')||e,t0=performance.now(),d=900;const f=t=>{if(!e.isConnected)return;const x=Math.min(1,(t-t0)/d),n=Math.round(a+(b-a)*(1-Math.pow(1-x,3)));b0.textContent=(e.dataset.pre||'')+n+(e.dataset.pos||'');if(x<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
 sc.querySelectorAll('.fBar').forEach(e=>{e.style.width=e.dataset.a+'%'})})}
/* texto a máquina */
function escribe(d,t,delay=0,fin){if(!d)return;clearInterval(d._t);clearTimeout(d._w);d.closest('.fPan')?.classList.remove('fLis');d._full=t;d._n=0;d._fin=fin;const pi=d._pi?`<em class="fPi">(${esc(d._pi)})</em>`:'';d.innerHTML=D.tw(t,0)+pi;let n=0;d._t=1;/* nadie habla hasta que se le ve: si entra o cambia de postura, el texto, el sonido y la boca esperan a que esté en su sitio y con la imagen cargada (Alberto, 2-1) */const cv=d.closest('.s')?.querySelector('.fcv'),hasta=performance.now()+delay+2500;const arranca=()=>{if(cv&&d._hab&&performance.now()<hasta&&d.isConnected&&!seVe(cv,d._hab.slice(2))){d._w=setTimeout(arranca,40);return}const t0=performance.now(),q=(d._hab||'').slice(2),R=VOZ.ritmo(q,t)/1000;if(FL.sonido&&!S[FL.cur]?.peli/* la película va sin voz (Alberto, 2-1) */)VOZ.habla(q,t);/* por reloj, no por vueltas: así va a la misma velocidad en cualquier aparato y el sonido no se separa de las letras */d._t=setInterval(()=>{if(!d.isConnected){clearInterval(d._t);VOZ.calla();return}const m=Math.min(t.length,Math.floor((performance.now()-t0)*R)+1);if(m==n)return;n=m;d.innerHTML=D.tw(t,n)+pi;d._n=n;if(n>=t.length)acaba(d,1)},16);if(cv&&d._hab){clearTimeout(cv._calla);cv.dataset.hab=d._hab;cv._hab0=t0}};d._w=setTimeout(arranca,delay)}
/* ¿está ya a la vista quien va a hablar? _ve lo ponen la entrada y el cambio de postura */
const seVe=(cv,q)=>{const w=cv.querySelector(`.fAc.a-${q}:not(.va)`);return !w||performance.now()>=(w._ve||0)&&![...w.querySelectorAll('.fPz')].some(z=>z._espera)&&!w.querySelector('.fTarda')};
/* una frase muy corta también mueve la boca: como poco, medio segundo */
const BOCA_MIN=520;
function acaba(d,sola){if(!d||!d._t)return false;VOZ.calla();clearTimeout(d._w);clearInterval(d._t);d._t=null;d.closest('.fPan')?.classList.add('fLis');d.textContent=d._full;if(d._pi)d.insertAdjacentHTML('beforeend',`<em class="fPi ve">(${esc(d._pi)})</em>`);const cv=d.closest('.s')?.querySelector('.fcv');if(cv){clearTimeout(cv._calla);const f=sola&&cv.dataset.hab?BOCA_MIN-(performance.now()-cv._hab0):0;if(f>0)cv._calla=setTimeout(()=>{delete cv.dataset.hab},f);else delete cv.dataset.hab}if(d._fin)d._fin();return true}

/* ---------- conversación ---------- */
/* Dualito: junto a alguien, en su sitio de «Colocar a Dualito»; solo, en el sitio del personaje de ese lado. Siempre el mismo tamaño y nunca en el centro */
const POSD={/* al lado de quien está a la izquierda, pero sin taparle la mano abierta */junto:{v1:54,v2:71,v3:71},conIzq:{v1:41.3,v2:42,v3:42},conDer:{v1:60.8,v2:62,v3:62},izq:{v1:30,v2:25,v3:26},der:{v1:70,v2:75,v3:74}};
/* mira y señala siempre hacia dentro: las posturas giradas (08-11) miran a la derecha y solo sirven a la izquierda; a la derecha se usa su equivalente de frente */
const DUAPOSE=(p,l,hab)=>{let k=D.DN(p||'dua');if(!D.DNS.includes(k))k='dn_01';return D.DUA2(k,l=='izq',hab)};
/* entre dos personas, Dualito atiende: mira a quien habla y, si habla él, a quien acaba de hablar. Devuelve el lado en el que está esa persona */
const ATIENDE=(L,i,e)=>{if(!e.izq||!e.der)return null;for(let j=i;j>=0;j--){const q=L[j][0];if(e.izq==q)return 'izq';if(e.der==q)return 'der'}return null};
const REPOSO={alb:D.SERIE?'ALB_D10_der':'ALB_D01_der',ait:D.SERIE?'AIT_D10':'AIT_D02',dua:'dua',rep:'REP_D05_der',ser:'SER_D01_der'};
const GEN=CASO.gente||{};for(const k in GEN)if(GEN[k].reposo)REPOSO[k]=GEN[k].reposo;
/* las posturas fuertes no se quedan congeladas: quien lleva dos frases callado vuelve a una de escucha */
const RELAJA={AIT_D05_der:'AIT_D01_der',AIT_D07_der:'AIT_D01_der',AIT_D04_der:'AIT_D02_der',AIT_D06_der:'AIT_D02_der',AIT_D08_der:'AIT_D02_der',AIT_D03_der:'AIT_D02_der',AIT_D09_der:'AIT_D02_der',ALB_D02:'ALB_D01',ALB_D04:'ALB_D01',ALB_D05:'ALB_D01',ALB_D06:'ALB_D01',ALB_D07:'ALB_D01',ALB_D02_der:'ALB_D01_der',ALB_D04_der:'ALB_D01_der',ALB_D05_der:'ALB_D01_der',ALB_D06_der:'ALB_D01_der',ALB_D07_der:'ALB_D01_der',AIT_D05:'AIT_D01',AIT_D07:'AIT_D01',AIT_D04:'AIT_D02',AIT_D06:'AIT_D02',AIT_D08:'AIT_D02',AIT_D03:'AIT_D02',AIT_D09:'AIT_D02',REP_D02_der:'REP_D05_der',REP_D03_der:'REP_D05_der',REP_D04_der:'REP_D05_der',REP_D06_der:'REP_D05_der',REP_D07_der:'REP_D05_der',SER_D02_der:'SER_D01_der',SER_D04_der:'SER_D01_der',dn_03:'dn_01',dn_04:'dn_01',dn_05:'dn_01',dn_07:'dn_01',dn_09:'dn_01'};
/* las cinco nuevas de Alberto también descansan. Las de lucirse (brazos en jarras, orgulloso) solo valen mientras habla: en la frase siguiente ya escucha (Alberto, 2-1) */
['09','20','21','22','23'].forEach(n=>['','_der'].forEach(d=>RELAJA['ALB_D'+n+d]='ALB_D01'+d));const LUCE=/^ALB_D2[03]/;
/* nadie habla a la vez: con un brazo levantado para hablar solo puede estar quien tiene la palabra. Los demás bajan el brazo en ese mismo instante, lo pida o no el guion */
const HABLA=/^(ALB_D0[245]|AIT_D04|REP_D02|SER_D0[24])/;for(const k in GEN)for(const K in GEN[k].poses||{})if(K!=GEN[k].reposo&&!RELAJA[K])RELAJA[K]=GEN[k].reposo;const habla=K=>HABLA.test(K)||Object.values(GEN).some(g=>(g.habla||[]).includes(K));
/* Alberto y Aitana: la misma emoción tiene imagen de escuchar y de hablar; habla solo quien tiene la palabra en esta frase */
function estado(L,i,b){const r=estado0(L,i,b);for(const q of ['alb','ait'])if(r.pose[q])r.pose[q]=D.NUEVA(r.pose[q],L[i][0]==q);return r}
function estado0(L,i,b){let e=b?b.e:{};const pose=b?{...b.pose}:{...REPOSO},t=b?{...b.t}:{};for(let j=0;j<=i;j++){const l=L[j];if(l[3]&&l[3].esc)e=l[3].esc;if(l[3]&&l[3].pos)Object.assign(pose,l[3].pos);if(l[0]=='nar')continue;if(l[1])pose[l[0]]=l[1];t[l[0]]=0;for(const q in pose)if(q!=l[0]&&(t[q]=(t[q]||0)+1)>=(LUCE.test(pose[q])?1:2)){const k=q=='dua'?D.DN(pose[q]):pose[q];if(D.SERIE&&(q=='alb'||q=='ait'))pose[q]=REPOSO[q];else if(RELAJA[k])pose[q]=RELAJA[k]}for(const q in pose)if((!D.SERIE||q!='alb'&&q!='ait')&&q!=l[0]&&habla(pose[q]))pose[q]=RELAJA[pose[q]]||REPOSO[q]}return {e,pose,t}}
/* una charla sin colocación propia hereda la de la charla anterior del mismo sitio */
const base=st=>{if((st.L[0][3]||{}).esc)return null;for(let i=ORDEN.indexOf(st.id)-1;i>=0;i--){const a=S[ORDEN[i]];if(a.k=='lugar')return null;if(a.k=='charla'&&a.fondo==st.fondo)return estado(a.L,a.L.length-1,base(a))}return null};
function charla(st,modo){const c=FL.c={st,i:-1,b:base(st)};if((st.L[0][3]||{}).espera=='puerta')puerta(c);else linea(c,0,modo)}
/* llegar y llamar: se ve la puerta; al tocarla suenan los golpes y responde quien está dentro */
/* el hueco de la puerta, medido sobre la foto (0 a 1). Se lleva a la pantalla con el mismo recorte que la foto, así la luz encaja en el marco en cualquier tamaño */
/* la puerta de Dual & Co. es común (recursos/img/puerta_*): un caso solo escribe PUERTA si usa otra */
const PUERTA={puerta_h:[[.1458,.3241],[.2,.3648],[.1484,.963],[.0849,.972],[.0865,.946],[.099,.7426]],puerta_v:[[.4175,.2385],[.5775,.2742],[.4275,.7231],[.2438,.7346],[.2525,.7087],[.2938,.5269]],...(window.PUERTA||{})};
const hueco=(sc,st)=>{const im=sc.querySelector('.foto'),n=im.getAttribute('src').replace(/.*\/|\..*/g,''),W=sc.offsetWidth,H=sc.offsetHeight,w=im.naturalWidth||1920,h=im.naturalHeight||1080,s=Math.max(W/w,H/h),lx=ladoP(im.getAttribute('src'));return (PUERTA[n]||PUERTA.puerta_h).map(([x,y])=>[((W-w*s)*lx+x*w*s)/W*100,((H-h*s)/2+y*h*s)/H*100])};
function puerta(c){SS().forEach(sc=>{const p=sc.querySelector('.fPan');p.style.minHeight=p.offsetHeight+'px';p.querySelector('.quien').style.display='none';p.querySelectorAll('.bots .b').forEach(b=>apaga(b,1));escribe(p.querySelector('.dice'),'La placa dice Dual&Co. Es aquí. Toca la puerta para llamar.',900);{const q=hueco(sc,c.st),x=q.map(a=>a[0]),y=q.map(a=>a[1]),mn=Math.min,mx=Math.max;sc.insertAdjacentHTML('beforeend',`<button class="fPta" style="left:${(mn(...x)+mx(...x))/2}%;top:${mn(...y)+(mn(90,mx(...y))-mn(...y))*.46}%;width:${mx(...x)-mn(...x)}%;height:${mx(...y)-mn(...y)}%" aria-label="Llamar a la puerta"><i></i><i></i><i></i></button>`)}});
 const llama=e=>{const b=e.target.closest('.fPta');if(!b||FL.c!==c)return;document.removeEventListener('click',llama);suena('toc');SS().forEach(sc=>{const q=sc.querySelector('.fPta');q.classList.add('toc');sc.querySelector('.foto').animate([0,1,0,0,1,0,0,1,0].map(x=>({translate:x?'0 .35%':'0 0',scale:x?1.006:1})),{duration:780});['Toc','toc','toc'].forEach((t,i)=>{q.insertAdjacentHTML('beforeend',`<b style="--i:${i}">${t}</b>`)});const p=sc.querySelector('.fPan');acaba(p.querySelector('.dice'));an(p.querySelector('.dice'),[{opacity:1},{opacity:0}],{duration:300,delay:700,fill:'forwards'})});
  setTimeout(()=>{if(FL.c!==c||S[FL.cur]!==c.st)return;SS().forEach(sc=>{const pt=sc.querySelector('.fPta');if(pt){const q=hueco(sc,FL.c.st).map(a=>a.map(z=>z.toFixed(2)+'%').join(' ')),cp=`polygon(${q})`;pt.outerHTML=`<div class="fLuz"><i style="clip-path:${cp}"></i></div>`;sc.querySelector('.fLuz i').animate([{clipPath:`polygon(${q[0]},${q[0]},${q[5]},${q[5]},${q[5]},${q[5]})`},{clipPath:cp}],{duration:460,easing:'cubic-bezier(.3,.7,.3,1)'})}const p=sc.querySelector('.fPan');p.style.minHeight='';p.querySelector('.quien').style.display='';p.querySelector('.dice').getAnimations().forEach(a=>a.cancel())});linea(c,0,3)},1350)};document.addEventListener('click',llama)}
/* un botón que ahora no toca se ve apagado, pero no se mueve de su sitio */
const apaga=(b,si)=>{if(!b)return;b.classList.toggle('dis',!!si);si?b.setAttribute('aria-disabled','true'):b.removeAttribute('aria-disabled')};
/* hasta dónde se puede volver: el tutorial del cuaderno no se repite hacia atrás */
/* cerrar el cuaderno a mitad del tutorial es terminarlo: la charla sigue por lo que viene después, una sola vez, sin contar lo que ya no se ve */
function finTut(c){const L=c.st.L,i=c.i,T=j=>/Cuaderno/.test((L[j]&&L[j][3]||{}).espera);if(c._ft||!L.some((_,j)=>T(j)))return;let a=-1,z=-1;L.forEach((_,j)=>{if(T(j)){if(a<0)a=j;z=j}});if(i<a||i>z)return;c._ft=1;clearInterval(c.t);clearTimeout(c.tt);SS().forEach(s=>{quitaAqui(s);senal(s,0);quitaVelo(s);mano(s)});c.tt=setTimeout(()=>{c._ft=0;if(FL.c===c&&S[FL.cur]===c.st)z+1<L.length?linea(c,z+1):pasa(siguiente(c.st.id))},260)}
window.FLUJO_CIERRA=()=>{const c=FL.c;if(c&&S[FL.cur]===c.st&&!SS().some(s=>s.querySelector('.cuB:not(.cierra)')))finTut(c)};
const tope=(L,i)=>{const A=L.findIndex(z=>(z[3]||{}).espera=='abrirCuaderno'),Z=L.findIndex(z=>(z[3]||{}).espera=='cerrarCuaderno');return A<0||i<A?0:i<=Z?i:Z+1};
function linea(c,i,modo){const L=c.st.L,l=L[i],{e,pose}=estado(L,i,c.b);const pri=c.i<0;c.i=i;if(c.st.peli){pagPeli(c,i);/* primero, el rótulo solo; cuando sube a la franja de arriba, empieza el texto */if(pri){c.lock=performance.now()+2500;const A=SS().map(sc=>sc.querySelector('.fAnt'));A.forEach(a=>a?.classList.add('pri'));setTimeout(()=>A.forEach(a=>a?.classList.remove('pri')),2300)}}const x={...(l[3]||{})};suena('linea',{quien:l[0],texto:l[2],voz:x.voz});if(x.espera=='puerta')delete x.espera;
 SS().forEach(sc=>{const cv=sc.querySelector('.fcv');if(!cv)return;cv.classList.toggle('uno',!(e.izq&&e.der));humanos(cv,e,pose,pri,modo);dualito(cv,sc.id,e,pose,pri,modo,l[0]=='dua',ATIENDE(L,i,e));
  cv.querySelectorAll('.cvf').forEach(f=>{const on=f.classList.contains('q-'+l[0]);f.classList.toggle('on',on);f.classList.toggle('off',!on)});clearTimeout(cv._calla);delete cv.dataset.hab;
  if(l[0]=='nar'){narra(sc,l);return}
  const p=sc.querySelector('.fPan:not(.fNarr)');sc.querySelector('.fNarr')?.remove();p.style.visibility='';/* la frase de antes podía ser del narrador */const q=p.querySelector('.quien'),d=p.querySelector('.dice');const cambia=q.textContent!=NOM[l[0]];q.textContent=NOM[l[0]];q.style.setProperty('--qc',D.C[l[0]]);if(cambia&&!pri)an(q,[{opacity:0},{opacity:1}],{duration:180});
  d._hab='q-'+l[0];d._pi=x.piensa;d.style.setProperty('--qc',D.C[l[0]]);/* piensa: lo que se calla, debajo de la frase, entre paréntesis, en cursiva y en su color (los paréntesis los pone el motor) */escribe(d,l[2],pri?(c.st.peli?2900:modo==2?1250:modo?760:200):60);
  const b=p.querySelector('.fSig'),at=p.querySelector('.fAt');b.firstChild.textContent=i<L.length-1?'Siguiente':x.boton||'Seguir';apaga(at,i<=tope(L,i));apaga(b,x.espera);tutorialC(sc,x,L.slice(0,i+1).some(z=>/Cuaderno/.test((z[3]||{}).espera))&&L.slice(i).some(z=>/Cuaderno/.test((z[3]||{}).espera)))});
 clearInterval(c.t);clearTimeout(c.tt);if(x.espera=='abrirCuaderno')c.t=setInterval(()=>{if(FL.c!==c||S[FL.cur]!==c.st){clearInterval(c.t);return}if(SS().some(s=>s.querySelector('.cuB:not(.cierra)'))){clearInterval(c.t);/* el velo de «Toca aquí» se cruza con el del cuaderno en ese mismo instante: ni dos oscuros a la vez ni un salto después */SS().forEach(s=>{quitaAqui(s);senal(s,0);quitaVelo(s)});c.tt=setTimeout(()=>{if(FL.c===c&&c.i==i&&!c._ft&&i<L.length-1)linea(c,i+1)},640)}},30)}
document.addEventListener('click',e=>{const s=e.target.closest('.s.fCierra');if(s&&e.target.closest('.fPan')&&!e.target.closest('.fSalta'))D.cuCierra(s)});/* tocar el cuadro también es «fuera» */
/* tutorial del cuaderno: mismo cuadro de siempre, y una señal en la barra */
/* dibujos propios de los avisos: la flecha es la misma de «Guardar en el cuaderno»; la mano toca y deja una onda */
const FLECHA='<svg class="fFle" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V5M5 11.500l7-7 7 7"/></svg>';
const SALTA=q=>`<button class="fSalta" data-s="${q}"><i></i><span>Saltar tutorial</span></button>`;
function tutorialC(sc,x,tut){const b=sc.querySelector('.barra'),ab=x.espera=='abrirCuaderno',ce=x.espera=='cerrarCuaderno';senal(sc,ab);sc.classList.toggle('fTutC',!!tut);sc.classList.toggle('fCierra',ce);sc.classList.toggle('fAbreP',x.espera=='abrirPista');mano(sc,ce?'.barra .chev':x.espera=='abrirPista'?'.cuB .pstSi,.cuB .pstC':'');
 let v=sc.querySelector('.fVT');if(ab&&!v){sc.insertAdjacentHTML('beforeend','<div class="fVT"></div>');v=sc.lastElementChild;an(v,[{opacity:0},{opacity:1}],{duration:420})}else if(!ab)quitaVelo(sc);
 resalta(sc,x);quitaAqui(sc);if(ab){sc.insertAdjacentHTML('beforeend',`<div class="fAqui sube">${FLECHA}<span>Toca aquí</span></div>`);an(sc.lastElementChild,[{opacity:0},{opacity:1}],{duration:320,delay:500})}
 const p=sc.querySelector('.fPan'),s=p.querySelector('.fSalta');if(tut&&!s){p.insertAdjacentHTML('beforeend',SALTA('cu'));an(p.lastElementChild,[{opacity:0},{opacity:1}],{duration:320})}else if(!tut&&s)s.remove()}
/* la mano de los tutoriales señala lo que hay que tocar y lo sigue si se mueve. Entra cuando lo señalado ya está quieto */
function mano(sc,q){let m=sc.querySelector(':scope>.fMano');if(!q){if(m){m._q='';const v=m;v.animate([{opacity:getComputedStyle(v).opacity},{opacity:0}],{duration:160,fill:'forwards'}).onfinish=()=>v.remove()}return}
 if(!m||!m._q){sc.insertAdjacentHTML('beforeend','<div class="fMano" aria-hidden="true"><img src="img/ic_mano.webp" alt=""></div>');m=sc.lastElementChild}m._q=q;let el=null,ant='',t0=0;
 (function sigue(t){if(!m.isConnected||m._q!=q)return;const e=sc.querySelector(q.split(',')[0])||sc.querySelector(q.split(',')[1]||q),r=e&&e.getBoundingClientRect(),R=sc.getBoundingClientRect(),k=sc.offsetWidth/(R.width||1),p=r&&r.width?[((r.left-R.left+r.width*(e.matches('.pstC')?.62:.5))*k).toFixed(1),((r.top-R.top+r.height*(e.matches('.chev')?.62:.66))*k).toFixed(1)].join():'';
  if(e!==el||p!=ant){if(e!==el||!p)m.classList.remove('on');el=e;ant=p;t0=t}else if(p&&t-t0>160){const [x,y]=p.split(',');m.style.left=x+'px';m.style.top=y+'px';m.classList.add('on')}requestAnimationFrame(sigue)})(performance.now())}
/* una parte del cuaderno encendida y el resto apagado. La pista de prueba se guarda al pasar de frase */
function resalta(sc,x){const B=sc.querySelector('.cuB');if(!B)return;if(x.mira)B.dataset.mira=x.mira;else delete B.dataset.mira;if(x.espera!='abrirPista')cierraP(B);if(B._sim&&!x.prueba){const {nv,pc}=B._sim;B._sim=null;const h=nv.offsetHeight,c=nv.cloneNode(true);nv.replaceWith(pc);ficha(pc,h,c)}}
/* mientras Dualito explica, el cuaderno no se cierra: solo en la última frase, o si se salta el tutorial */
window.FLUJO_SUJETA=sc=>{if(!sc.classList.contains('fTutC')||sc.classList.contains('fCierra')||sc._salta)return false;const b=sc.querySelector('.fPan .fSig:not(.dis)'),m=sc.querySelector('.fMano img');if(!b&&m)m.animate([{scale:1},{scale:1.25},{scale:1}],{duration:420});return true};
/* la señal de la barra: un brillo que sube y baja de intensidad, igual en ordenador y en móvil */
function senal(sc,si){const b=sc.querySelector('.barra');if(!b)return;let g=b.querySelector('.fBri');if(si&&!g){b.insertAdjacentHTML('beforeend','<i class="fBri"></i>');an(b.lastElementChild,[{opacity:0},{opacity:.45}],{duration:400})}else if(!si&&g)g.remove()}
const quitaVelo=sc=>{const v=sc.querySelector('.fVT:not(.va)');if(!v)return;v.classList.add('va');v.style.pointerEvents='none';v.animate([{opacity:getComputedStyle(v).opacity},{opacity:0}],{duration:REDUCE?1:380,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>v.remove()};
const quitaAqui=sc=>sc.querySelectorAll('.fAqui').forEach(e=>e.remove());
/* en cuanto se toca, la señal desaparece: nunca se queda encima de lo que se abre */
document.addEventListener('pointerdown',e=>{const sc=e.target.closest('.s');if(!sc||!sc.querySelector('.fAqui'))return;const sube=sc.querySelector('.fAqui.sube');if(sube?e.target.closest('.barra'):!e.target.closest('.cuB,.fSalta'))SS().forEach(s=>{quitaAqui(s);senal(s,0)})},true);
/* cada personaje va dentro de su propia capa (.fAc): la capa entra, sale, asiente y se balancea; dentro se funden las poses */
const capa=(cv,q,l)=>{cv.insertAdjacentHTML('beforeend',`<div class="fAc a-${q}" data-q="${q}" data-l="${l}"></div>`);return cv.lastElementChild};
const PASOS=(l,ida,giro)=>{const s=l=='izq'?-1:1,K=[];for(let i=0;i<=16;i++){const p=i/16,q=ida?Math.pow(1-p,2.6):p*p*(1.6*p-.6)/1,b=Math.abs(Math.sin(p*Math.PI*3))*(ida?1-p:p)*1.1;K.push({offset:p,transform:`translate(${(s*64*q).toFixed(2)}%,${(-b).toFixed(2)}%) rotate(${(giro*s*q).toFixed(2)}deg)`})}return K};
const llega=(w,l,d)=>(w._ve=performance.now()+(d||0)+620,w.animate(PASOS(l,1,w.dataset.q=='dua'?5:1.2),{duration:900,delay:d||0,fill:'backwards'}));
function marcha(w,l){w.classList.add('va');w.animate(PASOS(l,0,w.dataset.q=='dua'?5:1.2),{duration:460,fill:'forwards'}).onfinish=()=>w.remove()}
const asiente=w=>w.animate([{transform:'none'},{transform:'translateY(.7%) scaleY(.988)',offset:.32},{transform:'translateY(-.25%) scaleY(1.003)',offset:.72},{transform:'none'}],{duration:460,easing:'ease-in-out',composite:'add'});
const ENTRA0=modo=>modo==2?620:modo?260:0;
/* sale por la puerta: viene de dentro, de lejos a cerca */
const asoma=(w,vid)=>{const x=vid=='v1'?-10:34;w._ve=performance.now()+950;w.animate([{transform:`translate(${x}%,-6%) scale(.6)`,opacity:0},{opacity:0,offset:.12},{opacity:1,offset:.3},{transform:`translate(${x*.35}%,-1.6%) scale(.86)`,offset:.6},{transform:'none',opacity:1}],{duration:1050,delay:120,easing:'cubic-bezier(.3,.1,.3,1)',fill:'backwards'})};
/* De una postura a otra. La cara manda: durante el paso, la postura vieja se inclina hacia donde va a quedar la cara y la nueva
   llega inclinada desde donde estaba, así que las dos caras coinciden todo el rato y los pies no se mueven. Las opacidades suman
   siempre 1 (plus-lighter): ni se transparenta el fondo ni hay doble imagen. No empieza hasta que la imagen nueva está lista. */
const POSE_MS=460;
function funde(capaW,caja,pz,g){const viejas=[...caja.children].filter(z=>z.classList.contains('fPz')&&!z._espera),v=caja._v=(caja._v||0)+1;pz.style.opacity=0;pz._espera=1;caja.appendChild(pz);
 Promise.race([Promise.all([...pz.querySelectorAll('img')].map(i=>i.decode?i.decode().catch(()=>{}):0)),espera(700)]).then(()=>{
  if(caja._v!=v){pz.remove();return}pz._espera=0;const e='cubic-bezier(.45,0,.35,1)',O=`0 ${g.suelo}px`,h=g.alto||1,m=(k)=>`matrix(1,0,${(-g.dx*k/h).toFixed(4)},${(1-g.dy*k/h).toFixed(4)},0,0)`,o={duration:POSE_MS,easing:e,fill:'both'};
  asiente(capaW);capaW._ve=performance.now()+POSE_MS*.55;/* la nueva ya se ve más que la vieja */
  viejas.forEach(z=>{const a=getComputedStyle(z),op=+a.opacity,tr=a.transform=='none'?m(0):a.transform;z.getAnimations().forEach(x=>x.cancel());z.style.transformOrigin=O;z.style.opacity=op;if(g.q)z.querySelector('.cvf')?.classList.remove(g.q);
   z.animate([{transform:tr,opacity:op},{opacity:op,offset:.12},{opacity:0,offset:.88},{transform:m(1),opacity:0}],o).finished.then(()=>z.remove(),()=>{})});
  const s=viejas.reduce((x,z)=>x+(+z.style.opacity),0);pz.style.transformOrigin=O;pz.style.opacity=1;
  pz.animate([{transform:m(-1),opacity:Math.max(0,1-s)},{opacity:Math.max(0,1-s),offset:.12},{opacity:1,offset:.88},{transform:m(0),opacity:1}],{...o,fill:'backwards'})})}
/* dónde caen la cara y los pies de una figura ya puesta en la escena */
const donde=f=>{const [x,y]=f.style.translate.split(' ').map(z=>parseFloat(z)/100),c=D.CARA(f.dataset.p),W=f.offsetWidth,H=f.offsetHeight;return {x:f.offsetLeft+W*(x+c[0]/900),y:f.offsetTop+H*(y+c[1]/1600),suelo:f.offsetTop+H*(y+.975)}};
function humanos(cv,e,pose,pri,modo){let salen=0;cv.querySelectorAll('.fAc:not(.va):not(.a-dua)').forEach(w=>{const l=w.dataset.l;if(e[l]!=w.dataset.q){marcha(w,l);salen=1}});
 ['izq','der'].forEach(l=>{const q=e[l],k0=q&&pose[q],k=k0&&(D.PZ2[D.LADO(k0,l)]?k0:Object.keys(D.PZ2).find(z=>z.startsWith(k0.slice(0,4))));if(!k)return;let w=cv.querySelector(`.fAc.a-${q}:not(.va)`);const el=w&&[...w.querySelectorAll('.cvf')].pop();if(el&&el.dataset.k==k)return;
  const t=document.createElement('div');t.innerHTML=D.fig2(k,0,l);const nu=t.firstElementChild,pz=document.createElement('div');nu.classList.add('q-'+q);pz.className='fPz';pz.appendChild(nu);
  if(!w){w=capa(cv,q,l);w.appendChild(pz);tarda(w);if(modo==3)asoma(w,cv.closest('.s').id);else if(!pri||modo)llega(w,l,(pri?ENTRA0(modo):0)+(salen?260:0));return}
  /* misma persona: la pose nueva se funde encima mientras el cuerpo asiente */
  nu._a=el._a;nu._b=el._b;pz.style.opacity=0;pz._espera=1;w.appendChild(pz);/* puesta ya en su sitio, invisible, para poder medirla */const o=donde(el),n=donde(nu),T=el.offsetHeight*.018;/* tope: si solo gira la cabeza, el cuerpo no se arrastra con ella */funde(w,w,pz,{q:'q-'+q,dx:Math.max(-T,Math.min(T,n.x-o.x)),dy:n.y-o.y,alto:o.suelo-o.y,suelo:o.suelo})})}
const posDua=k=>{const d=document.createElement('div');d.className='fPz';d.dataset.d=k;d.innerHTML=`<img src="img/${k}.webp" alt="">${D.DUAO.includes(k)?`<img class="bo" style="opacity:0" src="img/${k}_o.webp" alt="">`:''}`;return d};
function dualito(cv,vid,e,pose,pri,modo,hab,mira){const l=e.dua;let w=cv.querySelector('.fAc.a-dua:not(.va)');if(!l){if(w)marcha(w,w.dataset.l);return}const x=POSD[l]?POSD[l][vid]:POSD.der[vid],lado=l=='conIzq'&&e.der?'izq':mira?(mira=='der'?'izq':'der'):l=='izq'||l=='conDer'||l=='junto'?'izq':l=='conIzq'&&e.der?'izq':'der',src=DUAPOSE(pose.dua,lado,hab);
 if(!w){w=capa(cv,'dua',lado);w.innerHTML=`<div class="cvf dua fdua q-dua" data-l="${l}" style="left:${x}%"></div>`;w.firstElementChild.appendChild(posDua(src));tarda(w);w.style.setProperty('--ox',x+'%');if(!pri||modo)llega(w,lado,(pri?ENTRA0(modo)+160:120));return}
 const el=w.firstElementChild;if(el.dataset.l!=l){const x0=parseFloat(el.style.left);el.dataset.l=l;el.style.left=x+'%';w.dataset.l=lado;w.style.setProperty('--ox',x+'%');el.animate([{left:x0+'%'},{left:x+'%'}],{duration:640,easing:SALE});w.animate([{transform:'none'},{transform:`rotate(${x>x0?3:-3}deg)`,offset:.35},{transform:'none'}],{duration:640,easing:'ease-in-out',composite:'add'})}
 const act=[...el.querySelectorAll('.fPz')].pop();if(act.dataset.d!=src){const o=D.VISOR[act.dataset.d],n=D.VISOR[src],H=el.offsetHeight;funde(w,el,posDua(src),{dx:(n[0]-o[0])*H,dy:(n[1]-o[1])*H,alto:(.965-o[1])*H,suelo:.965*H})}}
/* balanceo al hablar: suave en las personas, más vivo en Dualito, que además se inclina hacia quien tiene al lado */
let _mt=0;(function mece(t){const dt=Math.min(50,t-_mt||16);_mt=t;const k=1-Math.exp(-dt/230),kl=1-Math.exp(-dt/300);document.querySelectorAll('.fAc').forEach(w=>{const hab=w.parentElement.dataset.hab,h=hab=='q-'+w.dataset.q?1:!hab&&w.querySelector('.cvf.on')?.3:0;w._h=(w._h||0)+(h-(w._h||0))*k;const T=REDUCE?0:t/1000,d=w.dataset.q=='dua';let g;if(d){const s=/_der$/.test([...w.querySelectorAll('.fPz')].pop()?.dataset.d||'')?1:-1;w._l=(w._l||0)+(s*1.6*w._h-(w._l||0))*kl;g=Math.sin(T*2.6)*1.1*w._h+w._l+Math.sin(T*.9)*.4}else g=Math.sin(T*1.9)*.55*w._h;if(!d)w.style.translate='0 '+(REDUCE?0:-(.5-.5*Math.cos(T*6.2))*.45*w._h).toFixed(3)+'%';w.style.rotate=(REDUCE?0:g).toFixed(3)+'deg'});requestAnimationFrame(mece)})(0);
/* narración: un cuadro naranja sube por encima del blanco; los personajes se quedan */
function narra(sc,l){if(sc.querySelector('.fNarr'))return;const p=sc.querySelector('.fPan'),n=p.cloneNode(true);n.classList.add('fNarr');n.querySelector('.quien')?.remove();const bt=n.querySelector('.bots');bt.innerHTML=D.SIG((l[3]&&l[3].boton)||'Seguir','fSig');p.after(n);n.style.height=p.offsetHeight+'px';
 n.animate([{translate:'0 102%'},{translate:'0 0'}],{duration:520,easing:SALE});setTimeout(()=>n.isConnected&&p.querySelector('.dice')&&(p.style.visibility='hidden'),520);escribe(n.querySelector('.dice'),l[2],420)}
/* toda la pantalla avanza, menos lo que tiene su propio toque */
/* con el cuaderno abierto no se avanza, salvo en su tutorial: ahí también vale tocar el cuaderno, su barra o el velo, porque hasta la última frase no hacen otra cosa */
const enTut=s=>s&&s.matches('.fTutC:not(.fCierra)'),avanza=s=>s&&(enTut(s)||!s.matches('.fCierra,.cuOn,.cuVu,.cuMorf'))&&s.querySelector('.fPan .fSig:not(.dis)'),toque=e=>{const t=e.target;if(!t.closest)return;const s=t.closest('.s');return !t.closest(enTut(s)?'button:not(.barra),a,input,.ico2,.fCre':'button,a,input,.barra,.cuB,.cuVelo,.ico2,.fCre')&&avanza(s)};
document.addEventListener('keydown',e=>{const a=document.activeElement;if(!FL.c||S[FL.cur]!==FL.c.st||e.target.closest?.('input')||document.querySelector('.fCre')||document.documentElement.classList.contains('tec')&&a&&a.matches('button,a,[tabindex]'))return;const s=SS().find(s=>s.offsetWidth);if(['Enter',' ','ArrowRight','ArrowDown'].includes(e.key)){const b=avanza(s);if(!b)return;e.preventDefault();e.stopPropagation();if(!e.repeat)b.click()}else if(['ArrowLeft','ArrowUp'].includes(e.key)&&avanza(s)){e.preventDefault();if(!e.repeat)s.querySelector('.fAt:not(.dis)')?.click()}},true);
document.addEventListener('click',e=>{const n=e.target.closest('.fSig')||toque(e),p=e.target.closest('.fAt'),c=FL.c;if(!n&&!p||!c||S[FL.cur]!==c.st||ocupado)return;const now=performance.now();if(now<(c.lock||0))return;
 if(n){let q=false;SS().forEach(sc=>{const ds=sc.querySelectorAll('.fPan .dice'),d=ds[ds.length-1];if(d&&d._t){acaba(d);q=true}});if(q){c.lock=now+180;return}
  if(c.i<c.st.L.length-1)linea(c,c.i+1);else if(c.st.peli&&!c.fin){c.fin=1;c.lock=now+900;SS().forEach(s=>s.classList.add('fAnFin'))}else pasa(siguiente(c.st.id))}
 else if(c.fin){c.fin=0;SS().forEach(s=>s.classList.remove('fAnFin'))}
 else if(c.i>tope(c.st.L,c.i)){const j=c.i-1;SS().forEach(sc=>{const w=sc.querySelector('.fPan:not(.fNarr)');if(w)w.style.visibility=''});linea(c,j)}});

/* ---------- investigar ---------- */
function invPrep(st){const c=COORD[st.id];const orden=st.pistas.map((p,i)=>({...p,x:c.pistas[i][0],y:c.pistas[i][1],i}));if(c.tutPista!=null)orden.unshift(orden.splice(c.tutPista,1)[0]);
 st.P=orden;D.INV.length=0;orden.forEach(p=>D.INV.push(p));window.INVIMG=fotoInv(st);window.INVX=c.ini||.5;const t=c.tut||[.4,.4,.2,.2];Object.assign(D.TUTG,{x:t[0],y:t[1],w:t[2],h:t[3]});G.found[st.id]=G.found[st.id]||new Set();G.chOk[st.id]=G.chOk[st.id]||new Set()}
/* ESCENARIOS CON VIDA (Alberto, 2-1). gente:[{t,pose,antes,luego,tras,reto,d}]: personas del escenario. Con «pose», se coloca encima de la foto vacía su figura de las conversaciones, entera y de pie (solo se escala); sin ella, es que ya sale en la foto. «antes»: lo suyo, si se las toca antes de tiempo (líneas de charla, o una frase). «luego»: la conversación buena, cuando se ha cumplido «tras» (nombres de personas, de pistas o de cosas; 'pistas', todas). Una cosa con «reto» esconde un reto. No se sale del escenario hasta que no queda nada, y Dualito va llevando */
const fotoInv=st=>st.foto||FONDO[st.fondo].i,porHacer=p=>p.reto&&!G.R[p.reto].ok&&!G.R[p.reto].toalla,
 halladas=st=>G.found[st.id]?.size||0,dicho=(st,i)=>!!G.gente?.[st.id]?.has(i),
 cumple=(st,g)=>[].concat(g.tras||[]).every(n=>{if(n=='pistas')return halladas(st)>=st.pistas.length;let i=st.pistas.findIndex(x=>x.t==n);if(i>=0)return !!G.found[st.id]?.has(i);i=(st.gente||[]).findIndex(x=>x.t==n);if(i>=0)return dicho(st,i)&&!porHacer(st.gente[i]);i=(st.cosas||[]).findIndex(x=>x.t==n);return i<0||!!G.cosas[st.id]?.has(i)&&!porHacer(st.cosas[i])}),
 /* lo que queda por hacer con alguien o con un objeto que esconde un reto */
 faltaG=(st,i)=>{const g=st.gente[i];return !!(g.luego&&!dicho(st,i))||!!porHacer(g)},
 hecho=st=>halladas(st)>=st.pistas.length&&![...st.pistas,...(st.cosas||[])].some(porHacer)&&!(st.gente||[]).some((_,i)=>faltaG(st,i)),
 /* a quién o a qué toca ir ahora: primero, quien ya quiere hablar; con las pistas hechas, el objeto que esconde un reto */
 toca=st=>{const C=COORD[st.id],g=(st.gente||[]).findIndex((x,i)=>faltaG(st,i)&&cumple(st,x));if(g>=0)return {q:'.ge',i:g,p:C.gente[g],t:st.gente[g].avisa||`¡Habla con ${st.gente[g].t}!`,o:`Habla con ${st.gente[g].t}`};if(halladas(st)<st.pistas.length)return null;const k=(st.cosas||[]).findIndex(porHacer);return k<0?null:{q:st.cosas[k].chispa?'.chp':'.cur',i:k,p:C.cosas[k],t:st.cosas[k].avisa||'Espera. ¿Has mirado esto de aquí?'}},
 objAhora=st=>{const t=st.gente&&toca(st);return t&&t.o||st.objetivo};
/* la vista va hacia allí, la luz lo destaca y Dualito lo dice. Se cumple también al tocar el visor */
function llama(st,ms){const t0=toca(st);if(!t0)return false;setTimeout(activo(st,()=>SS().forEach(sc=>{const inv=sc.querySelector('.inv'),T=toca(st),p=T&&inv?.querySelector(`${T.q}[data-k="${T.i}"]`);if(!p||inv._down||inv.querySelector('.foco,.pg,.vsD'))return;const ob=sc.querySelector('.barra .obj b');if(ob&&T.o&&ob.textContent==st.objetivo)ob.textContent=T.o;D.lugarVuela(inv,T.p[0],T.p[1],1.15);setTimeout(activo(st,()=>{if(!p.isConnected||ocupado||inv.querySelector('.pg,.vsD'))return;D.ilumina(inv,p);habla1(inv,T.t)}),900)})),ms);return true}
window.INVSIG=()=>{const st=S[FL.cur];return !!st&&st.k=='investigar'&&llama(st,0)};
const cosasDe=st=>(st.cosas||(st.senuelos||[]).map(d=>({t:'',d}))).map((q,i)=>({...q,i,p:COORD[st.id].cosas[i]})).filter(q=>q.p);
function invHtml(st,m){window.INVOBJ=esc(objAhora(st));const c=COORD[st.id],Q=cosasDe(st),q=(o,cl)=>`<span class="${cl}" data-k="${o.i}" style="left:${o.p[0]*100}%;top:${o.p[1]*100}%${o.p[2]&&cl=='cur'?`;width:${o.p[2]*100}%;height:${o.p[3]*100}%;aspect-ratio:auto`:''}"></span>`;
 return D.investiga2(m).replace(/<span class="ayu".*?<\/span>/,'').replace(/<span class="chp".*?<\/span>/,Q.filter(o=>o.chispa).map(o=>q(o,'chp')).join('')).replace(/<span class="cur".*?<\/span>/g,'').replace('<span class="tutG"',Q.filter(o=>!o.chispa).map(o=>q(o,'cur')).join('')+(st.gente||[]).map((x,i)=>{const p=c.gente?.[i];return p?`<span class="ge" data-k="${i}" role="button" aria-label="Hablar con ${esc(x.t)}" style="left:${p[0]*100}%;top:${p[1]*100}%;width:${p[2]*100}%;height:${p[3]*100}%">${x.pose?`<i></i><img src="img/pz2/${x.pose}_base.webp" alt="" draggable="false">`:''}</span>`:''}).join('')+'<span class="tutG"').replace('<div class="inv">','<div class="inv f169">').replace('<div class="fb">',`<div class="fb"><small class="fbN">Dualito</small>${SALTA('inv')}`).replace(/$^/,'')+`<i class="fPre" style="background-image:url(img/${fotoInv(st)});background-position:${Math.min(100,((c.ini||.5)-.13)/.74*100).toFixed(1)}% 50%"></i>`}
function invPon(sc,st){const inv=sc.querySelector('.inv'),lz=inv.querySelector('.lz');sc.querySelector('.fPre')?.remove();lz.style.backgroundImage=`url(img/${fotoInv(st)})`;const F=G.found[st.id];
 st.P.forEach((p,i)=>{if(F.has(p.i))lz.querySelector(`.hs[data-i="${i}"]`).classList.add('ya')});sc.querySelector('.np').textContent=F.size;if(!st.pistas.length)inv.closest('.s').classList.add('sinP');G.chOk[st.id].forEach(i=>lz.querySelector(`.chp[data-k="${i}"]`)?.classList.add('ya'));
 /* cada escenario con tutorial lo enseña una sola vez */
 if(F.size)hechoTut(st);/* quien vuelve con una pista ya sabe buscar: no se empieza otra vez */const fo=inv.querySelector('.foco');if(!st.tutorial||yaTut(st))fo.remove();
 /* una pista guardada cuyo reto sigue sin hacer late: al tocarla se vuelve al reto */
 st.P.forEach((p,i)=>{if(F.has(p.i)&&porHacer(p))lz.querySelector(`.hs[data-i="${i}"]`).classList.add('pend')})}
const yaTut=st=>!!G.tutI?.[st.id],hechoTut=st=>{G.tutI={...G.tutI,[st.id]:1}};
new MutationObserver(()=>{const st=S[FL.cur];if(!st?.tutorial||yaTut(st))return;const n=document.querySelectorAll('.s:not(.fSom) .foco').length;if(n==SS().length)FL.vistoFoco=1;else if(FL.vistoFoco){FL.vistoFoco=0;hechoTut(st);document.querySelectorAll('.s:not(.fSom) .foco').forEach(f=>f.remove());llama(st,900)}}).observe(document.querySelector('.duo'),{childList:true,subtree:true});
/* lo que se toca contesta: nombre de la cosa y comentario */
/* el comentario sale junto al dedo (encima; debajo si no cabe) y dura según lo largo que es: 0,9 s + 60 ms por letra, entre 1,8 y 6 s. Se va antes si se toca otra cosa o se mueve la foto */
const calla=inv=>inv&&inv.querySelector('.toast.on')?.classList.remove('on');
const toast=(inv,t,n,e)=>{const o=inv.querySelector('.toast');if(!o)return;clearTimeout(o._t);/* el comentario anterior no desaparece de golpe: se funde en su sitio mientras sale el nuevo */if(+getComputedStyle(o).opacity>.05){const g=o.cloneNode(true);g.classList.add('on','seva');g.setAttribute('aria-hidden','true');o.after(g);g.animate([{opacity:getComputedStyle(o).opacity},{opacity:0}],{duration:REDUCE?1:320,easing:'ease-out',fill:'forwards'}).onfinish=()=>g.remove()}o.classList.remove('on');o.style.transition='none';o.innerHTML=(n?`<b>${esc(n)}</b>`:'')+`<span>${esc(t)}</span>`;
 const R=inv.getBoundingClientRect(),k=inv.offsetWidth/R.width,x=(e.clientX-R.left)*k,y=(e.clientY-R.top)*k,w=o.offsetWidth,h=o.offsetHeight,b=inv.closest('.s').querySelector('.barra')?.getBoundingClientRect(),tope=(b?(b.bottom-R.top)*k:0)+12,/* la chispa sale de ahí: el comentario le deja sitio */az=e.target.closest&&e.target.closest('.chp')?78:30,sube=y-h-az>tope;
 o.style.setProperty('--tl',Math.max(14,Math.min(inv.offsetWidth-w-14,x-w/2))+'px');o.style.setProperty('--tt',(sube?y-h-az:y+az)+'px');o.style.setProperty('--td',(sube?8:-8)+'px');void o.offsetWidth;o.style.transition='';o.style.transformOrigin=`${Math.max(0,Math.min(w,x-parseFloat(o.style.getPropertyValue('--tl'))))}px ${sube?'100%':'0'}`;o.classList.add('on');
 /* nace del dedo: crece un poco y se asienta; el texto entra detrás. Nunca aparece de golpe */if(!REDUCE){o.animate([{opacity:0,scale:.86,transform:`translateY(${sube?16:-16}px)`},{opacity:1,offset:.55},{opacity:1,scale:1,transform:'none'}],{duration:460,easing:'cubic-bezier(.2,.9,.25,1.06)'});[...o.children].forEach((c,i)=>c.animate([{opacity:0},{opacity:1}],{duration:260,delay:40+i*40,easing:'ease-out',fill:'backwards'}))}
 o._t=setTimeout(()=>o.classList.remove('on'),Math.max(1800,Math.min(6000,900+(t.length+(n||'').length)*60)))};
/* un rato sin tocar nada: la escena vuelve a verse entera y centrada. Si sigue el silencio, o lleva un rato buscando sin dar con nada, Dualito propone una zona: la cámara va hacia ella y la luz la abre, sin señalar el objeto */
const QUIETO_S={vuelve:14,busca:24,atasco:60,otra:50},POR=['¿Has probado a mirar por aquí?','Yo me acercaría a esta parte.','¿Seguimos sin verlo? Toca mi visor y te ayudo.'];
setInterval(()=>{const st=S[FL.cur];if(!st||st.k!='investigar'||ocupado||document.hidden)return;SS().forEach(sc=>{const inv=sc.querySelector('.inv');if(!inv)return;const ah=Date.now(),n=inv.querySelectorAll('.hs.ya,.chp.ya').length,libre=!inv.querySelector('.foco,.pg,.vsD')&&!sc.querySelector('.cuB')&&!inv._down;
 if(inv._n!==n||!inv._ini){inv._n=n;inv._ini=inv._ini||ah;inv._av=ah}if(!libre){inv._act=ah;return}const q=(ah-Math.max(inv._act||0,inv._ini,inv._lib||0))/1000;
 if(q>QUIETO_S.vuelve&&!inv._cen&&!D.entera(inv)){inv._cen=1;D.encuadra(inv)}if(q<2)inv._cen=0;
 if((q>QUIETO_S.busca||q>8&&(ah-inv._av)/1000>QUIETO_S.atasco)&&ah-(inv._pro||0)>QUIETO_S.otra*1000){const i=st.P.findIndex((p,i)=>!inv.querySelector(`.hs[data-i="${i}"]`).classList.contains('ya'));if(i<0)return;const p=st.P[i];inv._pro=inv._av=inv._lib=ah;inv._cen=0;
  /* un poco al lado, para que lo encuentre quien juega */const x=Math.max(.1,Math.min(.9,p.x+(p.x>.5?-.045:.045))),y=Math.max(.12,Math.min(.88,p.y-.03));D.lugarVuela(inv,x,y,1.45);
  const z=document.createElement('span');z.className='zona';z.style.cssText=`left:${x*100}%;top:${y*100}%`;inv.querySelector('.lz').append(z);setTimeout(()=>{if(!z.isConnected||inv.querySelector('.pg,.vsD,.foco'))return;D.ilumina(inv,z,2.9);habla1(inv,POR[inv._ip=((inv._ip??-1)+1)%POR.length])},900);setTimeout(()=>{const l=inv.querySelector('.luz');if(l&&l._el===z)D.ilumina(inv);setTimeout(()=>z.remove(),700)},6200)}})},1000);
/* Dualito habla desde su visor, sin que nadie lo toque */
const habla1=(inv,t)=>{const b=inv.querySelector('.rad2').getBoundingClientRect();toast(inv,t,'Dualito',{clientX:b.left,clientY:b.top+8,target:inv})};
/* lo que se dice al volver a tocar algo que ya dio su chispa */
const VACIO=['Aquí ya no queda nada.','Ya tienes la chispa que había aquí.','Nada más por este lado.','Esto ya lo has mirado bien.'];
document.addEventListener('pointermove',e=>{if(dn&&e.buttons&&Math.hypot(e.clientX-dn.x,e.clientY-dn.y)>18)calla(e.target.closest&&e.target.closest('.inv'))},true);
function onda(inv,e){const r=inv.getBoundingClientRect(),k=inv.offsetWidth/r.width,s=document.createElement('i');s.className='fOnda';s.style.cssText=`left:${(e.clientX-r.left)*k}px;top:${(e.clientY-r.top)*k}px`;inv.appendChild(s);setTimeout(()=>s.remove(),650)}
let dn=null;document.addEventListener('pointerdown',e=>{dn={x:e.clientX,y:e.clientY,gu:!!e.target.closest('.pg')}},true);
document.addEventListener('pointerup',e=>{const st=S[FL.cur];if(!st||st.k!='investigar')return;const inv=e.target.closest('.inv');if(!inv||dn&&dn.gu/* el dedo que ha guardado la pista no toca además lo que había debajo */||dn&&Math.hypot(e.clientX-dn.x,e.clientY-dn.y)>6)return;
 const hy=e.target.closest('.hs.ya');if(hy){const p=st.P[hy.dataset.i];if(porHacer(p)&&!ocupado){pasa(p.va);return}toast(inv,p.mem,'',e);return}
 if(!e.target.closest('.rad2,.pg,.fb'))onda(inv,e);if(!e.target.closest('.chp,.cur'))calla(inv);
 const ge=e.target.closest('.ge');if(ge&&!inv.querySelector('.pg,.vsD,.foco')){const i=+ge.dataset.k,x=st.gente[i],ir=id=>{if(!ocupado){suena('persona');pasa(id)}};calla(inv);
  if(faltaG(st,i)&&cumple(st,x))ir(x.luego&&!dicho(st,i)?x.vaL:x.va);else if(x.vaA&&!dicho(st,i))ir(x.vaA);else toast(inv,x.d||(typeof x.antes=='string'?x.antes:'Ya hemos hablado.'),x.t,e);return}
 const co=e.target.closest('.chp,.cur');if(co&&!inv.querySelector('.pg')){const q=st.cosas?st.cosas[co.dataset.k]:{d:(st.senuelos||[])[co.dataset.k]||'Nada raro por aquí.'},V=G.cosas[st.id]=G.cosas[st.id]||new Set(),i=+co.dataset.k;/* un solo mensaje por objeto; tocar dos veces seguidas no lo reinicia */const vacia=co.matches('.chp')&&G.chOk[st.id].has(i);/* ya vacía: contesta siempre, también si sigue a la vista el comentario anterior; solo ignora el doble toque */if(vacia&&!(inv._u==i&&Date.now()-(inv._ut||0)<700)){inv._u=i;toast(inv,VACIO[inv._vc=((inv._vc??-1)+1)%VACIO.length],'',e)}if(!vacia&&!(inv._u==i&&inv.querySelector('.toast.on'))){inv._u=i;toast(inv,q.d,q.t,e)}V.add(i);inv._ut=Date.now();if(porHacer(q)){const t=900+q.d.length*45;if(!inv._pr){inv._pr=1;setTimeout(activo(st,()=>{inv._pr=0;cuando(()=>pasa(q.va))}),Math.min(3600,t))}}
  if(co.matches('.chp')&&!G.chOk[st.id].has(i)){G.chOk[st.id].add(i);G.chispas++;suena('chispa');SS().forEach(sc=>{const o=sc.querySelector(`.chp[data-k="${i}"]`);if(o&&o!==co)o.classList.add('ya')})}}
},true);
/* guardar: la tarjeta vuelve al objeto del que salió. Al cuaderno solo vuelan los apuntes (Alberto, 2-1) */
document.addEventListener('pointerdown',e=>{const g=e.target.closest('.pg .gu');if(!g)return;const st=S[FL.cur];if(!st||st.k!='investigar')return;const pg=g.closest('.pg'),i=+pg.dataset.i,p=st.P[i],sc=pg.closest('.s'),inv=pg.closest('.inv');
 const cl=pg.cloneNode(true);cl.classList.add('fVuela');inv.appendChild(cl);const sa=D.dePista(inv,cl,i,1);if(sa)sa.onfinish=()=>cl.remove();else cl.remove();
 suena('guarda');const F=G.found[st.id];F.add(p.i);SS().forEach(s=>{if(s===sc)return;s.querySelector(`.hs[data-i="${i}"]`)?.classList.add('ya');s.querySelector('.pg')?.remove();const n=s.querySelector('.np');if(n)n.textContent=F.size});
 const va=p.reto&&!G.R[p.reto].ok&&!G.R[p.reto].toalla?p.va:hecho(st)?st.next:null;guarda();if(!va)llama(st,1200);if(va)setTimeout(activo(st,()=>cuando(()=>pasa(va))),1000)},true);
/* saltar tutorial: se mantiene pulsado el botón 0,8 s, para que nadie lo salte sin querer. Un toque corto lo explica en el propio botón */
let hold=null;document.addEventListener('pointerdown',e=>{const b=e.target.closest('.fSalta');if(!b)return;e.stopImmediatePropagation();e.preventDefault();b.classList.add('carga');hold=setTimeout(()=>{hold=null;b.classList.remove('carga');
 if(b.dataset.s=='inv'){hechoTut(S[FL.cur]);document.querySelectorAll('.s .foco').forEach(f=>{f.classList.add('fuera');setTimeout(()=>f.remove(),350);const v=f.closest('.inv');D.ilumina(v);/* al saltarlo, la escena entera y centrada */D.encuadra(v)})}else{SS().forEach(s=>{s._salta=1;mano(s);D.cuCierra(s);s._salta=0});finTut(FL.c)}},800)},true);
['pointerup','pointercancel'].forEach(v=>document.addEventListener(v,()=>{if(hold)clearTimeout(hold);hold=null;document.querySelectorAll('.fSalta.carga').forEach(b=>{b.classList.remove('carga');const s=b.lastElementChild,pon=t=>{s.textContent=t;an(s,[{opacity:0},{opacity:1}],{duration:200})};if(v=='pointerup'&&!b._t){pon('Mantén pulsado');b._t=setTimeout(()=>{b._t=0;pon('Saltar tutorial')},2200)}})},true));

/* ---------- retos: se resuelven de verdad ---------- */
const retoAct=()=>{const st=S[FL.cur];return st&&st.k=='reto'?st.reto:null};
/* CABE: el reto entero se ve sin deslizar. Si no entra, se encoge solo su contenido (--fu), igual en las dos partes; las pestañas y el botón no cambian */
function fija(h,k){if(CASO.retos[k].partes.some(p=>RZ.de(p))){fijaPz(h,k);return}if(h._f&&h._k==innerWidth+'x'+innerHeight+document.body.className)h.style.setProperty('--fu',h._f);else{h.style.removeProperty('--fu');h._m=null;h._k=innerWidth+'x'+innerHeight+document.body.className;iguala(h,k);let f=1;while(h.scrollHeight>h.clientHeight+1&&f>.7){f=+(f-.02).toFixed(2);h.style.setProperty('--fu',f);h._m=null;iguala(h,k)}h._f=f;return}iguala(h,k)}
/* las dos partes miden lo mismo: al pasar de paso solo cambian la pregunta y la respuesta */
/* retos con piezas: todas las partes miden lo mismo y, si no caben, las piezas encogen (--e) hasta que caben. Nada se pisa en ningún aparato */
function fijaPz(h,k){const u=h.querySelector('.fCu'),P=CASO.retos[k].partes,sc=h.closest('.s'),mv=!!h.closest('.mv');h.classList.add('conPz');h.style.removeProperty('--fu');const cl=h.offsetWidth+'x'+sc.offsetHeight+'·'+G.R[k].parte;if(h._c!=cl){h._c=cl;u.style.minHeight='';h._a=0;
  const c=getComputedStyle(h),tb=h.querySelector('.fTabs'),pi=h.querySelector('.pieh'),fijo=parseFloat(c.paddingTop)+parseFloat(c.paddingBottom)+(tb?tb.offsetHeight+parseFloat(getComputedStyle(tb).marginTop)+parseFloat(getComputedStyle(tb).marginBottom):0)+pi.offsetHeight+parseFloat(c.rowGap||0)*2+8,hay=(mv?h.clientHeight:sc.offsetHeight*.79)-fijo;
  const t=document.createElement('div');h.appendChild(t);h._e=P.map((p,n)=>{t.className='fCu'+(p.tipo=='encargo'?' pzEnc':'');t.style.cssText=`position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;width:${u.offsetWidth}px;flex:none;height:auto`;t.innerHTML=`<h4>${esc(p.q)}</h4>${cuerpo(k,n)}`;let e=1,a;
   for(let i=0;i<8;i++){t.style.setProperty('--e',e);a=t.offsetHeight;if(a<=hay||e<=.6)break;e=Math.max(.6,e*Math.max(.8,Math.min(.97,hay/a)))}h._a=Math.max(h._a,a);return e});t.remove()}
 u.style.setProperty('--e',h._e[G.R[k].parte]);if(!mv)u.style.minHeight=h._a+'px'}
function iguala(h,k){const u=h.querySelector('.fCu'),P=CASO.retos[k].partes;if(P.length<2||!u)return;if(!h._m||h._w!=u.offsetWidth){const t=u.cloneNode(false);t.removeAttribute('style');t.style.cssText=`position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;width:${u.offsetWidth}px;flex:none;height:auto`;h.appendChild(t);let a=0,q=0;P.forEach((p,n)=>{t.innerHTML=`<h4>${esc(p.q)}</h4>${cuerpo(k,n)}`;a=Math.max(a,t.offsetHeight-t.firstChild.offsetHeight);q=Math.max(q,t.firstChild.offsetHeight)});t.remove();h._m=[q,a+q];h._w=u.offsetWidth}
 u.style.minHeight=h._m[1]+'px';u.querySelector('h4').style.minHeight=h._m[0]+'px'}
function repinta(k,dir){SS().forEach(sc=>{const h=sc.querySelector('.fHoja');if(!h)return;const l0=h.querySelector('.dos>.lab'),c0=dir&&h.querySelector('.fCu'),i0=h.querySelector('.fTabs')?.style.getPropertyValue('--ip'),r0=c0&&{l:c0.offsetLeft,t:c0.offsetTop,w:c0.offsetWidth,h:c0.offsetHeight};h.innerHTML=hoja(k);const l1=h.querySelector('.dos>.lab'),misma=l0&&l1&&l0.innerHTML==l1.innerHTML;if(misma)l1.replaceWith(l0);fija(h,k);
 if(dir){const T=h.querySelector('.fTabs'),E='cubic-bezier(.3,1.15,.4,1)',i1=T.style.getPropertyValue('--ip');/* la pastilla se desliza de una parte a la otra, como un interruptor */an(T.querySelector('.fPul'),[{translate:i0*100+'% 0'},{translate:i1*100+'% 0'}],{duration:420,easing:E});
  /* lo que se va sale por un lado mientras lo nuevo entra por el otro; la etiqueta que comparten las dos partes no se mueve */const e=misma?[h.querySelector('.fCu>h4'),...h.querySelectorAll('.dos>:not(.lab)')]:[h.querySelector('.fCu')];
  if(!REDUCE){const v=document.createElement('div');v.className=c0.className+' fVa';v.style.setProperty('--e',c0.style.getPropertyValue('--e'));const ve=v.style.getPropertyValue('--e');v.inert=true;v.append(...c0.childNodes);if(misma)v.querySelectorAll('.dos').forEach(d=>{const hu=document.createElement('div');hu.className='lab';hu.style.cssText=`visibility:hidden;height:${l0.offsetHeight}px;width:${l0.offsetWidth}px`;if(!d.querySelector('.lab'))d.prepend(hu)});v.style.cssText=`position:absolute;margin:0;left:${r0.l}px;top:${r0.t}px;width:${r0.w}px;height:${r0.h}px;min-height:0;pointer-events:none;--e:${ve||1}`;h.append(v);v.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:-dir*3+'% 0'}],{duration:150,easing:'cubic-bezier(.4,0,.8,.5)',fill:'forwards'}).onfinish=()=>v.remove()}
  e.forEach(x=>an(x,[{opacity:0,translate:dir*3+'% 0'},{opacity:1,translate:'0 0'}],{duration:360,delay:80}))}})}
function pie(k){const t=document.createElement('div');t.innerHTML=hoja(k);SS().forEach(sc=>{const h=sc.querySelector('.fHoja');if(!h)return;h.querySelector('.pieh').innerHTML=t.querySelector('.pieh').innerHTML;if(CASO.retos[k].pizarra)h.querySelector('.fTabs').outerHTML=t.querySelector('.fTabs').outerHTML})}
document.addEventListener('click',e=>{const k=retoAct();if(!k||ocupado)return;const s=G.R[k],n=s.parte,p=CASO.retos[k].partes[n];
 if(e.target.closest('.fTabs button,.fComp'))RZ.limpia();
 const o=e.target.closest('.fHoja .fOp');if(o){s.sel[n]=+o.dataset.i;SS().forEach(sc=>sc.querySelectorAll('.fHoja .fOp').forEach(x=>{const y=+x.dataset.i==s.sel[n];x.classList.toggle('elg',y);x.classList.toggle('noelg',!y)}));pie(k);return}
 const t=e.target.closest('.fTabs button');if(t){const q=+t.dataset.p,P=CASO.retos[k].partes,z=P.findIndex((x,i)=>x.tipo=='equipo'&&!hecha(k,i));if(z>=0&&q>z){RZ.dice('Primero, elegid cómo jugáis');return}if(q!=n){s.parte=q;repinta(k,q>n?1:-1)}return}
 const b=e.target.closest('.fComp');if(b){if(b.classList.contains('dis'))return;const a=b.dataset.a;if(a=='sig'){s.parte++;repinta(k,1)}else if(a=='falta'){const q=CASO.retos[k].partes.findIndex((_,i)=>!hecha(k,i));s.parte=q;repinta(k,-1)}else comprueba(k)}});
/* escribir un número: lo que se escribe en una pantalla aparece en las tres; al llenar un campo se pasa al siguiente */
document.addEventListener('input',e=>{const f=e.target.closest&&e.target.closest('.fIn');if(!f)return;const k=retoAct();if(!k)return;const s=G.R[k],n=s.parte,w=+f.dataset.w,v=f.value.replace(/\D/g,'').slice(0,f.maxLength),antes=hecha(k,n);f.value=v;s.sel[n][w]=v;SS().forEach(sc=>{const o=sc.querySelector(`.fIn[data-w="${w}"]`);if(o&&o!==f)o.value=v});if(antes!=hecha(k,n))pie(k);
 if(v.length==f.maxLength){const q=f.closest('.fEsc').querySelector(`.fIn[data-w="${w+1}"]`);if(q)q.focus();else{const sc=f.closest('.s'),v=[...f.closest('.fEsc').querySelectorAll('.fIn')].find(x=>x.value.length<x.maxLength);setTimeout(()=>{if(v)v.focus();else{f.blur();sc.querySelector('.fComp')?.focus({preventScroll:true})}},0)}}});
document.addEventListener('focusin',e=>{const f=e.target.closest&&e.target.closest('.fIn');if(f)f.select()});
document.addEventListener('keydown',e=>{const f=e.target.closest&&e.target.closest('.fIn');if(f&&e.key=='Enter'){e.preventDefault();f.closest('.s').querySelector('.fComp').click();return}if(f&&e.key=='Backspace'&&!f.value&&+f.dataset.w){f.closest('.fEsc').querySelector(`.fIn[data-w="${f.dataset.w-1}"]`).focus();return}
 const o=e.target.closest&&e.target.closest('div.fOp');if(o&&(e.key=='Enter'||e.key==' ')){e.preventDefault();o.click()}});
RZ.monta({SS,pie:()=>pie(retoAct()),guarda,REDUCE,suena:(q,o)=>suena(q,o),act:()=>{const k=retoAct();if(!k||ocupado)return null;const s=G.R[k],n=s.parte,p=CASO.retos[k].partes[n],T=RZ.de(p);return T?{k,p,T,s:s.sel[n],v:vecino(k,n)}:null}});
const azar=a=>a[Math.random()*a.length|0];
/* coletillas de la comprobación: genéricas, nunca nombran el caso. Sin repetir la última */
const COLA={si:['Sabía que lo verías','Todo encaja, como debe ser','Un ojo digno de detective','Elemental… para ti','El misterio pierde una pieza','Justo lo que sospechaba','Ni un detalle se te escapa','Esa cabeza merece un té','Ha sido un placer verlo','Impecable, de principio a fin','Con calma y con cabeza','Otro nudo que se deshace'],
 no:['Míralo otra vez. Sé que lo ves','Interesante… pero no es eso','La respuesta sigue ahí, esperando','Algo se nos ha escapado','Todo misterio pide paciencia','Una pista falsa. Pasa a menudo','Casi. Vuelve sobre tus pasos','No corras: el detalle está cerca','Hasta los mejores dudan','Respira. Lee. Prueba de nuevo']},ULT={si:[],no:[]};
/* al azar, sin repetir ninguna de las cinco últimas */
const FR=q=>{const f=azar(COLA[q].filter(x=>!ULT[q].includes(x)));ULT[q].push(f);if(ULT[q].length>5)ULT[q].shift();return f};
const bien=k=>CASO.retos[k].partes.every((p,i)=>RZ.de(p)?RZ.de(p).bien(p,G.R[k].sel[i],vecino(k,i)):p.tipo=='escribir'?p.campos.every((w,j)=>w.ok==G.R[k].sel[i][j]):p.ok==G.R[k].sel[i]);
function comprueba(k){const r=CASO.retos[k],s=G.R[k],ok=bien(k);
 if(ok){s.ok=1;s.toalla=0;G.pts[k]=s.vale;G.aciertos++;FL.res={ok:1,euf:r.n>1&&Math.random()<.35};FL.res.t=['¡Correcto!',FR('si')]}
 else{s.fallos++;if(!suave(r))G.fallos++;if(!suave(r)){s.antes=s.vale;s.vale=Math.max(s.como?Math.round(r.puntos*.2):Math.round(r.puntos*.4),s.vale-Math.round(r.puntos*.2));if(s.como)s.vale=Math.min(s.vale,Math.round(r.puntos*.2))}FL.res={ok:0,t:['Incorrecto',FR('no')]};/* con varios puzles encadenados, se vuelve al primero que está mal */s.parte=Math.max(0,r.partes.findIndex((p,i)=>!RZ.de(p)||!RZ.de(p).bien(p,s.sel[i],vecino(k,i))))}
 /* el calentamiento va directo: ni puntos ni respuesta. El plus enseña la respuesta */S[k+'c'].next=ok?(suave(r)?k+'e':k+'p'):suave(r)?k+'r':k+'f';pasa(k+'c')}

/* empezar de verdad: partida limpia */
const empieza=()=>{olvida();nueva();FL.vistoFoco=0;pasa(S.portada.next,FL.entrada)};
/* «¿Lo vemos en grande?»: solo donde el navegador deja ocupar toda la pantalla (en iPhone no se puede; en iPad, deslizar hacia abajo la cierra y su aspa tapa la píldora). Diga sí o no, después va la entrada por los ojos */
const GR=window.GRANDE,enGrande=()=>GR.si(),admiteGrande=()=>!PANEL&&GR.admite(),puedeGrande=()=>!enGrande()&&admiteGrande();
/* cuaderno: ampliar o reducir. Sigue abierto: al cambiar la pantalla se vuelve a medir (mira) y el botón dice lo contrario */
document.addEventListener('click',e=>{if(!e.target.closest('.cuGra'))return;const g=GR.pleno();GR.apunta(!g);g?GR.quita():GR.pone()});
function grande(f){const sc=SS()[0];if(GR.contesto()||!puedeGrande()||sc.querySelector('.fGra')){if(!sc.querySelector('.fGra'))f();return}
 sc.insertAdjacentHTML('beforeend',`<div class="fGra" role="dialog" aria-modal="true" aria-label="¿Lo vemos en grande?"><div><b>¿Lo vemos en grande?</b><button class="b p" data-g="1">${D.sv('<path d="M4 9V5.500A1.500 1.500 0 0 1 5.500 4H9M15 4h3.500A1.500 1.500 0 0 1 20 5.500V9M20 15v3.500a1.500 1.500 0 0 1-1.500 1.500H15M9 20H5.500A1.500 1.500 0 0 1 4 18.500V15"/>')}Pantalla completa</button><button class="fGno" data-g="0">Seguir así</button></div></div>`);const g=sc.lastElementChild;
 an(g,[{opacity:0},{opacity:1}],{duration:260});an(g.firstElementChild,[{transform:'translateY(16px) scale(.97)'},{transform:'none'}],{duration:420});g.querySelector('.b').focus({preventScroll:true});
 g.addEventListener('click',async e=>{const b=e.target.closest('[data-g]');if(!b||g._o)return;g._o=1;GR.apunta(b.dataset.g=='1');if(b.dataset.g=='1')await GR.pone();
  g.animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'}).finished.then(()=>{g.remove();f()})})}
const reinicia=()=>{olvida();nueva();FL.hist=[];FL.vistoFoco=0;pasa(NAV?S.portada.next:'portada','negro')};
/* «?»: créditos y reiniciar */
document.addEventListener('click',e=>{const sc=e.target.closest('.s');if(!sc)return;const c=sc.querySelector('.fCre');
 if(e.target.closest('.fGra'))return;
 if(c){if(e.target.closest('.fRei')){c.remove();cuando(reinicia)}else if(e.target.closest('.fCrX')){/* solo la cruz (Alberto, 31-12); la tarjeta vuelve por donde vino */c.firstElementChild.animate([{transform:'none',opacity:1},{transform:'scale(.7)',opacity:0}],{duration:170,easing:ENTRA,fill:'forwards'});c.animate([{opacity:1},{opacity:0}],{duration:220,easing:ENTRA,fill:'forwards'}).onfinish=()=>c.remove()}return}
 if(!e.target.closest('.ayu')||!['portada','final'].includes((S[FL.cur]||{}).k))return;const hay=S[FL.cur].k=='final'||guardada();
 sc.insertAdjacentHTML('beforeend',`<div class="fCre"><div class="fCreC" role="dialog" aria-modal="true" aria-label="Créditos">${CREDITOS.html({titulo:PAISAJE.logo((JUEGO||CASO).titulo,D.D),extra:hay?`<button class="b p fRei">${D.sv('<path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500M4.500 4v4h4"/>')}Reiniciar caso</button>`:''})}</div><button class="fCrX" aria-label="Cerrar">${D.sv('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div>`);PAISAJE.encaja(sc.lastElementChild.querySelector('.logo'));an(sc.lastElementChild,[{opacity:0},{opacity:1}],{duration:220});an(sc.lastElementChild.firstElementChild,[{transform:'scale(.6) translateY(24px)',opacity:0},{transform:'none',opacity:1}],{duration:360})});
/* copiar la nota: el botón responde con «Copiada» y vuelve */
const alPorta=async t=>{try{await navigator.clipboard.writeText(t);return 1}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;left:0;top:0;opacity:0;font-size:16px';document.body.appendChild(a);a.select();a.setSelectionRange(0,t.length);let ok=0;try{ok=document.execCommand('copy')}catch(_){}a.remove();return ok}};
document.addEventListener('click',async e=>{const b=e.target.closest('.fCopN');if(!b||b._o)return;b._o=1;const ok=await alPorta(codNota()),s=b.querySelector('span'),pon=(t,i)=>{s.textContent=t;b.querySelector('.iCop').outerHTML=i;[...b.children].forEach(x=>an(x,[{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:240}))};
 b.style.width=b.offsetWidth+'px';b.classList.toggle('hecho',!!ok);if(ok)pon('Pégala en el aula virtual',IOK());else pon('No se ha copiado',ICOP());setTimeout(()=>{b._o=0;if(b.isConnected){b.classList.remove('hecho');pon('Copiar nota',ICOP());b.style.width=''}},ok?3200:3000)});

/* botones que solo avanzan */
document.addEventListener('click',e=>{if(ocupado)return;const st=S[FL.cur];if(!st)return;
 if(e.target.closest('.fCuad')){const v=e.target.closest('.s')?.id;pasa(st.reto+'r').then(()=>setTimeout(()=>{SS().forEach(s=>{if(!v||s.id==v)D.cuAbre(s)})},900));return}
 if(e.target.closest('.fGra'))return;
 if(e.target.closest('.fCero')){grande(empieza);return}
 if(e.target.closest('.fPlus')&&st.plus){const q=CASO.plus;G.R[q]=rNuevo(q);pasa(st.plus);return}
 const g=e.target.closest('.fGo');if(g&&st.k=='portada'){const x=g.dataset.sigue&&guardada();grande(()=>{if(x){G=x.g;pasa(x.p,FL.entrada)}else empieza()});return}
 if(g){const d=g.closest('.s')?.querySelector('.fPan .dice');if(d&&d._t){SS().forEach(s=>{const x=s.querySelector('.fPan .dice');if(x)acaba(x)});return}const sg=()=>{if(S[FL.cur]===st)pasa(siguiente(st.id))};if(st.k=='resp'&&apunta(st)){setTimeout(sg,REDUCE?300:180);return}sg();return}
 if(st.k=='imagen'&&e.target.closest('.s')){pasa(st.next)}
 if(st.k=='cierre'&&e.target.closest('.s')){if(FL.finCierre)pasa(st.next)}});

/* ---------- cuaderno: datos reales, y recuerda lo que ya has abierto ---------- */
window.FLUJO_SHOW=()=>false;
window.FLUJO_TOALLA=()=>{const k=deSc();if(!k)return;const s=G.R[k];s.toalla=1;s.ok=0;s.vale=0;G.pts[k]=0;/* el telón cae sobre el cuaderno abierto: cerrarlo antes encendía el reto entero un instante */cuando(()=>pasa(k+'t'))};
const deSc=()=>{const st=S[FL.cur];return st&&st.reto};
window.FLUJO_MD=(sc,md)=>{const k=deSc();return md||(k&&G.R[k].como?'como':'r')};
const botGra=g=>`<button class="cuIc cuGra" aria-label="${g?'Salir de la pantalla completa':'Pantalla completa'}"><span>${g?'Reducir':'Ampliar'}</span>${D.sv(g?'<path d="M9 4v3.500A1.500 1.500 0 0 1 7.500 9H4M15 4v3.500A1.500 1.500 0 0 0 16.500 9H20M20 15h-3.500a1.500 1.500 0 0 0-1.500 1.500V20M4 15h3.500A1.500 1.500 0 0 1 9 16.500V20"/>':'<path d="M4 9V5.500A1.500 1.500 0 0 1 5.500 4H9M15 4h3.500A1.500 1.500 0 0 1 20 5.500V9M20 15v3.500a1.500 1.500 0 0 1-1.500 1.500H15M9 20H5.500A1.500 1.500 0 0 1 4 18.500V15"/>')}</button>`;
window.FLUJO_CU=(h,esR,sc)=>{const t=document.createElement('div');t.innerHTML=h;t.querySelectorAll('.cuAjs,.cuAj').forEach(x=>{if(x.matches('.cuAjs')&&admiteGrande()){const g=GR.pleno();x.outerHTML=botGra(g)}else x.remove()});if(!FL.sonido)t.querySelectorAll('.cuSon').forEach(x=>{x.classList.add('off');x.setAttribute('aria-checked','false')});const li=G.claves.length?G.claves.map(c=>`<li>${esc(c[1])}</li>`).join(''):'<li class="vac">Aún no tienes ninguna.</li>';t.querySelectorAll('.cuL ul').forEach(u=>u.innerHTML=li);if(!CASO.apuntes)t.querySelector('.cuPkB')?.remove();
 const b=t.querySelectorAll('.cuN b');
 if(!esR){b[0].textContent=total();b[1].textContent=G.chispas;return t.innerHTML}
 t.querySelector('.mR .cuPkB')?.remove();const k=deSc(),r=CASO.retos[k],s=G.R[k],mx=Math.round(r.puntos*.2);t.querySelector('.pj b').textContent=s.vale;t.querySelector('.pj5 b').textContent=Math.min(mx,s.vale);t.querySelector('.cuN>div:nth-child(2) b').textContent=G.chispas;
 const cand=D.sv('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),s2=t.querySelector('.mR .cuS2');ya=TUTR()?0:s.pistas;s2.innerHTML='<small>Pistas del reto</small>'+r.pistas.map((p,i)=>i<ya?`<div class="pstA">${D.BOMBI}<div><b>Pista ${i+1}</b><span>${esc(p)}</span></div></div>`:`<div class="pstT${i>ya?' tras':''}"><button class="pstC" data-i="${i}" data-c="${i+1}" data-n="Pista ${i+1}" data-p="${esc(p)}">${cand}<span>Pista ${i+1}</span><em aria-label="Cuesta ${nCh(i+1)}"><small>Cuesta</small>${i+1}<img src="img/ic_moneda.webp" alt=""></em></button></div>`).join('');
 if(r.pizarra)t.querySelector('.cuN>div').remove();
 /* retos con piezas: volver a empezar. No devuelve puntos ni chispas, solo coloca todo como al principio */
 const pzT=r.partes.map(p=>RZ.de(p)).find(T=>T&&(T.pon||T.tic));if(pzT&&r.pizarra){/* solo en los que van por rondas: en un reto normal no sale (Alberto, 2-1) */const v=D.sv('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),b=(q,n)=>`<div class="pstT"><button class="pstC" data-re="${q}">${v}<span>${n}</span></button></div>`;s2.insertAdjacentHTML('afterend',`<div class="cuS2 cuRe"><small>¿Te has liado?</small>${r.pizarra&&s.sel[r.partes.length-1].fase!='sale'?b('ronda','Repetir esta ronda'):''}${b('todo','Empezar el reto de cero')}</div>`)}
 t.querySelector('.mC .pstG').innerHTML=r.como.map((c,i)=>`<div class="pstA"><span class="nm">${i+1}</span><div><b>${esc(c[0])}</b><span>${esc(c[1])}</span></div></div>`).join('');
 t.querySelector('.mA .avP b').textContent=Math.min(mx,s.vale);
 if(r.quien=='dua'){t.querySelector('.mT p').textContent='Alberto lo resuelve por ti y sigues con la historia.';t.querySelector('.cuRin').textContent='Que lo resuelva Alberto'}
 return t.innerHTML};
/* desbloquear una pista: el mismo bloque crece y pregunta dentro; no sale otro cuadro debajo (Alberto, 2-1). Al tocar otra, uno se encoge mientras crece el otro, con la misma curva. El alto lo lleva la transición de `.pstD`, que se puede interrumpir a mitad */
const nCh=n=>n==1?'1 chispa':n+' chispas';
const RE={ronda:['¿Repetir esta ronda?','Las rondas anteriores se quedan como están.','Repetir'],todo:['¿Empezar de cero?','Se vuelve al principio del reto. Las pistas abiertas no se pierden.','Empezar de cero']};
const deCero=q=>{const k=deSc(),r=CASO.retos[k],s=G.R[k],u=r.partes.length-1;if(q=='ronda'){RZ.de(r.partes[u]).repite(r.partes[u],s.sel[u]);s.parte=u}else{s.sel=rNuevo(k).sel;s.parte=0}guarda();SS().forEach(x=>D.cuCierra(x));RZ.limpia();setTimeout(()=>cuando(()=>{if(retoAct()==k)repinta(k,-1)}),440)};
const cierraP=(B,menos)=>B.querySelectorAll('.pstD').forEach(d=>{if(d===menos)return;d.classList.remove('ab');d.parentElement.classList.remove('ab');d.inert=true;clearTimeout(d._t);d._t=setTimeout(()=>d.remove(),REDUCE?0:440)});
/* en el tutorial todo sale cerrado y la primera pista se puede abrir siempre, también si se repite el reto con pistas ya abiertas o sin chispas (Alberto, 2-1) */
function TUTR(){const t=S[FL.cur];return !!(t&&t.tutR)}
window.FLUJO_PISTA=pc=>{const re=RE[pc.dataset.re],s=G.R[deSc()],c=+pc.dataset.c,i=+pc.dataset.i,B=pc.closest('.cuB'),tu=TUTR(),pre=!re&&i!=(tu?0:s.pistas),fal=!re&&!tu&&G.chispas<c;let d=pc.nextElementSibling;if(!d||!d.matches('.pstD'))d=null;
 if(d&&d.classList.contains('ab')){if(!pc.closest('.fAbreP'))cierraP(B);return}
 if(!d){d=document.createElement('div');d.className='pstD';d._pc=pc;d.innerHTML=`<div><div class="pstP"><p>${re?re[1]:pre?`Primero, la pista ${s.pistas+1}.`:fal?`Te faltan chispas. ${G.chispas?'Solo tienes '+nCh(G.chispas):'No te queda ninguna'}.`:`Gastas ${nCh(c)}. No pierdes puntos.`}</p>${pre||fal?'':'<div class="pstB"><button class="pstSi">'+(re?re[2]:'Desbloquear')+'</button><button class="pstNo">Ahora no</button></div>'}</div></div>`;pc.after(d);d.offsetHeight}
 cierraP(B,d);clearTimeout(d._t);d.inert=false;d.classList.add('ab');d.parentElement.classList.add('ab')};
/* una ficha pasa de un alto a otro. La de antes se funde encima, con su fondo y su texto: nunca se ve vacía */
const ficha=(e,de,antes)=>{const a=e.offsetHeight,w=e.offsetWidth;e.style.overflow='hidden';e.style.position='relative';[...e.children].forEach(x=>an(x,[{opacity:0},{opacity:1}],{duration:280,delay:140}));
 if(antes&&!REDUCE){antes.hidden=false;antes.inert=true;antes.style.cssText=`position:absolute!important;z-index:2;left:0;top:0;width:${w}px;height:${de}px;box-sizing:border-box;margin:0!important;pointer-events:none`;e.append(antes);antes.animate([{opacity:1},{opacity:0}],{duration:260,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>antes.remove()}
 e.animate([{boxSizing:'border-box',minHeight:0,height:de+'px'},{boxSizing:'border-box',minHeight:0,height:a+'px'}],{duration:REDUCE?1:460,easing:'cubic-bezier(.3,.8,.25,1)'}).onfinish=()=>{e.style.overflow=e.style.position=''}};
document.addEventListener('click',e=>{const b=e.target.closest('.pstSi,.pstNo');if(!b)return;const d=b.closest('.pstD'),B=d.closest('.cuB'),pc=d._pc;if(b.matches('.pstNo')){cierraP(B);return}
 if(d._o)return;d._o=1;if(pc.dataset.re){cierraP(B);deCero(pc.dataset.re);return}const tu=d.closest('.s.fAbreP');
 /* ese mismo bloque es el que se convierte en la pista */
 const q=pc.closest('.pstT'),nu=q.cloneNode(true);nu.classList.remove('ab');nu.querySelector('.pstD').remove();nu.style.setProperty('animation','none','important');q.style.setProperty('animation','none','important');Object.assign(q.dataset,pc.dataset);
 if(tu){const c=FL.c,i=c.i;q.dataset.p='Aquí saldrá una ayuda para pensar.';mano(tu);B._sim={nv:D.cuDesbloquea(q,1),pc:nu};c.tt=setTimeout(()=>{if(FL.c===c&&c.i==i&&!c._ft)linea(c,i+1)},REDUCE?300:1500);return}const s=G.R[deSc()],c=+q.dataset.c;G.chispas-=c;s.pistas++;guarda();D.cuDesbloquea(q);/* la siguiente se enciende cuando esta ya se lee, no al pulsar */setTimeout(()=>{const o=B.querySelector('.pstT.tras');if(!o)return;o.classList.remove('tras');an(o,[{filter:'brightness(.68)'},{filter:'none'}],{duration:420,easing:'ease-out'})},REDUCE?0:820);
 /* otro cuaderno abierto a la vez enseña lo mismo */const yo=b.closest('.s');SS().forEach(sc=>{if(sc===yo)return;const B2=sc.querySelector('.cuB');if(!B2)return;cierraP(B2);const o=sc.querySelector(`.pstC[data-i="${q.dataset.i}"]`);if(o)o.parentElement.outerHTML=`<div class="pstA">${D.BOMBI}<div><b>${q.dataset.n}</b><span>${esc(q.dataset.p)}</span></div></div>`;B2.querySelector('.pstT.tras')?.classList.remove('tras');const n=sc.querySelector('.cuN>div:nth-child(2) b');if(n)n.textContent=G.chispas})});
document.addEventListener('click',e=>{if(!e.target.closest('.cuVer'))return;const s=G.R[deSc()],r=CASO.retos[deSc()];s.como=1;s.vale=Math.min(s.vale,Math.round(r.puntos*.2))},true);

/* ---------- cierre: cine ---------- */
async function cierre(st){FL.finCierre=0;const vivo=()=>S[FL.cur]===st;const T=f=>SS().forEach(f);await espera(1500);
 for(const l of st.lineas){if(!vivo())return;T(sc=>{const p=sc.querySelector('.fCine p');p.textContent=l;p.animate([{opacity:0,translate:'0 10px',filter:'blur(6px)'},{opacity:1,translate:'0 0',filter:'blur(0)',offset:.22},{opacity:1,filter:'blur(0)',offset:.82},{opacity:0,filter:'blur(4px)'}],{duration:3000,easing:'ease',fill:'both'})});await espera(3050)}
 if(!vivo())return;T(sc=>sc.querySelector('.fCine').classList.add('fin'));await espera(1100);if(!vivo())return;FL.finCierre=1;T(sc=>sc.querySelector('.fToca').classList.add('on'))}

/* ---------- barra de pasos y mapa ---------- */
const okTxt=k=>CASO.retos[k].partes.some(p=>RZ.de(p))?CASO.retos[k].solucion:CASO.retos[k].partes.map(p=>p.tipo=='escribir'?p.campos.map(w=>w.ok).join(' / '):p.tipo=='elegir'?nomOp(p,p.ok):p.ops[p.ok]).join('  →  ');
function barPaso(){const st=S[FL.cur],b=$('fPaso');if(!st)return;b.querySelector('.fpN').textContent=`${st.n} / ${ORDEN.length}`;b.querySelector('.fpG').textContent=st.g||'';b.querySelector('.fpT').textContent=st.t;
 b.querySelector('.fpH').innerHTML=st.k=='reto'?`<span>✅ Correcta: <b>${esc(okTxt(st.reto))}</b></span><span class="fpF"><button data-r="1">Poner la correcta</button><button data-r="0">Poner una mala</button></span>`:st.k=='portada'?`<span class="fpF">Transición al empezar: ${[['visor','2 · Dentro del visor'],['color','3 · Dos colores'],['parpado','4 · Parpadeo'],['negro','5 · Fundido a negro']].map(x=>`<button data-e="${x[0]}" class="${FL.entrada==x[0]?'on':''}">${x[1]}</button>`).join('')}</span>`:'';
 document.querySelectorAll('.fNodo').forEach(n=>n.classList.toggle('act',n.dataset.id==FL.cur))}
/* arriba del todo, a la izquierda de la cámara: la hora y nada más (Alberto, 2-1). Solo a pantalla completa, cristal.css .fCam. Va dentro de la barra del caso: entra, sale y cambia de color con ella */
const hora=()=>new Date().toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}),ponCam=()=>document.querySelectorAll('.fCam b').forEach(e=>{const v=hora();if(e.textContent!==v)e.textContent=v});
const camara=()=>{if(!NAV)return;SS().forEach(sc=>{const b=sc.querySelector(':scope>.barra');if(!b||b.querySelector('.fCam'))return;const d=document.createElement('div');d.className='fCam';d.setAttribute('aria-hidden','true');d.innerHTML='<span><b></b></span>';b.append(d)});ponCam()};
if(NAV)setInterval(ponCam,1000);
const marca=()=>{camara();const v=new Set(FL.hist);document.querySelectorAll('.fNodo').forEach(n=>n.classList.toggle('vis',v.has(n.dataset.id)))};
document.addEventListener('click',e=>{const r=e.target.closest('.fpF [data-r]');if(r){const k=retoAct(),s=G.R[k];if(!k)return;CASO.retos[k].partes.forEach((p,i)=>{const ok=r.dataset.r=='1',T=RZ.de(p);if(T){s.sel[i]=ok?T.sol(p):T.nuevo(p);return}if(p.tipo=='escribir')s.sel[i]=p.campos.map(w=>ok?w.ok:String((+w.ok+1)%(10**w.n)).padStart(w.n,'0'));else s.sel[i]=ok?p.ok:(p.ok+1)%p.ops.length});s.parte=CASO.retos[k].partes.length-1;repinta(k,1);return}
 const en=e.target.closest('.fpF [data-e]');if(en){FL.entrada=en.dataset.e;barPaso();return}
 const a=e.target.closest('[data-fp]');if(a){const i=ORDEN.indexOf(FL.cur),q=a.dataset.fp;if(q=='ini')cuando(reinicia);else salta(ORDEN[Math.max(0,Math.min(ORDEN.length-1,i+(q=='sig'?1:-1)))]);return}
 const n=e.target.closest('.fNodo');if(n&&!e.target.closest('[contenteditable]')){salta(n.dataset.id);window.scrollTo({top:0,behavior:'smooth'})}});
/* ir a un paso suelto: deja la partida coherente con ese momento */
/* si hay una transición en marcha, espera a que acabe; solo cuenta el último toque */
let cola=0;function cuando(f){const y=++cola;(function t(){if(y!=cola)return;ocupado?setTimeout(t,50):f()})()}
/* «R1c-» salta al fallo de ese reto (no es lo mismo que tirar la toalla, «R1t») */
function salta(id){if(ocupado){cuando(()=>salta(id));return}cola++;const ko=id.endsWith('-');if(ko){id=id.slice(0,-1);if(FL.cur==id&&FL.res&&!FL.res.ok)return}const st=S[id];if(st.k=='comp')FL.res=ko?{ok:0,t:['Incorrecto',FR('no')]}:{ok:1,t:['¡Correcto!','Sabía que lo verías']};if(st.k=='toalla'){const s=G.R[st.reto];s.toalla=1;s.ok=0;s.vale=0;G.pts[st.reto]=0}if(st.reto){const s=G.R[st.reto];if(st.k=='fallo'&&!s.antes){s.antes=s.vale;s.vale-=5}if(['puntos','resp','clave'].includes(st.k)&&G.pts[st.reto]==null){G.pts[st.reto]=s.toalla?0:s.vale;s.ok=s.toalla?0:1}if(st.k=='comp')S[st.reto+'c'].next=st.reto+(ko?'f':'p')}pasa(id)}
const KIND={charla:'Conversación',investigar:'Investigar',lugar:'Lugar',imagen:'Imagen',cierre:'Cierre',portada:'Pantalla',final:'Pantalla'};
const ramas=st=>{const o=[];if(st.k=='investigar')st.pistas.forEach(p=>p.reto&&o.push(`pista «${p.t}» → Reto ${CASO.retos[p.reto].n}`));if(st.k=='comp')o.push('fallo → si fallas → reto','acierto → puntos');if(st.k=='reto')o.push('cuaderno: No sé hacerlo → Tiro la toalla');return o};
const TXT=()=>ORDEN.map(id=>{const s=S[id],n=s.next&&S[s.next];return `${s.n}. [${id}] ${s.t} → ${n?n.n+'. '+n.t:'—'}${ramas(s).map(x=>' | '+x).join('')}`}).join('\n');
function mapa(){const gs=[];ORDEN.forEach(id=>{const g=S[id].g;let q=gs[gs.length-1];if(!q||q.g!=g)gs.push(q={g,ids:[]});q.ids.push(id)});
 $('fMapa').innerHTML=`<div class="fmH"><div><h2>Flujos</h2><p>Cada bloque es una pantalla. Tócalo para ir a ella. Escribe en cualquier bloque lo que cambiarías y pulsa «Copiar cambios» para pegármelo.</p></div><div class="fmB"><button class="fCopia">Copiar cambios</button><button class="fCopiaT">Copiar el flujo entero</button></div></div>`+gs.map(g=>`<section class="fG"><h3>${esc(g.g)}</h3><div class="fFila">${g.ids.map(id=>{const s=S[id],r=ramas(s);return `<div class="fNodo k-${s.k=='charla'?'cv':s.k=='investigar'?'inv':s.k=='lugar'||s.k=='cierre'?'lug':s.reto?'reto':'scr'}" data-id="${id}"><small>${s.n} · ${s.reto&&s.k!='charla'?'Reto':KIND[s.k]}</small><b>${esc(s.t)}</b>${r.length?`<ul>${r.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<div class="fNota" contenteditable="true" data-ph="Cambio…"></div></div>`}).join('<i class="fFl"></i>')}</div></section>`).join('')+`<details class="fTxt"><summary>Ver el flujo en texto</summary><textarea readonly>${esc(TXT())}</textarea></details>`}
const copia=(t,m)=>navigator.clipboard?.writeText(t).then(()=>aviso(m),()=>muestra(t));
function muestra(t){const d=document.querySelector('.fTxt');d.open=true;const a=d.querySelector('textarea');a.value=t;a.focus();a.select();aviso('Selecciónalo y cópialo')}
document.addEventListener('click',e=>{if(e.target.closest('.fCopia')){const L=[...document.querySelectorAll('.fNodo')].map(n=>{const t=n.querySelector('.fNota').innerText.trim(),s=S[n.dataset.id];return t?`- ${s.n}. ${s.t} [${s.id}]: ${t}`:''}).filter(Boolean);if(!L.length)aviso('No has escrito ningún cambio');else copia('Cambios en Flujos:\n'+L.join('\n'),'Copiado. Pégamelo en el chat')}if(e.target.closest('.fCopiaT'))copia(TXT(),'Flujo copiado')});
function aviso(t){let a=$('fAviso');if(!a){a=document.createElement('div');a.id='fAviso';document.body.appendChild(a)}a.textContent=t;a.classList.remove('on');void a.offsetWidth;a.classList.add('on')}
/* dos esquinas reservadas: arriba a la derecha, la píldora del cuaderno (ordenador); abajo a la derecha, el visor de Dualito. Ninguna pista ni chispa puede caer ahí */
const TAPADA=([x,y])=>x>.72&&y<.13||x>.85&&y>.78;
window.FLzonas=()=>Object.entries(COORD).flatMap(([id,c])=>[...(c.pistas||[]),...(c.cosas||[])].filter(TAPADA).map(p=>id+' '+p.slice(0,2).join(', ')));
window.FLcheck=()=>{const s=Object.values(CASO.retos).reduce((a,r)=>a+r.puntos,0);return {pasos:ORDEN.length,suma:s,sinSalida:ORDEN.filter(i=>!S[i].next||!S[S[i].next])}};

document.querySelector('.zona-v').insertAdjacentHTML('afterbegin',`<div id="fPaso"><button data-fp="ant" aria-label="Paso anterior">‹</button><div class="fpI"><small><span class="fpN"></span> · <span class="fpG"></span></small><b class="fpT"></b><div class="fpH"></div></div><button data-fp="sig" aria-label="Paso siguiente">›</button><button data-fp="ini" class="fpR">Empezar de nuevo</button></div>${ESTRECHO?`<div id="fDev">${[['v2','iPhone'],['v3','Galaxy'],['v1','Ordenador']].map(([i,t])=>`<button data-dev="${i}" class="${IDS[0]==i?'on':''}">${t}</button>`).join('')}</div>`:''}`);
document.querySelector('.notas').insertAdjacentHTML('afterend','<div id="fMapa"></div>');mapa();
const cambia=v=>cuando(()=>{if(SS().some(s=>s.querySelector('.foco')))FL.vistoFoco=0;const i=FL.c&&S[FL.cur]===FL.c.st?FL.c.i:0;IDS=[v];soloUna();document.querySelectorAll('[data-dev]').forEach(x=>x.classList.toggle('on',x.dataset.dev==v));pasa(FL.cur,'corte').then(()=>{if(i>0&&FL.c)linea(FL.c,i)})});
document.addEventListener('click',e=>{const b=e.target.closest('[data-dev]');if(b)cambia(b.dataset.dev)});
/* juego normal: al girar una tableta o cambiar el tamaño de la ventana se pasa al plano que toca; si es el mismo, solo se recoloca */
/* cambios de tamaño: barras de Safari que salen o se van, giro, pantalla dividida del iPad, teclado */
if(!PANEL){let t=0,[w,h]=mide();const escribiendo=()=>document.activeElement&&document.activeElement.matches('.fIn,.pzIn');
 const recoloca=()=>SS().forEach(s=>{const q=s.querySelector('.cuGra'),g=GR.pleno();if(q&&q._g!==g){q.outerHTML=botGra(g);s.querySelector('.cuGra')._g=g}D.cuRecoloca(s)}),abierto=()=>SS().some(s=>s.querySelector('.cuB'));
 const mira=()=>{if(escribiendo())return;ajusta();if(abierto())recoloca();clearTimeout(t);t=setTimeout(()=>{if(escribiendo())return;const [W,H]=ajusta();if(W==w&&H==h)return;const salto=Math.abs(W-w)/w>.12||Math.abs(H-h)/h>.2;w=W;h=H;const v=equipo();if(v!=IDS[0]||salto&&!abierto()){cambia(v);return}
  SS().forEach(sc=>{const i=sc.querySelector('.inv');if(i)D.invAjusta(i);const o=sc.querySelector('.fHoja');if(o&&retoAct()){o._m=o._f=o._c=null;const u=o.querySelector('.fCu');if(u)u.style.minHeight='';const q=u&&u.querySelector('h4');if(q)q.style.minHeight='';fija(o,retoAct())}});if(abierto())recoloca()},180)};document.addEventListener('fullscreenchange',()=>setTimeout(mira,60));
 /* al entrar o salir de pantalla completa cambia lo que se reserva para la cámara */
 let cam=CAMARA.offsetHeight;new MutationObserver(()=>{const c=CAMARA.offsetHeight;if(c==cam)return;cam=c;h-=1;mira()}).observe(document.documentElement,{attributes:true,attributeFilter:['class','style']});addEventListener('resize',mira);addEventListener('orientationchange',()=>setTimeout(mira,250));addEventListener('pageshow',mira);if(window.visualViewport)visualViewport.addEventListener('resize',mira);
 /* al cerrar el teclado, Safari deja la página corrida hacia arriba */
 document.addEventListener('focusout',e=>{if(e.target.matches&&e.target.matches('.fIn,.pzIn'))setTimeout(()=>{if(!escribiendo()){scrollTo(0,0);mira()}},80)});
 /* sin pellizco de página ni doble toque para ampliar: el zoom es el de la foto de investigar */
 ['gesturestart','gesturechange'].forEach(x=>document.addEventListener(x,e=>e.preventDefault(),{passive:false}))}
const h0=location.hash.slice(1);
/* dentro de una partida no hay portada del caso: se llega del mapa a oscuras y se abre la primera escena, o donde se dejó. Sin partida o con el caso cerrado, se va a la portada del juego o a su mapa */
async function entraCaso(){if(/[?&]hoja\b/.test(location.search))return;/* el PDF de los apuntes */const p=PARTIDA.lee(JUEGO.id),c=+JUEGO.caso.split('.')[0];if(!p||!PARTIDA.puede(JUEGO,p,JUEGO.caso)){location.replace(p?'../?mapa='+c:'../');return}
 const x=guardada();if(x)G=x.g;const T=document.createElement('div');T.style.cssText='position:fixed;inset:0;z-index:9;background:#17151c;visibility:visible';document.body.append(T);
 /* la escena se monta entera debajo del telón y el telón se funde una vez, sin prisa: nada entra a medias ni cambia de forma (Alberto, 1-1) */
 const abre=()=>pasa(x?x.p:S.portada.next,'corte').then(async()=>{const m=[...document.querySelectorAll('.pMov')].find(e=>e.offsetWidth);if(m)for(let i=0;i<50&&!m.classList.contains('va');i++)await espera(40);if(m)m.style.transition='none';await espera(80);T.animate([{opacity:1},{opacity:0}],{duration:REDUCE?1:640,easing:'cubic-bezier(.4,0,.3,1)',fill:'forwards'}).onfinish=()=>T.remove()});
 if(GR.contesto()||!puedeGrande()){abre();return}
 document.body.classList.add('fListo');SS()[0].className='s pal5';SS()[0].style.background='#17151c';T.style.display='none';await LETRAS;grande(()=>{T.style.display='';SS()[0].style.background='';abre()})}
if(NAV)entraCaso();else pasa(S[h0]?h0:'portada','corte');
})();
