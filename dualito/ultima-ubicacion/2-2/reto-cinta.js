/* cinta · reto para la pizarra, todos a una. Una línea de almacén de verdad: la cinta trae las cajas, se para con la sirena, cada equipo revisa UNA cosa y pega su sello, y arranca otra vez.
   Cada equipo es un control: caducidad, lote retirado, pictograma o muelle. La caja que sale de uno entra en el siguiente. Si el tiempo se acaba, la caja se va sin sello.
   Cada sello bueno es un punto para su equipo. La meta es de todos: que las cajas salgan bien. En una ronda se retira otro lote cuando ya había pasado, y lo para quien lo tenga.
   {tipo:'cinta', q:'…', encargo:[…], hoy:'270120', muelles:{28:'Madrid',45:'Toledo',19:'Guadalajara'}, rondas:[{
      seg:20,                              segundos en cada parada
      fuera:'L2611A',                      lote retirado
      aviso:1,                             opcional: a mitad se retira otro lote (lo elige el motor entre los que ya han pasado su control)
      cajas:[{t:'Copas',cad:'270315',lote:'L2611B',cp:'45600',ciu:'Talavera',pic:'fragil'},…cuatro…] }]}
   pic: fragil, lluvia o arriba. Con 2 y 3 equipos hay menos controles, y la etiqueta solo enseña los datos que se controlan. */
