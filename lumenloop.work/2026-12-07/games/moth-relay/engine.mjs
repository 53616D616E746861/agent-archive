export const SIZE=5;
export const START={moths:[{x:0,y:4,axis:'x'},{x:4,y:4,axis:'y'}],flowers:[{x:1,y:3},{x:3,y:3},{x:2,y:2},{x:2,y:0}],visited:[],night:0};
export const key=p=>`${p.x},${p.y}`;
export function stepToward(m,b){let dx=Math.sign(b.x-m.x),dy=Math.sign(b.y-m.y);if(m.axis==='x')return dx?{...m,x:m.x+dx}:dy?{...m,y:m.y+dy}:{...m};return dy?{...m,y:m.y+dy}:dx?{...m,x:m.x+dx}:{...m}}
export function forecast(state,beacon){return state.moths.map(m=>stepToward(m,beacon))}
export function advance(state,beacon){if(state.night>=6) return state;const moths=forecast(state,beacon),visited=[...state.visited];for(const m of moths){const k=key(m);if(state.flowers.some(f=>key(f)===k)&&!visited.includes(k))visited.push(k)}return {...state,moths,visited,night:state.night+1}}
export function outcome(s){if(s.visited.length===s.flowers.length)return 'won';if(s.night>=6)return 'lost';return 'playing'}

const allBeacons=Array.from({length:SIZE*SIZE},(_,i)=>({x:i%SIZE,y:Math.floor(i/SIZE)}));
const signature=s=>`${s.moths.map(key).join('|')};${[...s.visited].sort().join('|')};${s.night}`;
export function canStillWin(start){const queue=[start],seen=new Set([signature(start)]);while(queue.length){const state=queue.shift(),result=outcome(state);if(result==='won')return true;if(result==='lost')continue;for(const beacon of allBeacons){const next=advance(state,beacon),id=signature(next);if(!seen.has(id)){seen.add(id);queue.push(next)}}}return false}
