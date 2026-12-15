export const TAU=Math.PI*2;
export function wrap(n){return ((n%TAU)+TAU)%TAU;}
export function makeChoir(count=7){
 return Array.from({length:count},(_,i)=>({phase:i/count*TAU,rate:.72+(i%3)*.045,pulse:0}));
}
export function step(voices,dt,coupling=.34){
 const phases=voices.map(v=>v.phase);
 return voices.map((v,i)=>{
  const left=phases[(i-1+voices.length)%voices.length],right=phases[(i+1)%voices.length];
  const pull=(Math.sin(left-v.phase)+Math.sin(right-v.phase))*coupling;
  const raw=v.phase+(v.rate+pull)*dt,wrapped=wrap(raw);
  return {...v,phase:wrapped,pulse:raw>=TAU?1:Math.max(0,v.pulse-dt*1.8)};
 });
}
export function pluck(voices,index,gesture='hush'){return voices.map((v,i)=>i===index?{...v,phase:gesture==='hurry'?wrap(v.phase+Math.PI*.72):0,pulse:1,rate:gesture==='hurry'?Math.min(1.08,v.rate+.09):Math.max(.48,v.rate-.09)}:v);}
export function coherence(voices){
 const x=voices.reduce((s,v)=>s+Math.cos(v.phase),0),y=voices.reduce((s,v)=>s+Math.sin(v.phase),0);
 return Math.hypot(x,y)/voices.length;
}
