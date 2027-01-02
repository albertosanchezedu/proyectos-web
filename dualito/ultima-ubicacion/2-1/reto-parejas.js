/* parejas · el «reto en equipo». Los ordenadores no se conectan.
   Cuatro páginas: con quién jugáis (sin elegirlo no se pasa), el caso, resolver y el candado.
   Nadie puede resolver por los demás: cada equipo tiene una misión distinta y le falta una hoja que tiene otro. Al marcar su respuesta sale un número,
   y el candado solo se abre con los números de todos. Si uno no trabaja, nadie termina.
   {tipo:'parejas', icoOps:'tienda', ops:['Alcorcón',…], misiones:[{busca:'Vuestro lote es el L2648B', ok:[1,3]},…] (una por equipo: azul, naranja y verde),
    hojas:{A:{t:'Almacén', ico:'caja', sabe:'el lote de cada caja', cab:['Caja','Lote'], filas:[…]},…}, dos:[['A'],['B','C']], tres:[['A'],['B'],['C']]}
   sabe: lo que cuenta la hoja, para acabar la frase «Vosotros tenéis…». Con eso se escriben solas las ayudas de cada equipo.
   dos y tres: qué hojas ve cada equipo. Solos, se ven todas. Iconos: caja, tienda, vuelta, persona, euro, reloj y lista. */
(()=>{const R=window.RETOS,e=R.esc,G=(p,m)=>m=='solos'?[Object.keys(p.hojas)]:p[m||'dos'],COL=R.COL;
const ico=R.ico,panta=R.pantalla,May=R.May;
const une=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1],sabe=(p,g)=>une(g.map(h=>p.hojas[h].sabe||p.hojas[h].t));
const doc=(h,on)=>`<div class="pzDoc${on?' on':''}"><h5>${ico(h.ico)}${e(h.t)}</h5><table><thead><tr>${h.cab.map(x=>`<th>${e(x)}</th>`).join('')}</tr></thead><tbody>${h.filas.map(f=>`<tr>${f.map(x=>`<td>${e(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const bot=R.boton;
/* el código de cada equipo sale de lo que ha marcado. Dos respuestas distintas nunca dan el mismo, y se comprueba en cada pantalla sin conexión */
const cod=(r,g)=>10+((r.reduce((a,i)=>a+(1<<i),0)*37+13+g*23)%89),mis=(p,g)=>p.misiones[g||0],igual=(a,b)=>[...a].sort().join()==[...b].sort().join();
R.tipo('parejas',{ayuda:'Preguntad y marcad la respuesta',...R.enEquipo({cifras:2,limpia:s=>{s.v=0;s.r=[]},codigo:(p,s)=>s.r.length?cod(s.r,s.g||0):null,clave:(p,s,i)=>cod(mis(p,i).ok,i),hecha:(p,s)=>s.r.length>0}),
 /* 2 · el caso, y quién sabe qué */
 encargo:(p,s)=>{if(!s||!s.m||s.g==null)return `<div class="pzQs"></div>`;const L=G(p,s.m),solo=s.m=='solos',fila=(g,i)=>`<div class="pzQ">${panta(COL[i])}<p><small>${solo?'Tienes':i==s.g?'Vosotros tenéis':`${May(COL[i])} tiene`}</small>${g.map(h=>`<b>${ico(p.hojas[h].ico)}${e(May(p.hojas[h].sabe||p.hojas[h].t))}</b>`).join('')}</p></div>`;
  return `<div class="pzQs">${fila(L[s.g],s.g)}${L.map((g,i)=>i==s.g?'':fila(g,i)).join('')}</div>`},
 /* 3 · resolver */
 pinta:(p,s)=>{const L=G(p,s.m),g=L[s.g||0]||[],v=Math.min(s.v,g.length-1),c=s.m=='solos'?'':COL[s.g||0];return `<div class="pzPj"><p class="pzMs1">${c?panta(c):''}<b>${e(mis(p,s.g).busca)}</b></p>${g.length>1?`<div class="pzSe">${g.map((h,i)=>bot('v:'+i,e(p.hojas[h].t),v==i)).join('')}</div>`:''}<div class="pzDs n${g.length}">${g.map((h,i)=>doc(p.hojas[h],v==i)).join('')}</div>${s.m=='solos'?'':`<div class="pzPg">${L.map((o,i)=>i==(s.g||0)?'':`<p>${panta(COL[i])}<span>Preguntad a <b>${COL[i]}</b> ${e(sabe(p,o))}.</span></p>`).join('')}</div>`}<div class="pzRs"><h5>${e(p.q)}</h5><div class="pzOs">${p.ops.map((t,i)=>bot('r:'+i,(p.icoOps?ico(p.icoOps):'')+`<b>${e(t)}</b>`,s.r.includes(i))).join('')}</div></div></div>`},
 pulsa:(p,s,q,x)=>{if(q=='v')s.v=+x;else s.r=s.r.includes(+x)?s.r.filter(y=>y!=x):[...s.r,+x]},
 bien:(p,s)=>igual(s.r,mis(p,s.g).ok),soluciones:p=>[1],sol:p=>({m:'solos',g:0,v:0,r:[...p.misiones[0].ok],k:{}}),
 revisa:p=>{const m=[],nE=Math.max(p.dos?.length||0,p.tres?.length||0);if((p.misiones||[]).length<nE)m.push(`hacen falta ${nE} misiones, una por equipo`);(p.misiones||[]).forEach((x,i)=>{if(!x.busca)m.push(`a la misión ${i+1} le falta «busca»`);if(!x.ok?.length||x.ok.some(j=>!p.ops[j]))m.push(`la respuesta de la misión ${i+1} no está entre las opciones`);if(p.misiones.some((y,j)=>j<i&&igual(x.ok||[],y.ok||[])))m.push(`dos misiones tienen la misma respuesta: un equipo podría copiar a otro`)});if(!p.dos)m.push('falta «dos»: qué hojas ve cada equipo');['dos','tres'].forEach(k=>{if(p[k]&&Object.keys(p.hojas).some(h=>!p[k].flat().includes(h)))m.push(`en «${k}» falta repartir alguna hoja`)});Object.values(p.hojas).forEach(h=>{if(!h.sabe)m.push(`a la hoja «${h.t}» le falta «sabe» (acaba la frase «Vosotros tenéis…»)`)});if(p.ops.length>4)m.push('caben 4 opciones');return m}});
})();
