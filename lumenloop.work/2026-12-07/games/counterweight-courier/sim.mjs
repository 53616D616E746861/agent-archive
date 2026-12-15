export const TOP=4, CAPACITY=2;
const parcel=(id,name,weight,start,goal=null)=>({id,name,weight,start,goal});
export const levels=[
 {title:'A stone for a seed',note:'The seed wants the rooftop. The stone has no appointment.',items:[parcel('seed','Seed',1,'A0','A4'),parcel('stone','Stone',2,'B4')]},
 {title:'A stop along the way',note:'Deliver the tea halfway down. A spare stone waits there, too.',items:[parcel('flour','Flour',3,'A0','A4'),parcel('tea','Tea',2,'B4','B2'),parcel('stone','Stone',2,'B4'),parcel('iron','Iron',2,'B2')]},
 {title:'Something must come down',note:'One delivery up, one down. Not everything heavy is a burden.',items:[parcel('seed','Seed',1,'A0','A4'),parcel('tea','Tea',2,'A2','A0'),parcel('stone','Stone',3,'B4'),parcel('iron','Iron',4,'A4')]},
 {title:'The long way to tea',note:'Flour for the roof. Tea for floor two. The rooftop stone has no destination.',items:[parcel('flour','Flour',2,'A0','A4'),parcel('tea','Tea',3,'B4','B2'),parcel('stone','Stone',4,'A4')]},
 {title:'Room for two',note:'Seed for the middle floor, flour for the roof, tea across the way. Choose what travels together.',items:[parcel('flour','Flour',2,'A0','A4'),parcel('seed','Seed',1,'A0','A2'),parcel('tea','Tea',4,'B4','B2'),parcel('stone','Stone',5,'A4')]}
];
export function initial(level){return {height:0,places:level.items.map(i=>i.start)};}
export function floor(state,side){return side==='A'?state.height:TOP-state.height;}
export function load(level,state,side){return level.items.reduce((n,i,k)=>n+(state.places[k]===side?i.weight:0),0);}
export function delivered(level,state,k){return !!level.items[k].goal&&state.places[k]===level.items[k].goal;}
export function won(level,state){return level.items.every((i,k)=>!i.goal||delivered(level,state,k));}
export function direction(level,state){return Math.sign(load(level,state,'B')-load(level,state,'A'));}
export function moveReason(level,state){const d=direction(level,state);return d===0?'Equal loads. The lifts balance.':state.height+d<0||state.height+d>TOP?'The heavier lift is already at the bottom.':`A ${d>0?'up':'down'}, B ${d>0?'down':'up'} — one floor.`;}
export function actions(level,state){
 const result=[]; const d=direction(level,state);
 if(d&&state.height+d>=0&&state.height+d<=TOP)result.push({type:'move'});
 for(const side of ['A','B'])for(let k=0;k<level.items.length;k++){
  if(state.places[k]===side)result.push({type:'unload',side,k});
  if(state.places[k]===side+floor(state,side)&&state.places.filter(p=>p===side).length<CAPACITY)result.push({type:'load',side,k});
 }
 return result;
}
export function apply(level,state,action){
 if(!actions(level,state).some(a=>a.type===action.type&&a.side===action.side&&a.k===action.k))return null;
 const s={height:state.height,places:[...state.places]};
 if(action.type==='move')s.height+=direction(level,state);
 else s.places[action.k]=action.type==='load'?action.side:action.side+floor(state,action.side);
 return s;
}
export function key(s){return s.height+'|'+s.places.join(',');}
export function solve(level,start=initial(level),limit=100000){
 const queue=[start], seen=new Map([[key(start),null]]),via=new Map();let end;
 for(let q=0;q<queue.length&&q<limit;q++){
  const s=queue[q];if(won(level,s)){end=s;break;}
  for(const a of actions(level,s)){const t=apply(level,s,a),k=key(t);if(!seen.has(k)){seen.set(k,key(s));via.set(k,a);queue.push(t);}}
 }
 if(!end)return null;
 const path=[];for(let k=key(end);seen.get(k)!==null;k=seen.get(k))path.unshift(via.get(k));return path;
}
