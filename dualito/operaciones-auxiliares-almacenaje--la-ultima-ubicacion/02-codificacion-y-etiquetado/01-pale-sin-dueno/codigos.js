/* Dualito · códigos de barras de verdad, dibujados a partir de su número (se pueden leer con un lector).
   CODIGO.svg('gs1','(00)384…(37)48') · CODIGO.svg('ean13','8412345678905') · CODIGO.svg('itf14','18412345678902')
   Así un caso nuevo no necesita imágenes de códigos: basta con escribir el número. */
(()=>{
const L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'],
 R=L.map(x=>x.replace(/./g,c=>1-c)),G=R.map(x=>[...x].reverse().join('')),PAR=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
const ean13=n=>{const p=PAR[+n[0]];let s='101';for(let i=1;i<7;i++)s+=(p[i-1]=='L'?L:G)[+n[i]];s+='01010';for(let i=7;i<13;i++)s+=R[+n[i]];return s+'101'};
const I5=['nnwwn','wnnnw','nwnnw','wwnnn','nnwnw','wnwnn','nwwnn','nnnww','wnnwn','nwnwn'];
const itf14=n=>{let s='1010';for(let i=0;i<14;i+=2){const a=I5[+n[i]],b=I5[+n[i+1]];for(let j=0;j<5;j++)s+='1'.repeat(a[j]=='w'?3:1)+'0'.repeat(b[j]=='w'?3:1)}return s+'11101'};
const C128='212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');
/* longitud fija: no necesitan separador detrás */
const FIJO=/^(00|01|02|11|12|13|15|16|17|20)$/;
function gs1(t){const seg=[...t.replace(/\s/g,'').matchAll(/\((\d+)\)([^()]*)/g)].map(m=>[m[1],m[2]]);let d='';seg.forEach(([a,v],i)=>{d+=a+v+(FIJO.test(a)||i==seg.length-1?'':'\x1d')});
 const cod=[];let set=null;const pon=x=>{if(set==x)return;cod.push(set?{B:100,C:99}[x]:{B:104,C:105}[x]);const ini=!set;set=x;if(ini)cod.push(102)};
 for(let i=0;i<d.length;){const run=/^\d*/.exec(d.slice(i))[0].length;if(d[i]=='\x1d'){cod.push(102);i++;continue}
  if(run>=4||set=='C'&&run>=2||!set&&run>=2){if(set!='C'&&run%2){pon('B');cod.push(d.charCodeAt(i)-32);i++}pon('C');while(/^\d\d/.test(d.slice(i))){cod.push(+d.slice(i,i+2));i+=2}}
  else{pon('B');cod.push(d.charCodeAt(i)-32);i++}}
 const s=cod.reduce((a,c,i)=>a+c*(i||1),0)%103;return [...cod,s,106].map(c=>{let o='';[...C128[c]].forEach((w,i)=>o+=(i%2?'0':'1').repeat(+w));return o}).join('')}
const M={ean13,itf14,gs1},hecho={};
function svg(tipo,num){const k=tipo+num;if(hecho[k])return hecho[k];const b=M[tipo](String(num).replace(tipo=='gs1'?/\s/g:/\D/g,'')),caja=tipo=='itf14',q=10,o=caja?q+4:q*.4,W=b.length+2*o,y0=caja?5:0,H=70;let p='';
 for(const m of b.matchAll(/1+/g))p+=`M${(o+m.index).toFixed(1)} ${y0}h${m[0].length}v${H-2*y0}h-${m[0].length}z`;
 return hecho[k]=`<svg class="c-${tipo}" viewBox="0 0 ${W.toFixed(1)} ${H}" preserveAspectRatio="none" shape-rendering="crispEdges" role="img" aria-label="Código de barras"><path d="${p}"/>${caja?`<path d="M0 0H${W}V${H}H0zM4 5V${H-5}H${W-4}V5z" fill-rule="evenodd"/>`:''}</svg>`}
/* dígito de control GS1 (EAN-13, ITF-14 y SSCC) */
const control=n=>(10-[...n].reverse().reduce((s,c,i)=>s+c*(i%2?1:3),0)%10)%10;
window.CODIGO={svg,control,hay:t=>!!M[t]};
})();
