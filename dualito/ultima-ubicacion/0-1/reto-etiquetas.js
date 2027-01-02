/* etiquetas · cajas cerradas con la etiqueta mal puesta. Se sabe lo que pesan y un documento dice cuánto pesa cada producto.
   {tipo:'etiquetas', cajas:[{puesta:'Zapatillas', peso:13},…], tara:1, unidad:'kg', doc:'Albarán', productos:[{t:'Sudaderas', uds:20, g:600},…]}
   juntas:[[0,1,27],[1,2,25],…] en vez de peso: la báscula pesa las cajas de dos en dos. Más difícil: hay que cruzar las pesadas y contar dos cartones.
   Dos reglas: el peso cuadra y ninguna caja lleva lo que ponía su etiqueta. */
(()=>{const R=window.RETOS,e=R.esc,pesa=(p,t)=>{const q=p.productos.find(x=>x.t==t);return q.uds*q.g/1000+(p.tara||0)},un=p=>p.unidad||'kg';
const igual=(a,b)=>Math.abs(a-b)<1e-6,cuadra=(p,o)=>p.juntas?p.juntas.every(([a,b,k])=>igual(pesa(p,o[a])+pesa(p,o[b]),k)):o.every((t,i)=>igual(pesa(p,t),p.cajas[i].peso));
const sols=p=>R.permuta(p.productos.map(x=>x.t)).filter(o=>cuadra(p,o)&&o.every((t,i)=>t!=p.cajas[i].puesta));
const dos=p=>p.juntas?`<div class="pzJu">${p.juntas.map(([a,b,k])=>`<div aria-label="Cajas ${a+1} y ${b+1}: ${k} ${un(p)}"><span><i>${a+1}</i><i>${b+1}</i></span><u></u><b>${k} ${un(p)}</b></div>`).join('')}</div>`:'';
const et=(t)=>`<div class="pzTag" data-pz="${e(t)}" data-peso=".35" role="button" tabindex="0">${e(t)}</div>`;
const caja=(p,c,i,t)=>`<div class="pzBu" ${i==null?'':`data-ps="${i}" role="button" tabindex="0" aria-label="${p.juntas?`Caja ${i+1}`:`Caja de ${c.peso} ${un(p)}`}. No lleva ${e(c.puesta)}"`}><div class="pzCaja gr"><del>${e(c.puesta)}</del><div class="pzPon">${t?et(t):''}</div></div>${p.juntas?`<b class="pzNu">${(i||0)+1}</b>`:`<i class="pzBa"></i><b class="pzKg">${c.peso} ${un(p)}</b>`}</div>`;
R.tipo('etiquetas',{ayuda:'Arrastra cada etiqueta a su caja',nuevo:()=>({en:{}}),dibujo:p=>`<div class="pzUno">${caja(p,p.cajas[0])}</div>`,
 pinta:(p,s)=>{const de=i=>Object.keys(s.en).find(t=>s.en[t]==i),orden=[...p.productos].map(x=>x.t);return `<div class="pzEq"><div class="pzBus" style="--c:${p.cajas.length}">${p.cajas.map((c,i)=>caja(p,c,i,de(i))).join('')}</div>${dos(p)}<div class="pzTags" data-ps="casa">${orden.map(t=>s.en[t]==null?et(t):`<span class="pzTag va">${e(t)}</span>`).join('')}</div><div class="pzDoc"><table><thead><tr><th>${e(p.doc||'Albarán')}</th><th>Unidades</th><th>Pesa cada una</th></tr></thead><tbody>${p.productos.map(x=>`<tr><td>${e(x.t)}</td><td>${x.uds}</td><td>${x.g<1000?x.g+' g':String(x.g/1000).replace('.',',')+' kg'}</td></tr>`).join('')}</tbody></table></div></div>`},
 pon:(p,s,z,l)=>{if(l!='casa'&&p.cajas[l].puesta==z)return `Esa caja ya ponía «${z}», y estaba mal`;const otra=Object.keys(s.en).find(t=>s.en[t]==l&&t!=z),va=s.en[z];R.cambia(s.en,z,l);if(otra!=null&&va!=null&&p.cajas[va].puesta==otra)delete s.en[otra]},
 hecha:(p,s)=>Object.keys(s.en).length==p.cajas.length,bien:(p,s)=>{const o=sols(p)[0];return o.every((t,i)=>s.en[t]==i)},soluciones:sols,sol:p=>({en:Object.fromEntries(sols(p)[0].map((t,i)=>[t,i]))}),
 revisa:p=>{const m=[];if(p.cajas.length!=p.productos.length)m.push('tiene que haber tantas cajas como productos');p.cajas.forEach(c=>{if(!p.productos.some(x=>x.t==c.puesta))m.push(`la etiqueta «${c.puesta}» no es de ningún producto`)});if(p.cajas.length>4)m.push('caben 4 cajas como mucho');
  if(!m.length&&R.permuta(p.productos.map(x=>x.t)).filter(o=>cuadra(p,o)).length<2)m.push('el peso solo ya da la solución: que dos productos pesen lo mismo');return m}});
})();
