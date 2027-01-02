/* balanza · encontrar la caja distinta con pocas pesadas. Solo ingenio: no hay que saber nada.
   {tipo:'balanza', cajas:['A','B','C'], ok:'B', pesa:'menos', pesadas:1, pide:'La vacía'}
   ok: la distinta; pesa: 'mas' o 'menos' que las otras. Las demás pesan lo mismo. pide: el rótulo del sitio donde se deja la respuesta. */
(()=>{const R=window.RETOS,e=R.esc,L=(s,l)=>Object.keys(s.en).filter(k=>s.en[k]==l);
const mide=(p,s)=>{const [a,b]=[L(s,'I'),L(s,'D')].map(q=>q.length*10+(q.includes(p.ok)?p.pesa=='mas'?1:-1:0));return Math.sign(a-b)};
const bx=t=>`<div class="pzCaja ta" data-pz="${e(t)}" data-peso=".5" role="button" tabindex="0" aria-label="Caja ${e(t)}"><span>${e(t)}</span></div>`;
const di=x=>x[2]?x[2]>0?'>':'<':'=';
R.tipo('balanza',{ayuda:'Pon cajas en los dos platos y pesa',nuevo:p=>({en:{},n:0,h:[],u:null}),
 pinta:(p,s)=>{const q=p.pesadas-s.n,pl=l=>`<div class="pzPt2" data-ps="${l}" role="button" tabindex="0" aria-label="Plato ${l=='I'?'izquierdo':'derecho'}">${L(s,l).map(bx).join('')}</div>`,no=!q||s.u!=null||!L(s,'I').length||!L(s,'D').length;
  return `<div class="pzBz"><div class="pzMo tr" data-ps="casa">${p.cajas.map(t=>`<div class="pzSi">${s.en[t]?'':bx(t)}</div>`).join('')}</div><div class="pzBl" style="--g:${s.u==null?0:-s.u}"><div class="pzBp">${pl('I')}${pl('D')}</div><i class="vg"></i><i class="pi"></i></div><div class="pzBr"><button class="pzOp${no?' dis':''}" data-pa="pesar" ${no?'aria-disabled="true"':''}>${q?`Pesar <small>${q==1?'Queda 1':`Quedan ${q}`}</small>`:'No quedan pesadas'}</button>${s.h.length?`<p class="pzBh">${s.h.map(x=>`<span>${e(x[0])} <b>${di(x)}</b> ${e(x[1])}</span>`).join('')}</p>`:''}<div class="pzEl"><small>${e(p.pide||'La distinta')}</small><div data-ps="E" role="button" tabindex="0" aria-label="${e(p.pide||'La distinta')}">${L(s,'E').map(bx).join('')}</div></div></div></div>`},
 toca:(p,s,a)=>{if(a!='pesar'||s.n>=p.pesadas||s.u!=null||!L(s,'I').length||!L(s,'D').length)return;s.u=mide(p,s);s.n++;s.h.push([L(s,'I').join(' '),L(s,'D').join(' '),s.u]);s.an=1},
 tras:(c,p,s)=>{if(!s.an)return;delete s.an;c.querySelectorAll('.pzBl .vg,.pzBp>div').forEach(x=>x.animate(x.matches('.vg')?[{rotate:'0deg'},{}]:[{translate:'0 0'},{}],{duration:620,easing:'cubic-bezier(.3,1.9,.5,1)'}))},
 pon:(p,s,z,l)=>{const antes=s.en[z];if(l=='casa')delete s.en[z];else{if(l=='E')L(s,'E').forEach(k=>{if(k!=z)delete s.en[k]});else if(L(s,l).filter(k=>k!=z).length>=4)return 'En el plato caben cuatro';s.en[z]=l}if(antes!=l&&[antes,l].some(x=>x=='I'||x=='D'))s.u=null},
 hecha:(p,s)=>L(s,'E').length==1,bien:(p,s)=>s.en[p.ok]=='E',soluciones:p=>3**p.pesadas>=p.cajas.length?[p.ok]:[],sol:p=>({en:{[p.ok]:'E'},n:p.pesadas,h:[],u:null}),
 revisa:p=>{const m=[];if(!p.cajas.includes(p.ok))m.push(`«${p.ok}» no es ninguna de las cajas`);if(!['mas','menos'].includes(p.pesa))m.push("pesa es 'mas' o 'menos'");if(p.cajas.length>9)m.push('caben 9 cajas');if(3**p.pesadas<p.cajas.length)m.push(`con ${p.pesadas} pesada(s) no se puede saber entre ${p.cajas.length} cajas`);if(3**(p.pesadas-1)>=p.cajas.length)m.push('aviso: sobran pesadas');return m}});
})();
