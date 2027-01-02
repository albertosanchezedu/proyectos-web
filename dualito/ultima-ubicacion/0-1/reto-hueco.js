/* hueco · deducir la numeración de una estantería con pocos carteles y dejar la caja en su sitio.
   {tipo:'hueco', titulo:'Pasillo B', pre:'B-', columnas:['12','10',…], niveles:['04','03',…] (de arriba abajo), carteles:['08-04',…], libres:['10-03',…], etiqueta:'B-1?-03', pieza:'Gorras'}
   mapa:[['20','19',…],…] en vez de columnas y niveles: el número de cada hueco, tal como se ven, para numeraciones raras (en serpiente).
   va:'11' en vez de etiqueta: el hueco se deduce de otra parte; nota:'…' es lo que se lee.
   La cifra que falta es «?». Vale el único hueco libre que encaja con lo que se lee. */
(()=>{const R=window.RETOS,e=R.esc;
const C39={0:'000110100',1:'100100001',2:'001100001',3:'101100000',4:'000110001',5:'100110000',6:'001110000',7:'000100101',8:'100100100',9:'001100100',A:'100001001',B:'001001001',C:'101001000',D:'000011001',E:'100011000',F:'001011000','-':'010000101','*':'010010100'};
/* Code 39 de verdad. Donde falta la cifra no hay barras: no se puede leer con el móvil */
const barras=t=>{let x=0,h='';for(const c of `*${t}*`){const b=C39[c];if(!b){x+=16;continue}[...b].forEach((w,i)=>{const a=w=='1'?2.6:1;if(i%2==0)h+=`<rect x="${x.toFixed(1)}" width="${a}" height="40"/>`;x+=a});x+=1}return `<svg viewBox="0 0 ${x.toFixed(1)} 40" preserveAspectRatio="none" aria-hidden="true">${h}</svg>`};
const filas=p=>p.mapa||p.niveles.map(n=>p.columnas.map(c=>c+'-'+n));
const etq=p=>{if(p.va)return p.nota?`<div class="pzEt pzNt">${e(p.nota)}</div>`:'';const [a,b]=p.etiqueta.split('?');return `<div class="pzEt"><div class="pzCb">${barras(p.etiqueta)}</div><b>*${e(a)}${b==null?'':`<i role="img" aria-label="cifra rota"></i>${e(b)}`}*</b></div>`};
const caja=(p,m)=>`<div class="pzCaja pzMd1" data-pz="caja" data-peso=".5" role="button" tabindex="0" aria-label="Caja: ${e(p.pieza)}"></div>${m?'':`<b class="pzNb">${e(p.pieza)}</b>`}`;
const sols=p=>{if(p.va)return p.libres.filter(x=>x==p.va);const re=new RegExp('^'+p.etiqueta.slice((p.pre||'').length).replace('?','\\d')+'$');return p.libres.filter(x=>re.test(x))};
R.tipo('hueco',{ayuda:'Arrastra la caja a su hueco',nuevo:()=>({en:null}),unica:()=>'caja',dibujo:etq,
 pinta:(p,s,o)=>`<div class="pzHu"><div class="pzLa">${etq(p)}<div class="pzCasa" data-ps="casa">${s.en?'':caja(p)}</div></div><div class="pzPa"><small>${e(p.titulo||'')}</small><div class="pzRa" style="--c:${filas(p)[0].length}">${filas(p).map(f=>f.map(k=>{const l=p.libres.includes(k),t=p.carteles.includes(k);return `<div class="pzHo${l?' li':''}" ${l?`data-ps="${k}" role="button" tabindex="0" aria-label="Hueco libre"`:''}>${s.en==k?caja(p,1):l?'':'<span class="pzCaja oc"></span>'}<em class="${t?'si':''}">${t?e((p.pre||'')+k):''}</em></div>`}).join('')).join('')}</div></div></div>`,
 pon:(p,s,z,l)=>{s.en=l=='casa'?null:l},hecha:(p,s)=>!!s.en,bien:(p,s)=>s.en==sols(p)[0],soluciones:sols,sol:p=>({en:sols(p)[0]}),
 revisa:p=>{const m=[],hay=k=>filas(p).flat().includes(k);[...p.libres,...p.carteles].forEach(k=>{if(!hay(k))m.push(`«${k}» no está en la estantería`)});if(p.carteles.length<2)m.push('con menos de dos carteles no se puede deducir la numeración');if(!p.va&&(p.etiqueta.match(/\?/g)||[]).length>1)m.push('la etiqueta solo puede tener una cifra rota');return m}});
})();
