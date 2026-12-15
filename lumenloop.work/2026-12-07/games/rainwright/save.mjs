import {LEVELS,SOURCE,GARDENS,cost} from './sim.mjs';
export const SAVE_KEY='rainwright-v1';
// Reject incompatible or impossible drafts; never feed stored values into markup.
export function decodeSave(raw){
  if(raw===null)return null;
  const x=JSON.parse(raw);
  if(!x||x.version!==1||!Number.isInteger(x.level)||!LEVELS[x.level]||
    !Array.isArray(x.drafts)||x.drafts.length!==LEVELS.length||
    !Array.isArray(x.solved)||x.solved.length>LEVELS.length||
    !x.solved.every(i=>Number.isInteger(i)&&!!LEVELS[i])||new Set(x.solved).size!==x.solved.length)throw Error('Invalid save');
  x.drafts.forEach((h,l)=>{
    if(!Array.isArray(h)||h.length!==25||!h.every(v=>Number.isInteger(v)&&v>=0&&v<=9)||
      [SOURCE,...GARDENS].some(i=>h[i]!==LEVELS[l].heights[i])||cost(h,l)>LEVELS[l].budget)throw Error('Invalid terrain');
  });
  return x;
}
