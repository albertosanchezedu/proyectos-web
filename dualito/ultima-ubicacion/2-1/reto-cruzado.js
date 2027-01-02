/* cruzado · reto en equipo: cada equipo coloca su estantería, pero la nota que dice cómo va la tiene otro equipo. Hay que dictársela.
   {tipo:'cruzado', q:'¿Cómo va vuestra estantería?', encargo:[…], cosas:{Gorras:'las gorras', Latas:'las latas', …}  (seis: el nombre de la caja y cómo se dice en una frase),
    notas:[ [['medio','Espejo'],['izq','Libros','Zapatillas'],['encima','Gorras','Latas'],…], …]}  una lista por equipo, para SU estantería: azul, naranja y verde
   Reglas: encima (a, justo encima de b), izq (a, justo a la izquierda de b), arriba, abajo, medio y esquina. La frase la escribe el motor, así nunca dice otra cosa que la regla.
   La estantería es de tres huecos por dos alturas. La solución no se escribe: el validador comprueba que hay una y que no sobra ninguna nota.
   tres:0 → no se puede jugar con tres equipos (sobra escribir la tercera lista). */
(()=>{const R=window.RETOS,e=R.esc,COL=R.COL,N=3,May=R.May;
const V={encima:(a,b)=>a+N==b,izq:(a,b)=>b==a+1&&b%N>0,arriba:a=>a<N,abajo:a=>a>=N,medio:a=>a%N==1,esquina:a=>a%N!=1};
const F={encima:(a,b)=>`${May(a)}, justo encima de ${b}.`,izq:(a,b)=>`${May(a)}, justo a la izquierda de ${b}.`,arriba:a=>`${May(a)}, en la balda de arriba.`,abajo:a=>`${May(a)}, en la balda de abajo.`,medio:a=>`${May(a)}, en la columna del medio.`,esquina:a=>`${May(a)}, en una esquina.`};
const T=p=>Object.keys(p.cosas),cumple=(o,L)=>L.every(([r,a,b])=>V[r](o.indexOf(a),o.indexOf(b))),memo=new Map();
const sols=(p,i)=>{const L=p.notas[i],k=JSON.stringify([T(p),L]);if(!memo.has(k))memo.set(k,R.permuta(T(p)).filter(o=>cumple(o,L)));return memo.get(k)};
/* 720 órdenes y 900 códigos: cada orden tiene el suyo. Un fallo nunca da el código bueno */
const cod=(p,o,g)=>{const t=T(p),q=o.map(x=>t.indexOf(x)),n=q.reduce((a,x,i)=>a*(6-i)+q.slice(i+1).filter(y=>y<x).length,0);return 100+(n*379+g*131)%900};
const fila=s=>{const o=[];Object.keys(s.en).forEach(t=>{o[s.en[t]]=t});return o},cuantos=s=>s.m=='tres'?3:2,g=s=>s.g||0;
/* quién tiene mi nota y de quién es la que tengo yo. Con tres, en rueda */
const mia=s=>(g(s)+1)%cuantos(s),suya=s=>(g(s)+cuantos(s)-1)%cuantos(s);
const nota=(p,i,quien,t)=>`<div class="pzDoc pzDi"><h5>${quien==null?R.ico('lista'):R.pantalla(COL[quien])}${t}</h5><ol>${p.notas[i].map(([r,a,b])=>`<li>${e(F[r](p.cosas[a],p.cosas[b]))}</li>`).join('')}</ol></div>`;
const bx=t=>`<div class="pzCaja ta" data-pz="${e(t)}" data-peso=".5" role="button" tabindex="0"><span>${e(t)}</span></div>`;
R.tipo('cruzado',{ayuda:'Arrastrad las cajas a su hueco',...R.enEquipo({cifras:3,limpia:s=>{s.en={}},hecha:(p,s)=>Object.keys(s.en).length==T(p).length,codigo:(p,s)=>Object.keys(s.en).length==T(p).length?cod(p,fila(s),g(s)):null,clave:(p,s,i)=>cod(p,sols(p,i)[0],i)}),
 encargo:(p,s)=>{if(!s||!s.m||s.g==null)return '<div class="pzQs"></div>';const f=(i,a,b)=>`<div class="pzQ">${R.pantalla(COL[i])}<p><small>${a}</small><b>${R.ico('lista')}${b}</b></p></div>`;if(s.m=='solos')return `<div class="pzQs">${f(0,'Tienes','Tu nota')}</div>`;const n=cuantos(s),de=i=>i==s.g?'Vuestra nota':`La nota de ${COL[i]}`;
  return `<div class="pzQs">${[s.g,...[0,1,2].slice(0,n).filter(i=>i!=s.g)].map(i=>f(i,i==s.g?'Vosotros tenéis':`${May(COL[i])} tiene`,de((i+n-1)%n))).join('')}</div>`},
 /* el orden de siempre: el encargo en grande, vuestra hoja, qué pedir y a quién, y la pregunta con las piezas */
 pinta:(p,s)=>{const solo=s.m=='solos',en=i=>Object.keys(s.en).find(t=>s.en[t]==i);return `<div class="pzPj pzCz"><p class="pzMs1">${solo?'':R.pantalla(COL[g(s)])}<b>${solo?'Coloca tus seis cajas':'Colocad vuestras seis cajas'}</b></p><div class="pzCz1">${solo?nota(p,0,null,'Tu nota'):nota(p,suya(s),suya(s),`La nota de ${COL[suya(s)]}. Leédsela`)}${solo?'':`<div class="pzPg"><p>${R.pantalla(COL[mia(s)])}<span>Pedid a <b>${COL[mia(s)]}</b> que os lea la vuestra.</span></p></div>`}</div>
  <div class="pzCz2"><h5>${e(p.q)}</h5><div class="pzRa">${T(p).map((_,i)=>`<div class="pzHo" data-ps="${i}" role="button" tabindex="0" aria-label="Balda de ${i<N?'arriba':'abajo'}, hueco ${i%N+1}">${en(i)?bx(en(i)):''}<em></em></div>`).join('')}</div><div class="pzMo tr" data-ps="casa">${T(p).map(t=>`<div class="pzSi">${s.en[t]==null?bx(t):''}</div>`).join('')}</div></div></div>`},
 pulsa:()=>{},pon:(p,s,z,l)=>{R.cambia(s.en,z,l=='casa'?l:+l)},bien:(p,s)=>{const o=fila(s);return sols(p,g(s))[0].every((t,i)=>o[i]==t)},
 soluciones:p=>[1],sol:p=>({m:'solos',g:0,k:{},en:Object.fromEntries(sols(p,0)[0].map((t,i)=>[t,i]))}),
 revisa:p=>{const m=[];if(T(p).length!=2*N)m.push(`hacen falta ${2*N} cajas`);if((p.notas||[]).length<(p.tres?3:2))m.push('falta la lista de notas de algún equipo');if(p.dos==null)m.push('falta «dos:1»');if(m.length)return m;
  p.notas.forEach((L,i)=>{const mal=L.find(([r,a,b])=>!V[r]||!p.cosas[a]||V[r].length>1&&!p.cosas[b]);if(mal){m.push(`la nota ${JSON.stringify(mal)} del equipo ${COL[i]} no se entiende`);return}const n=sols(p,i).length;if(n!=1)m.push(`las notas del equipo ${COL[i]} dan ${n||'cero'} soluciones y debe haber una`);else L.forEach((_,j)=>{if(R.permuta(T(p)).filter(o=>cumple(o,L.filter((_,q)=>q!=j))).length==1)m.push(`aviso: al equipo ${COL[i]} le sobra la nota ${j+1}`)});if(L.length>5)m.push('caben 5 notas por equipo')});
  if(!m.length&&new Set(p.notas.map((_,i)=>sols(p,i)[0].join())).size<p.notas.length)m.push('dos equipos tienen la misma estantería: uno podría copiar a otro');return m}});
})();
