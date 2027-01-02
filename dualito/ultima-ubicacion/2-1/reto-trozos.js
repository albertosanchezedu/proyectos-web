/* trozos · recomponer un papel roto. Cada pedazo se cambia con otro; los bordes rasgados solo casan con su vecino. No pide saber nada: sirve para empezar.
   {tipo:'trozos', cols:3, filas:2, papel:{t:'Dual & Co.', l:['Calle del Olmo, 4','Antes de las seis'], cod:'gs1', hr:'(00)…', pie:'Urgente'}, mezcla:[4,2,0,5,1,3]}
   papel: un título, unas líneas y, si hace falta, un código. img:'x.webp' en vez de papel, para una foto o un dibujo.
   mezcla: qué pedazo hay al principio en cada hueco, de izquierda a derecha y de arriba abajo. Si falta, se mezcla solo. */
(()=>{const R=window.RETOS,e=R.esc,N=p=>p.cols*p.filas;
const mez=p=>p.mezcla||Array.from({length:N(p)},(_,i)=>i).map((i,_,a)=>a[(i+1+Math.floor(a.length/2))%a.length]).map((x,i,a)=>x==i?a[(i+1)%a.length]:x);
const az=(a,b,c)=>{const x=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5;return x-Math.floor(x)-.5};
/* los dos pedazos que comparten un borde usan el mismo rasgado */
const corte=(p,i)=>{const c=i%p.cols,f=Math.floor(i/p.cols),n=7,A=9,P=[],v=(x,y)=>P.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`),h=(F,C,k)=>F==0||F==p.filas||k==0||k==n?0:az(F,C,k)*A*1.3,w=(F,C,k)=>C==0||C==p.cols||k==0||k==n?0:az(F+50,C,k)*A;
 for(let k=0;k<n;k++)v(100*k/n,h(f,c,k));for(let k=0;k<n;k++)v(100+w(f,c+1,k),100*k/n);for(let k=n;k>0;k--)v(100*k/n,100+h(f+1,c,k));for(let k=n;k>0;k--)v(w(f,c,k),100*k/n);return P.join(',')};
const hoja=p=>p.img?`<img src="img/${e(p.img)}" alt="">`:`<div class="pzTp"><b>${e(p.papel.t||'')}</b>${(p.papel.l||[]).map(t=>`<span>${e(t)}</span>`).join('')}${p.papel.cod&&window.CODIGO?window.CODIGO.svg(p.papel.cod,p.papel.hr):''}${p.papel.pie?`<em>${e(p.papel.pie)}</em>`:''}</div>`;
const uno=(p,i,n)=>`<div class="pzTr" data-pz="${i}" data-peso=".35" role="button" tabindex="0" aria-label="Pedazo ${n+1}"><span style="clip-path:polygon(${corte(p,i)})"><span class="pzTi2" style="left:${-100*(i%p.cols)}%;top:${-100*Math.floor(i/p.cols)}%;width:${100*p.cols}%;height:${100*p.filas}%">${hoja(p)}</span></span></div>`;
R.tipo('trozos',{ayuda:'Arrastra un pedazo sobre otro',nuevo:p=>({en:Object.fromEntries(mez(p).map((x,i)=>[x,i])),m:0}),
 pinta:(p,s)=>`<div class="pzRt" style="--c:${p.cols};--f:${p.filas}">${Array.from({length:N(p)},(_,i)=>{const t=Object.keys(s.en).find(k=>s.en[k]==i);return `<div data-ps="${i}">${t==null?'':uno(p,+t,i)}</div>`}).join('')}</div>`,
 pon:(p,s,z,l)=>{if(l=='casa')return;R.cambia(s.en,z,+l);s.m=1},
 hecha:(p,s)=>!!s.m,bien:(p,s)=>Object.keys(s.en).every(k=>s.en[k]==k),soluciones:()=>[1],sol:p=>({en:Object.fromEntries(mez(p).map((_,i)=>[i,i])),m:1}),
 revisa:p=>{const m=[],z=mez(p);if(!p.cols||!p.filas)return['faltan cols y filas'];if(N(p)>9)m.push('caben 9 pedazos como mucho');if(z.length!=N(p)||new Set(z).size!=N(p)||z.some(x=>x<0||x>=N(p)))m.push('mezcla tiene que llevar cada pedazo una vez');else if(z.every((x,i)=>x==i))m.push('mezcla lo deja ya resuelto');if(!p.img&&!p.papel)m.push('falta papel o img');return m}});
})();
