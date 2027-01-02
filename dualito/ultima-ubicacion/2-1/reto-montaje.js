/* montaje · reto para la pizarra, competición. A cada equipo le llega un palé con su ficha y monta la línea GS1-128 con piezas: el identificador y su dato.
   Palés distintos y misma dificultad: no se puede copiar. Se comprueba con la pistola: a la primera, 2 puntos; a la segunda, 1. A la tercera se enseña. La rapidez solo desempata.
   {tipo:'montaje', q:'…', encargo:[…], rondas:[{ seg:75, pide:['17','37'], pales:[{t:'Yogures',17:'270315',11:'261120',10:'L2611A',37:'24'},…cuatro…] }]}
   Las piezas que sobran las pone el motor: el (11) y la fecha escrita al revés. */
(()=>{const R=window.RETOS,e=R.esc,QUE={17:'Caduca',11:'Fabricado',10:'Lote',37:'Cajas'};
const vuelta=f=>f.slice(4)+f.slice(2,4)+f.slice(0,2),pale=(p,s,z)=>p.rondas[s.ron].pales[z],baraja=(L,z)=>{const n=L.length,k=[1,2,3,1][z]%n||1,a=L.map((_,i)=>L[(i*(n==4&&z%2?3:1)+k)%n]);return a};
const piezas=(p,s,z)=>{const Q=p.rondas[s.ron],c=pale(p,s,z),I=[...Q.pide,...['11','37','10'].filter(k=>!Q.pide.includes(k))].slice(0,Q.pide.length+1),V=[...Q.pide.map(k=>String(c[k])),vuelta(c[17])];if(V.length<4&&!Q.pide.includes('11'))V.push(c[11]);return{a:baraja(I,z),d:baraja(V.slice(0,4),(z+1)%4)}};
const val=(p,s,id)=>{const [r,z,q,i]=id.split('.');return piezas(p,s,+z)[q][+i]},filas=(p,s)=>p.rondas[s.ron].pide.length;
const en=(s,z,l)=>Object.keys(s.E[z]).find(k=>s.E[z][k]==l),llena=(p,s,z)=>Object.keys(s.E[z]).length==2*filas(p,s);
const linea=(p,s,z)=>Array.from({length:filas(p,s)},(_,i)=>[en(s,z,`${z}.a.${i}`),en(s,z,`${z}.d.${i}`)].map(k=>k&&val(p,s,k)));
const vale=(p,s,z)=>{const Q=p.rondas[s.ron],c=pale(p,s,z),L=linea(p,s,z);return Q.pide.every(k=>L.some(([a,d])=>a==k&&d==String(c[k])))};
const resuelve=(p,s,z)=>{const Q=p.rondas[s.ron],P=piezas(p,s,z),c=pale(p,s,z);s.E[z]={};Q.pide.forEach((k,i)=>{s.E[z][`${s.ron}.${z}.a.${P.a.indexOf(k)}`]=`${z}.a.${i}`;s.E[z][`${s.ron}.${z}.d.${P.d.indexOf(String(c[k]))}`]=`${z}.d.${i}`})};
const cierra=(p,s)=>{R.zonas(s).forEach(z=>{if(s.h[z]==null){resuelve(p,s,z);s.h[z]='era'}});R.acabaRonda(p,s)};
const segs=(p,s)=>p.rondas[s.ron].seg,gana=s=>{const m=Math.max(...s.pt),L=R.zonas(s).filter(z=>s.pt[z]==m);if(s.pr!='si'||!m)return L;const t=Math.max(...L.map(z=>s.tt[z]));return L.filter(z=>t-s.tt[z]<.5)};
const pz=(p,s,id,q)=>`<div class="pzSl ${q}" data-pz="${id}" data-peso=".4" role="button" tabindex="0">${q=='a'?`(${val(p,s,id)})`:e(val(p,s,id))}</div>`;
const pistola='<svg class="pzI" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M11 8v8M14 8v8M17 8v8"/></svg>';
/* s.h: cómo ha quedado cada equipo (null jugando, 'ok' leída, 'era' se enseña). s.tt: segundos que le han sobrado, solo para desempatar */
const D={modo:'contra',c:'mo',segs,tope:p=>p.rondas.length*2,
 pasos:()=>`<div>${pistola}<span><b>Montad y escanead</b>A la primera, 2 puntos; a la segunda, 1</span></div>`,
 empieza:(p,s)=>{const n=R.zonas(s);if(!s.ron)s.tt=n.map(()=>0);else if(s.r0==s.ron)n.forEach(z=>{s.tt[z]-=s.u[z]||0});s.r0=s.ron;s.E=n.map(()=>({}));s.h=n.map(()=>null);s.f=n.map(()=>0);s.bl=n.map(()=>0);s.u=n.map(()=>0)},
 pulsa:(p,s,q,x)=>{const z=+x;if(q!='esc'||s.h[z]!=null||s.bl[z]>0||!llena(p,s,z))return;
  if(vale(p,s,z)){s.h[z]='ok';s.r[z]=[2,1][s.f[z]]||0;s.u[z]=s.t;s.tt[z]+=s.t}else{s.f[z]++;if(s.f[z]>2){resuelve(p,s,z);s.h[z]='era'}else s.bl[z]=3}
  if(s.h.every(k=>k!=null))R.acabaRonda(p,s)},
 corre:(p,s,dt)=>{let c=0;s.bl.forEach((b,z)=>{if(b>0){s.bl[z]=b-dt;if(b-dt<=0)c=1}});if(s.pr!='si')return c;s.t-=dt;if(s.t<=0){s.t=0;cierra(p,s);return 1}return c},
 titulo:(p,s)=>{const G=s.acaba?gana(s):R.zonas(s).filter(z=>s.pt[z]==Math.max(...s.pt)),n=G.map(z=>R.col(s,z));if(!Math.max(...s.pt))return 'Aún no puntúa nadie';if(s.acaba)return n.length==1?`¡Gana el equipo ${n[0]}!${s.pt.filter(x=>x==Math.max(...s.pt)).length>1?' Por rapidez':''}`:'¡Empate!';return n.length==1?`Va primero el ${n[0]}`:'Vais empatados'},
 zona:(p,s,z)=>{const Q=p.rondas[s.ron],c=pale(p,s,z),P=piezas(p,s,z),h=s.h[z],H=q=>`<div class="pzHm ${q}" data-ps="casa">${P[q].map((_,i)=>{const id=`${s.ron}.${z}.${q}.${i}`;return `<div class="pzSh ${q}">${s.E[z][id]?'':pz(p,s,id,q)}</div>`}).join('')}</div>`,hr=Q.pide.map(k=>`(${k})${c[k]}`).join('');
  return{dur:h!=null,c:h?'li':'',h:`<div class="pzFi"><i class="pz1"></i><b>${e(c.t)}</b>${Q.pide.map(k=>`<p><span>${QUE[k]}</span><b>${k=='17'||k=='11'?R.fechaLarga(c[k]):e(c[k])}</b></p>`).join('')}</div>
 <div class="pzBo"><span class="ta"></span><div class="pzLi">${h=='ok'&&window.CODIGO?`<div class="cb">${CODIGO.svg('gs1',hr)}</div>`:''}${Q.pide.map((_,i)=>`<div class="fi">${['a','d'].map(q=>{const l=`${z}.${q}.${i}`,k=en(s,z,l);return `<div class="pzSh ${q}" data-ps="${l}" role="button" tabindex="0" aria-label="${q=='a'?'Identificador':'Dato'} ${i+1}">${k?pz(p,s,k,q):''}</div>`}).join('')}</div>`).join('')}</div></div>
 ${h?`<div class="pzFn"><b>${h=='era'?'Así era':s.r[z]==2?'¡A la primera!':'¡Leída!'}</b><span>${h=='era'?'La próxima, seguro':s.r[z]?`${s.r[z]} punto${s.r[z]>1?'s':''} más`:'Sin puntos, pero leída'}</span></div>`:`<div class="pzHx">${H('a')}${H('d')}</div>${s.bl[z]>0?'<p class="pzNl">La pistola no la lee. Repasad la ficha.</p>':R.boton('esc:'+z,pistola+'<b>Escanear</b>',0,'esc'+(llena(p,s,z)?'':' no'))}`}`}}};
R.tipo('montaje',{...R.enPizarra(D),
 /* tocar una pieza la pone en el primer hueco libre; tocarla puesta la devuelve */
 toque:(p,s,id)=>{const [r,z,q]=id.split('.');if(s.E[z][id])return 'casa';for(let i=0;i<filas(p,s);i++)if(!en(s,z,`${z}.${q}.${i}`))return `${z}.${q}.${i}`;return null},
 pon:(p,s,id,l)=>{const [r,z,q]=id.split('.');if(s.fase!='juego'||s.h[z]!=null||s.bl[z]>0)return 'Ahora no';if(l=='casa'){delete s.E[z][id];return}const [z2,q2]=l.split('.');if(z2!=z)return 'Cada equipo, con sus piezas';if(q2!=q)return q=='a'?'El paréntesis va delante':'El dato va detrás del paréntesis';R.cambia(s.E[z],id,l)},
 sol:p=>{const s={q:[0,1,2],n:3,pr:'no',ron:p.rondas.length-1,pt:[0,0,0],pa:[0,0,0],r:[0,0,0],t:0};D.empieza(p,s);R.zonas(s).forEach(z=>{resuelve(p,s,z);s.h[z]='era'});s.fase='ver';s.acaba=1;return s},
 revisa:p=>{const m=[];if(!p.rondas?.length)return['faltan las rondas'];p.rondas.forEach((Q,r)=>{const n=`ronda ${r+1}`;if(Q.pales?.length!=4){m.push(`${n}: hacen falta cuatro palés`);return}if(Q.pide.length<2||Q.pide.length>3)m.push(`${n}: se piden dos o tres datos`);if(!(Q.seg>0))m.push(`${n}: falta seg`);
  Q.pales.forEach((c,z)=>{for(const k of [17,11])if(!/^\d{6}$/.test(c[k]||''))m.push(`${n}: ${c.t}, el (${k}) se escribe AAMMDD`);for(const k of Q.pide)if(!c[k])m.push(`${n}: ${c.t}, falta el (${k})`);const V=piezas(p,{ron:r},z).d;if(new Set(V).size<V.length)m.push(`${n}: ${c.t}, dos piezas llevan el mismo dato`)});
  if(new Set(Q.pales.map(c=>c[17])).size<4)m.push(`${n}: cada palé, con su caducidad`)});return m}});
})();
