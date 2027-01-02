/* hoja · una hoja de cálculo pequeña. Se toca una fila y se escribe un número que hay que calcular.
   {tipo:'hoja', titulo:'Stock de la tienda', cab:['Producto','Quedan',…], filas:[['Sudaderas',64,…],…], pide:'Su punto de pedido', cuenta:'D*E+F', cumple:'B+C<=cuenta'}
   cumple admite + - * / % < > = & |: cumple:'(10-cuenta%10)%10==9' busca la fila cuyo dígito de control es 9.
   Las letras son las columnas, como en una hoja de cálculo. Al cambiar los datos, la solución se calcula sola. */
(()=>{const R=window.RETOS,e=R.esc;
const calc=(f,x,cuenta)=>{const t=f.replace(/cuenta/g,`(${cuenta})`).replace(/\b[A-H]\b/g,l=>`(${+x[l.charCodeAt(0)-65]})`);if(!/^[\d\s()+\-*/%.<>=!&|]+$/.test(t))throw new Error('fórmula no válida: '+f);return Function('return '+t)()};
const num=(p,i)=>calc(p.cuenta,p.filas[i]),sols=p=>p.filas.map((x,i)=>i).filter(i=>calc(p.cumple,p.filas[i],num(p,i)));
const tabla=(p,s,todo)=>`<div class="pzXl"><div class="pzXt">${e(p.titulo)}</div><table><thead>${todo?`<tr class="le"><th></th>${p.cab.map((x,i)=>`<th>${'ABCDEFGH'[i]}</th>`).join('')}</tr>`:''}<tr><th>1</th>${p.cab.slice(0,todo?9:2).map(x=>`<th>${e(x)}</th>`).join('')}</tr></thead><tbody>${p.filas.map((f,i)=>`<tr ${todo?`data-pa="${i}" role="button" tabindex="0" aria-pressed="${s.f===i}"`:''} class="${todo&&s.f===i?'sel':''}"><td>${i+2}</td>${f.slice(0,todo?9:2).map(x=>`<td>${e(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
R.tipo('hoja',{ayuda:'Toca una fila y escribe el número',nuevo:()=>({f:null,n:''}),dibujo:p=>tabla(p,{},0),
 pinta:(p,s)=>`<div class="pzHj">${tabla(p,s,1)}<label class="pzRe"><span>${e(p.pide)}</span><input class="pzIn" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="4" value="${e(s.n)}" placeholder="–––"></label></div>`,
 toca:(p,s,a)=>{s.f=+a},escribe:(p,s,v)=>{s.n=v},hecha:(p,s)=>s.f!=null&&s.n!=='',bien:(p,s)=>s.f==sols(p)[0]&&+s.n==num(p,s.f),soluciones:sols,sol:p=>({f:sols(p)[0],n:String(num(p,sols(p)[0]))}),
 revisa:p=>{const m=[];if(p.cab.length>6)m.push('en el móvil caben 6 columnas');p.filas.forEach(f=>{if(f.length!=p.cab.length)m.push(`la fila «${f[0]}» no tiene ${p.cab.length} datos`)});return m}});
})();
