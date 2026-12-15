export const N=5, SOURCE=2, GARDENS=[20,24], BUDGET=4;
export const LEVELS=[
 {title:'1 · The dividing ridge',budget:4,heights:Array.from({length:25},(_,i)=>[8,6,4,3,0][Math.floor(i/5)]),brief:'A flat foot of the hill catches everything. Give each garden six drops.'},
 {title:'2 · The hollow heart',budget:2,heights:[8,8,8,8,8,7,6,7,6,7,5,4,6,4,5,2,3,2,3,2,0,1,3,1,0],brief:'Some rain already reaches the gardens. Two height units remain yours to change. Where should the stream divide?'}
];
export const terrain=(level=0)=>[...LEVELS[level].heights];
export function neighbors(i){return [i%5?i-1:-1,i%5<4?i+1:-1,i>=5?i-5:-1,i<20?i+5:-1].filter(x=>x>=0)}
export function outlets(h,i){const ns=neighbors(i),low=Math.min(...ns.map(j=>h[j]));return low<h[i]?ns.filter(j=>h[j]===low):[]}
export const cost=(h,level=0)=>h.reduce((s,v,i)=>s+Math.abs(v-LEVELS[level].heights[i]),0);
export function edit(h,i,d,level=0){const next=[...h];if(i===SOURCE||GARDENS.includes(i))return h;next[i]+=d;return next[i]>=0&&next[i]<=9&&cost(next,level)<=LEVELS[level].budget?next:h}
export function start(){const water=Array(25).fill(0);water[SOURCE]=12;return {water,drunk:[0,0],tick:0,done:false,flows:[]}}
export function step(h,s){if(s.done)return s;const water=Array(25).fill(0),drunk=[...s.drunk],flows=[];let moved=0;
 for(let i=0;i<25;i++){let w=s.water[i];const g=GARDENS.indexOf(i);if(g>=0){const take=Math.min(w,6-drunk[g]);drunk[g]+=take;w-=take}const ns=outlets(h,i);if(ns.length&&w>0){for(const j of ns){water[j]+=w/ns.length;flows.push([i,j,w/ns.length])}moved+=w}else water[i]+=w}
 return {water,drunk,tick:s.tick+1,done:moved<1e-9,flows};}
export function run(h){let s=start();for(let i=0;i<100&&!s.done;i++)s=step(h,s);return s}
