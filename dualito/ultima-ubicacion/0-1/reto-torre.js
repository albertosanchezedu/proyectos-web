/* torre · en un montón de cajas iguales, encontrar las que son. Las etiquetas están manchadas: se descarta con lo que todavía se lee.
   {tipo:'torre', torres:[[['(17)27··30','(10)L2706'],…],…], ok:['(17)270630','(10)L2706'], cuantas:2, doc:'El pedido de Aitana', pide:['Caducan el 30/06/27','Lote L2706']}
   torres: de izquierda a derecha y cada una desde el suelo; cada caja, los renglones de su etiqueta. El punto · es una cifra tapada.
   ok: la etiqueta buena, entera. Vale toda caja que no la contradiga, y tienen que ser justo «cuantas». pide: lo que se lee en el papel de arriba. */
(()=>{const R=window.RETOS,e=R.esc,K=(c,f)=>c+','+f;
const va=(l,ok)=>ok.every((o,i)=>l[i]&&l[i].length==o.length&&[...l[i]].every((x,j)=>x=='·'||x==o[j]));
const buenas=p=>p.torres.flatMap((t,c)=>t.map((l,f)=>va(l,p.ok)?K(c,f):null)).filter(Boolean);
const ren=x=>`<b>${e(x).replace(/·+/g,m=>`<i style="--n:${m.length}"></i>`)}</b>`,lee=x=>x.replace(/·/g,' tapada ');
const dib=(p,s,vivo)=>`<div class="pzTw" style="--c:${p.torres.length}">${p.torres.map((t,c)=>`<div>${t.map((l,f)=>{const k=K(c,f),on=s.en.includes(k);return `<div class="pzCaja${on?' on':''}" ${vivo?`data-pa="${k}" role="button" tabindex="0" aria-pressed="${on}" aria-label="Torre ${c+1}, caja ${f+1} desde el suelo: ${e(l.map(lee).join(', '))}"`:''}><span>${l.map(ren).join('')}</span>${on?'<svg class="ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l5 5 9-11"/></svg>':''}</div>`}).join('')}</div>`).join('')}</div>`;
R.tipo('torre',{ayuda:'Toca las cajas que son',nuevo:()=>({en:[]}),
 pinta:(p,s)=>`<div class="pzTo"><div class="pzTd"><small>${e(p.doc||'Las que buscas')}</small>${p.pide.map(x=>`<b>${e(x)}</b>`).join('')}</div>${dib(p,s,1)}</div>`,
 toca:(p,s,k)=>{if(s.en.includes(k))s.en=s.en.filter(x=>x!=k);else{s.en.push(k);if(s.en.length>(p.cuantas||1))s.en.shift()}},
 hecha:(p,s)=>s.en.length==(p.cuantas||1),bien:(p,s)=>{const b=buenas(p);return s.en.length==b.length&&b.every(k=>s.en.includes(k))},
 soluciones:p=>buenas(p).length==(p.cuantas||1)?[1]:[],sol:p=>({en:buenas(p)}),
 revisa:p=>{const m=[],L=p.torres.flat(),n=buenas(p).length;if(p.torres.length>4)m.push('caben 4 torres');if(p.torres.some(t=>t.length>4))m.push('caben 4 cajas por torre');if(n!=(p.cuantas||1))m.push(`hay ${n} cajas que valen y se piden ${p.cuantas||1}`);if(L.some(l=>l.length!=p.ok.length||l.some((x,i)=>x.length!=p.ok[i].length)))m.push('todas las etiquetas llevan los mismos renglones y las mismas cifras que ok');p.ok.forEach((_,i)=>{if(L.filter(l=>va(l.map((x,j)=>j==i?p.ok[j]:x),p.ok)).length==n)m.push(`aviso: el renglón ${i+1} no hace falta para resolverlo`)});return m}});
})();