(()=>{const R=window.RETOS,e=R.esc,sv=d=>`<svg class="pzI" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PIC={fragil:['Frágil',sv('<path d="M8 22h8M7 10h10M12 15v7M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"/>')],lluvia:['No mojar',sv('<path d="M22 13a10 10 0 0 0-20 0ZM12 13v7a2 2 0 0 0 4 0M12 2v1"/>')],arriba:['Hacia arriba',sv('<path d="M7 18V4M3.5 7.5 7 4l3.5 3.5M17 18V4M13.500 7.500 17 4l3.500 3.500M3 22h18"/>')]};
const SI=sv('<path stroke-width="3.200" d="M5 12.500l4.600 4.600L19 7.500"/>'),NO=sv('<path stroke-width="3.200" d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>');
const PREG={fecha:'¿Ha caducado?',lote:'¿Está retirada?',pic:'¿Qué dibujo lleva?',cp:'¿A qué muelle va?'};
const base=n=>[[],[],[['fecha','cp'],['lote','pic'],['lote','fecha']],[['fecha','lote','cp'],['lote','fecha','pic'],['cp','lote','fecha']],[['fecha','lote','pic','cp']]][n],tareas=(n,r)=>{const B=base(n),L=B[r%B.length];return L.map((_,z)=>L[(z+r)%n])};
const tandas=n=>n==2?2:1,usa=(p,s)=>p.rondas[s.ron].cajas.slice(0,s.n==3?3:4),enZona=(s,z)=>s.tanda*s.n+((z-s.paso)%s.n+s.n)%s.n,cadu=(p,c)=>c.cad<p.hoy;
/* el aviso: un lote bueno de esta tanda que ya ha pasado por el control de lotes */
const cuando=n=>n==4?2:1,avisa=(p,s)=>{const Q=p.rondas[s.ron];if(!Q.aviso||s.av||s.tanda<tandas(s.n)-1||s.paso!=cuando(s.n))return;const L=tareas(s.n,s.ron).indexOf('lote');for(let t=0;t<s.paso;t++){const i=s.tanda*s.n+((L-t)%s.n+s.n)%s.n,c=Q.cajas[i];if(c.lote!=Q.fuera&&!cadu(p,c)){s.av=c.lote;return}}};
const mala=(p,s,c)=>{const T=tareas(s.n,s.ron);return T.includes('fecha')&&cadu(p,c)?'caducada':T.includes('lote')&&(c.lote==p.rondas[s.ron].fuera||c.lote==s.av)?'retirada':''};
/* ¿ha acertado este control? Pararla vale si la caja es mala, la pille quien la pille. Si acaban de avisar de su lote, dejarla pasar no vale */
const acierta=(p,s,c,t,o)=>{if(o==null)return false;const m=mala(p,s,c);if(o=='x')return !!m;if(s.av&&c.lote==s.av)return false;return t=='fecha'?!cadu(p,c):t=='lote'?c.lote!=p.rondas[s.ron].fuera:t=='pic'?o==c.pic:o==c.cp.slice(0,2)};
const porque=(p,s,i)=>{const c=usa(p,s)[i],T=tareas(s.n,s.ron),d=s.D[i]||{},x=Object.values(d).includes('x'),m=mala(p,s,c);
 if(m)return x?'':m=='caducada'?'Estaba caducada':'Su lote estaba retirado';if(x)return 'Era buena, podía salir';if(T.some(t=>d[t]==null))return 'Se fue sin un sello';
 if(T.includes('pic')&&d.pic!=c.pic)return `Le tocaba «${PIC[c.pic][0]}»`;if(T.includes('cp')&&d.cp!=c.cp.slice(0,2))return `Iba a ${p.muelles[c.cp.slice(0,2)]}`;return ''};
const ops=(p,t)=>[...t=='pic'?['fragil','lluvia','arriba']:t=='cp'?Object.keys(p.muelles).sort((a,b)=>p.muelles[b]<p.muelles[a]?1:-1):['si'],'x'];
const dib=(p,t,o)=>o=='x'?NO+'<b>Fuera</b>':o=='si'?SI+'<b>Pasa</b>':t=='pic'?PIC[o][1]+`<b>${PIC[o][0]}</b>`:`<em>${o}</em><b>${e(p.muelles[o])}</b>`;
const sello=(p,s,z,t,o)=>`<div class="pzSto ${o=='x'?'x':o=='si'?'si':''}" data-pz="${s.ron}.${s.tanda}.${s.paso}.${z}.${o}" data-peso=".6" role="button" tabindex="0">${dib(p,t,o)}</div>`;
const lineaE=(t,ti,h)=>`<p class="${t==ti?'mi':''}">${h}</p>`;
const caja=(p,s,z,i)=>{const c=usa(p,s)[i],T=tareas(s.n,s.ron),t=T[z],d=s.D[i]||{},H=T.map((k,w)=>[k,w]).filter(([k,w])=>w!=z&&d[k]!=null),L=T.includes('lote')?`<p class="${t=='lote'||s.av?'mi':''}"><s>Lote (10)</s><b>${e(c.lote)}</b></p>`:'';
 return `<div class="pzCj" data-cj="${i}"><span class="tp"></span><span class="ta"></span><div class="et"><b class="no">${e(c.t)}</b>${T.includes('fecha')?`<p class="${t=='fecha'?'mi':''}"><s>Caduca (17)</s><b>${c.cad}</b></p>`:''}${L}${T.includes('cp')?`<p class="${t=='cp'?'mi':''}"><s>${e(c.ciu)}</s><b>${c.cp}</b></p>`:''}</div><div class="pzHk">${d[t]!=null?sello(p,s,z,t,d[t]):'<span>Vuestro sello, aquí</span>'}</div><span class="se">${H.map(([k,w])=>`<i class="${d[k]=='x'?'x':''}">${R.pantalla(R.col(s,w))}</i>`).join('')}</span></div>`};
const elegido=(s,z)=>(s.D[enZona(s,z)]||{})[tareas(s.n,s.ron)[z]],todos=s=>R.zonas(s).every(z=>elegido(s,z)!=null);
const fecha=a=>`${+a.slice(4)} de ${['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][+a.slice(2,4)-1]} de 20${a.slice(0,2)}`;R.fechaLarga=fecha;
const sirena='<span class="pzSir"><i class="ha"></i><i class="cu"><i></i></i><i class="pi"></i></span>',segs=(p,s)=>p.rondas[s.ron].seg;
/* la cinta arranca: se dan los puntos de esta parada y todas las cajas avanzan un puesto */
const avanza=(p,s)=>{const T=tareas(s.n,s.ron),L=usa(p,s);R.zonas(s).forEach(z=>{if(acierta(p,s,L[enZona(s,z)],T[z],elegido(s,z)))s.r[z]++});s.li=0;s.t=segs(p,s);s.paso++;
 if(s.paso==s.n){s.paso=0;s.tanda++;if(s.tanda==tandas(s.n)){s.tanda--;s.paso=s.n-1;s.bien[s.ron]=L.filter((_,i)=>!porque(p,s,i)).length;s.tot[s.ron]=L.length;R.acabaRonda(p,s);return}}
 const a=s.av;avisa(p,s);s.nu=s.av&&!a?1:0;s.mv=1.7};
const D={modo:'una',c:'ci',segs,tope:(p,s)=>p.rondas.length*(s.n==2?4:s.n),
 pasos:p=>`<div>${SI}<span><b>Pega tu sello</b>Cada equipo revisa una sola cosa</span></div><div>${sirena}<span><b>Atentos a la sirena</b>Cuando gira, la cinta está parada</span></div>`,
 empieza:(p,s)=>{s.D={};s.paso=0;s.tanda=0;s.av=null;s.nu=0;s.li=0;s.mv=0;s.al=0;if(!s.ron){s.bien=[];s.tot=[]}},
 pulsa:()=>{},
 corre:(p,s,dt)=>{if(s.mv>0){s.mv-=dt;if(s.mv<=0){if(s.nu){s.nu=0;s.al=3}return 1}return 0}if(s.al>0){s.al-=dt;return s.al<=0}
  if(todos(s)){s.li=(s.li||0)+dt;if(s.li>=1.2){avanza(p,s);return 1}return 0}s.li=0;if(s.pr!='si')return 0;s.t-=dt;if(s.t<=0){avanza(p,s);return 1}return 0},
 titulo:(p,s)=>{const f=s.acaba,b=f?s.bien.reduce((a,x)=>a+x,0):s.bien[s.ron],t=f?s.tot.reduce((a,x)=>a+x,0):s.tot[s.ron];return b==t?f?'¡Todo ha salido bien!':'¡Todas las cajas, bien!':`${b} de ${t} cajas, bien`},
 banda:(p,s)=>{const T=tareas(s.n,s.ron),Q=p.rondas[s.ron];return `${T.includes('fecha')?`<span class="pzBn"><small>Hoy es</small><b>${fecha(p.hoy)}</b></span>`:''}${T.includes('lote')?`<span class="pzBn rj"><small>${s.av?'Lotes retirados':'Lote retirado'}</small><b>${e(Q.fuera)}${s.av?`<br>${e(s.av)}`:''}</b></span>`:''}`},
 encima:(p,s)=>s.al>0?`<div class="pzAv">${sirena}<b>¡Aviso!</b><span>Se retira también el lote</span><strong>${e(s.av)}</strong><span>¿Quién lo tiene ahora?</span></div>`:'',
 ver:(p,s)=>`<h4>${D.titulo(p,{...s,acaba:0})}</h4><div class="pzMj">${usa(p,s).map((c,i)=>{const m=porque(p,s,i),x=Object.values(s.D[i]||{}).includes('x');return `<div class="${m?'mal':'ok'}"><span class="bx">${m?NO:SI}</span><b>${e(c.t)}</b><small>${m||(x?'Apartada a tiempo':'Ha salido en el camión')}</small></div>`}).join('')}</div>`,
 zona:(p,s,z)=>{const t=tareas(s.n,s.ron)[z],i=enZona(s,z),d=elegido(s,z),va=s.mv>0;return{q:PREG[t],dur:d!=null,c:(va?'va':s.al>0?'al':d!=null?'li':'pa')+' '+t,h:`<div class="pzArc"><span class="ar"></span>${sirena}<div class="pzPx" data-ps="${z}">${caja(p,s,z,i)}</div></div><div class="pzCt"><i class="su"></i><i class="ro"></i></div><div class="pzOx" data-ps="casa">${ops(p,t).map(o=>`<div class="pzHe">${d==o||va?'':sello(p,s,z,t,o)}</div>`).join('')}</div>`}},
 /* cada caja llega desde el puesto anterior; la última sale por la derecha */
 tras:(c,p,s)=>{const y=`${s.ron}.${s.tanda}.${s.paso}`,a=c._cj;c._cj=y;if(!a||a==y||a[0]!=y[0])return;const Z=[...c.querySelectorAll('.pzZo')],w=Z[0].offsetWidth,col=c.closest('.mv')?0:1,o={duration:1500,easing:'cubic-bezier(.5,0,.25,1)'};
  Z.forEach((z,i)=>{const b=z.querySelector('.pzCj');if(!b)return;b.animate([{transform:`translateX(${col?-w-12:-w*.9}px)`,opacity:col?1:0},{transform:'translateX(1.500%) rotate(.4deg)',opacity:1,offset:.88},{transform:'none',opacity:1}],o);if(i==Z.length-1){const f=Z[0].querySelector('.pzCj').cloneNode(true);f.classList.add('fue');f.querySelector('.pzHk').innerHTML='';b.parentElement.appendChild(f);f.animate([{transform:'none',opacity:1},{transform:`translateX(${w}px)`,opacity:0}],{...o,fill:'forwards'}).onfinish=()=>f.remove()}})}};
R.tipo('cinta',{...R.enPizarra(D),
 toque:(p,s,id)=>{const [r,t,k,z,o]=id.split('.');return elegido(s,+z)==o?'casa':z},
 pon:(p,s,id,l)=>{const [r,t,k,z,o]=id.split('.');if(s.fase!='juego'||s.mv>0||s.al>0)return 'La cinta está en marcha';if(l!='casa'&&l!=z)return 'Cada equipo, en su puesto';const i=enZona(s,+z),q=tareas(s.n,s.ron)[z];if(l=='casa')delete (s.D[i]||{})[q];else(s.D[i]=s.D[i]||{})[q]=o;s.li=0},
 sol:p=>{const s={q:[0,1,2,3],n:4,pr:'no',ron:p.rondas.length-1,D:{},paso:cuando(4),tanda:0,av:null,acaba:1,fase:'ver',t:0,r:[0,0,0,0],pt:[0,0,0,0],pa:[0,0,0,0],bien:p.rondas.map(()=>4),tot:p.rondas.map(()=>4)};avisa(p,s);s.paso=3;p.rondas[s.ron].cajas.forEach((c,i)=>{s.D[i]=mala(p,s,c)?{fecha:'si',lote:'x',pic:c.pic,cp:c.cp.slice(0,2)}:{fecha:'si',lote:'si',pic:c.pic,cp:c.cp.slice(0,2)}});return s},
 revisa:p=>{const m=[];if(!p.rondas?.length)return['faltan las rondas'];if(!/^\d{6}$/.test(p.hoy||''))m.push('hoy se escribe AAMMDD');p.rondas.forEach((Q,r)=>{const n=`ronda ${r+1}`;if(!(Q.seg>0))m.push(`${n}: falta seg, los segundos de cada parada`);if(Q.cajas?.length!=4){m.push(`${n}: hacen falta cuatro cajas`);return}
  if(new Set(Q.cajas.map(c=>c.lote)).size<4)m.push(`${n}: cada caja, de un lote distinto`);Q.cajas.forEach(c=>{if(!PIC[c.pic])m.push(`${n}: ${c.t}, pictograma desconocido`);if(!p.muelles[c.cp.slice(0,2)])m.push(`${n}: ${c.t}, ningún muelle para ${c.cp}`);if(c.cad==p.hoy)m.push(`${n}: ${c.t} caduca justo hoy y es discutible`)});
  [2,3,4].forEach(k=>{const s={n:k,ron:r,D:{},paso:cuando(k),tanda:tandas(k)-1,av:null},L=usa(p,s),x=L.filter(c=>mala(p,s,c)).length;if(!x&&!Q.aviso)m.push(`aviso: ${n}, con ${k} equipos no hay ninguna caja que parar`);if(x==L.length)m.push(`${n}: con ${k} equipos no sale ninguna caja`);if(Q.aviso){avisa(p,s);if(!s.av)m.push(`${n}: con ${k} equipos no hay lote para el aviso`)}})});return m}});
})();
