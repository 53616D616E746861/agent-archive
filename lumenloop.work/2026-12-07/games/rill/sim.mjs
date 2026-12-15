// Abstract terraced channels, not a hydrological model. All edges go downhill
// to the next terrace; local bed depths choose which outlet receives water.
export const COLS=6, ROWS=5, RAIN=16;
export const key=(x,y)=>x*ROWS+y;
export function initial(){return {beds:Array(COLS*ROWS).fill(3),storm:0,spades:2,total:Array(ROWS).fill(0),last:null};}
export function outlets(x,y){return x===COLS-1?[]:[y-1,y,y+1].filter(r=>r>=0&&r<ROWS).map(r=>key(x+1,r));}
export function cut(state,id){
 if(!Number.isInteger(id)||id<ROWS||id>=COLS*ROWS||state.spades<1||state.beds[id]===0)return null;
 const next=structuredClone(state);next.beds[id]--;next.spades--;return next;
}
export function rain(state,{erosion=true}={}){
 const next=structuredClone(state),flow=Array(COLS*ROWS).fill(0),edges=[],worn=[];
 flow[key(0,2)]=RAIN;
 for(let x=0;x<COLS-1;x++)for(let y=0;y<ROWS;y++){
  const id=key(x,y),n=flow[id];if(!n)continue;
  const candidates=outlets(x,y),low=Math.min(...candidates.map(i=>state.beds[i]));
  const chosen=candidates.filter(i=>state.beds[i]===low);
  // Centre-first tie remainder; fixed and public, never random or lost water.
  chosen.sort((a,b)=>Math.abs(a%ROWS-y)-Math.abs(b%ROWS-y)||a-b);
  chosen.forEach((to,i)=>{const amount=Math.floor(n/chosen.length)+(i<n%chosen.length?1:0);if(amount){flow[to]+=amount;edges.push({from:id,to,amount});}});
 }
 for(let id=ROWS;id<flow.length;id++)if(erosion&&flow[id]>=4&&next.beds[id]>0){next.beds[id]--;worn.push(id);}
 const delivered=flow.slice((COLS-1)*ROWS);next.total=next.total.map((v,i)=>v+delivered[i]);
 next.storm++;next.spades=Math.min(4,state.spades+2);next.last={flow,edges,worn,delivered};return next;
}
