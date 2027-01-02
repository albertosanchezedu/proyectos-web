/* camino · girar tramos hasta que la caja llegue a su destino. Se entra por la izquierda y se sale por la derecha.
   {tipo:'camino', mapa:['ILLI','LI#L','LLIL'], giro:['1020','30.1','0213'], entra:0, sale:2, pasa:[[1,0]], de:'cinta', desde:'Camión', hasta:'Muelle 4'}
   mapa: I, tramo recto; L, curva; #, nada que girar. giro: cuántos cuartos de vuelta lleva cada tramo al empezar.
   entra y sale: en qué fila, contando desde 0. pasa: tramos por los que hay que pasar antes de salir. de: 'cinta' (por defecto) o 'calle'.
   Solo cuenta el recorrido: los tramos que sobran pueden quedar de cualquier manera. */
(()=>{const R=window.RETOS,e=R.esc,DF=[-1,0,1,0],DC=[0,1,0,-1];/* 0 arriba, 1 derecha, 2 abajo, 3 izquierda */
const F=p=>p.mapa.length,C=p=>p.mapa[0].length,K=(f,c)=>f+','+c,abre=(t,g)=>t=='I'?(g%2?[0,2]:[1,3]):t=='L'?[g%4,(g+1)%4]:[];
/* por dónde va la caja con los tramos como están */
const sigue=(p,g)=>{let f=p.entra,c=0,d=1;const v=[];for(;;){if(f<0||c<0||f>=F(p)||c>=C(p))return{v,sale:c==C(p)&&f==p.sale};const a=abre(p.mapa[f][c],g[K(f,c)]),de=(d+2)%4;if(!a.includes(de)||v.includes(K(f,c)))return{v,sale:false};v.push(K(f,c));d=a.find(x=>x!=de);f+=DF[d];c+=DC[d]}};
const todos=p=>{const S=[];const ve=(f,c,d,v,g)=>{if(S.length>60)return;if(c==C(p)&&f==p.sale){S.push({v:[...v],g:{...g}});return}if(f<0||c<0||f>=F(p)||c>=C(p)||v.includes(K(f,c)))return;const t=p.mapa[f][c],de=(d+2)%4;v.push(K(f,c));for(const q of t=='I'?[de%2?0:1]:t=='L'?[0,1,2,3]:[]){const a=abre(t,q);if(!a.includes(de))continue;const s=a.find(x=>x!=de);g[K(f,c)]=q;ve(f+DF[s],c+DC[s],s,v,g);delete g[K(f,c)]}v.pop()};ve(p.entra,0,1,[],{});return S};
const pasa=(p,v)=>(p.pasa||[]).every(([f,c])=>v.includes(K(f,c))),sols=p=>todos(p).filter(x=>pasa(p,x.v));
const ini=p=>{const g={};p.mapa.forEach((r,f)=>[...r].forEach((t,c)=>{if(t!='#')g[K(f,c)]=+(p.giro?.[f]?.[c])||0}));return g};
const TR={I:'M0 30H60',L:'M30 0V12A18 18 0 0 0 48 30H60'};
const flecha=(t,c)=>`<span class="pzCm ${c}"><b>${e(t)}</b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span>`;
const tab=(p,s,vivo)=>{const r=sigue(p,s.g);return `<div class="pzCam ${p.de=='calle'?'deCal':'deCin'}" style="--c:${C(p)};--f:${F(p)};--en:${p.entra};--sa:${p.sale}">${flecha(p.desde||'Entrada','en')}<div class="pzCg">${p.mapa.map((fi,f)=>[...fi].map((t,c)=>{const k=K(f,c),on=r.v.includes(k),pa=(p.pasa||[]).some(([a,b])=>a==f&&b==c);if(t=='#')return '<i class="no"></i>';return `<div class="${on?'on':''}${pa?' pa':''}" ${vivo?`data-pa="${k}" role="button" tabindex="0" aria-label="Tramo ${f+1}-${c+1}${on?', conectado':''}${pa?', hay que pasar por aquí':''}"`:''}><svg viewBox="0 0 60 60" style="rotate:${90*s.g[k]}deg" aria-hidden="true"><path class="a" d="${TR[t]}"/><path class="b" d="${TR[t]}"/><path class="l" d="${TR[t]}"/></svg>${pa?'<span class="pzCaja"></span>':''}</div>`}).join('')).join('')}</div>${flecha(p.hasta||'Salida','sa'+(r.sale?' ya':''))}</div>`};
R.tipo('camino',{ayuda:'Toca un tramo para girarlo',nuevo:p=>({g:ini(p)}),
 pinta:(p,s)=>tab(p,s,1),toca:(p,s,k)=>{s.g[k]=(s.g[k]+1)%4;s.u=k},
 tras:(caja,p,s)=>{if(!s.u)return;const t=caja.querySelector(`[data-pa="${s.u}"] svg`);delete s.u;t&&t.animate([{transform:'rotate(-90deg)'},{transform:'none'}],{duration:220,easing:'cubic-bezier(.3,1.3,.5,1)'})},
 hecha:(p,s)=>sigue(p,s.g).sale,bien:(p,s)=>{const r=sigue(p,s.g);return r.sale&&pasa(p,r.v)},soluciones:sols,sol:p=>({g:{...ini(p),...sols(p)[0]?.g}}),
 revisa:p=>{const m=[];if(new Set(p.mapa.map(r=>r.length)).size>1)return['todas las filas del mapa miden lo mismo'];if(F(p)>5||C(p)>6)m.push('caben 5 filas y 6 columnas');if(/[^IL#]/.test(p.mapa.join('')))m.push('el mapa solo lleva I, L y #');(p.pasa||[]).forEach(([f,c])=>{if(!'IL'.includes(p.mapa[f]?.[c]||'-'))m.push(`no se puede pasar por ${f},${c}`)});if(sigue(p,ini(p)).sale)m.push('empieza ya resuelto');if(p.pasa&&todos(p).length==1)m.push('aviso: las cajas que hay que recoger no hacen falta para resolverlo');return m}});
})();
