/* El sonido del texto al hablar (Alberto, 2-1-2027): un toque limpio y corto que se repite mientras sale la frase, siempre a la misma altura para cada personaje.
   Decisiones y medidas en docs/motor/VOCES_DEL_TEXTO.md. Todo se genera aquí: no hay archivos de audio.
   Alturas en Hz. No son notas a propósito: entre todos no pueden parecer una escala. Las de los auxiliares van en su ficha (gente.tono); sin ficha, la de VECINO */
(()=>{
const TONO={alb:[582],dua:[770,802],ait:[852]},VECINO=[650],VOL=.5;
const PORSEG=60; /* letras por segundo: el texto de los diálogos va a esta velocidad aunque no haya sonido. Quien habla más despacio lo lleva en su ficha (gente.ritmo) */
const ficha=q=>(window.CASO&&window.CASO.gente||{})[q]||{},/* con «grita», la frase que lleva una exclamación va a esa otra velocidad */ritmo=(q,t)=>{const g=ficha(q);return g.grita&&/[¡!]/.test(t||'')?g.grita:g.ritmo||PORSEG};
let c=null,sal=null,va=null;
const abre=()=>{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!c){c=new A();sal=c.createGain();sal.gain.value=VOL;sal.connect(c.destination)}if(c.state!='running')c.resume().catch(()=>{})};
/* los navegadores no dejan sonar nada hasta el primer toque */
for(const e of['pointerdown','keydown','touchend'])document.addEventListener(e,abre,{capture:true,passive:true});
/* volumen que iguala lo fuerte que el oído percibe cada altura (curva A) */
const pesoA=f=>{const q=f*f;return 1.2589*(12194**2*q*q)/((q+20.6**2)*Math.sqrt((q+107.7**2)*(q+737.9**2))*(q+12194**2))};
function toque(g,t,f){const d=.03,v=.2/pesoA(f),o=c.createOscillator(),e=c.createGain();o.frequency.value=f;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.003);e.gain.setValueAtTime(v,t+d*.45);e.gain.linearRampToValueAtTime(0,t+d);o.connect(e).connect(g);o.start(t);o.stop(t+d+.01)}
/* un toque cada cuatro o cinco letras, siempre al salir una letra: nunca en un espacio ni en un signo */
function plan(t,T){const out=[];let ult=-9;for(let i=0;i<t.length;i++){if(!/[\p{L}\p{N}]/u.test(t[i])||i-ult<(/[aeiouáéíóú]/i.test(t[i])?4:5))continue;out.push({i,f:T[T.length>1&&(t.charCodeAt(i)*31+i*17)%7>3?1:0]});ult=i}return out}
function calla(){if(!va)return;const g=va.g;va=null;g.gain.setTargetAtTime(0,c.currentTime,.004);setTimeout(()=>g.disconnect(),120)}
/* quien: la clave del personaje. Con las tres pantallas a la vista llega tres veces la misma frase y suena una */
function habla(quien,t){if(!quien||quien=='nar')return;if(va&&va.t==t&&performance.now()-va.en<120)return;calla();if(!c||c.state!='running'||document.hidden)return;
 const T=TONO[quien]||[].concat(ficha(quien).tono||VECINO),R=ritmo(quien,t),s=c.createGain(),z=c.currentTime+.01;s.connect(sal);va={t,g:s,en:performance.now()};for(const x of plan(t,T))toque(s,z+x.i/R,x.f)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)calla()});
window.VOZ={ritmo,plan,habla,calla};
})();
