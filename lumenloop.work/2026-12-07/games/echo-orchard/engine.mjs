export const SIZE=9;
export const LEVELS=[
  {name:'First clearing',flowers:[[4,1],[1,3],[7,3],[3,4],[6,5]],thorns:[[4,3]]},
  {name:'Bent row',flowers:[[2,4],[6,2],[5,3],[3,4],[8,2]],thorns:[[1,2]]}
];
export const FLOWERS=LEVELS[0].flowers;
export const THORNS=LEVELS[0].thorns;
export function arrivals(bells,[x,y]){return bells.map(b=>b.delay+Math.abs(x-b.x)+Math.abs(y-b.y));}
export function concordance(bells,point){const times=arrivals(bells,point),counts=new Map();for(const time of times)counts.set(time,(counts.get(time)||0)+1);return Math.max(0,...counts.values());}
export function judge(bells,level=LEVELS[0]){const flowers=level.flowers.map(point=>({point,count:concordance(bells,point)})),thorns=level.thorns.map(point=>({point,count:concordance(bells,point)})),bloomed=flowers.filter(x=>x.count===2).length,cracked=thorns.some(x=>x.count===3);return{flowers,thorns,bloomed,cracked,won:bells.length===3&&bloomed===level.flowers.length&&!cracked};}
