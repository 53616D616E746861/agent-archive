#!/usr/bin/env node
// Compare only supplied branches. No search, inferred moves, or network access.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {replay} from './text.mjs';
import {ports,parcels,draft,won,ended} from './sim.mjs';
export function timeline(data){
 const s=replay(data),states=[...s.history,s.state];
 const intervals=s.moves.map((action,i)=>({action,start:states[i].t,end:states[i+1].t,
  before:structuredClone(states[i]),after:structuredClone(states[i+1])}));
 const totals={sail:0,load:0,wait:0};
 for(const x of intervals)totals[x.action.split(':')[0]]+=x.end-x.start;
 return {intervals,final:structuredClone(s.state),totals,result:won(s.state)?'won':ended(s.state)?'ended':'partial'};
}
export function compare(a,b){
 const left=timeline(a),right=timeline(b);
 let common=0;while(common<Math.min(a.actions.length,b.actions.length)&&a.actions[common]===b.actions[common])common++;
 const bells=[...new Set([0,...left.intervals.map(x=>x.end),...right.intervals.map(x=>x.end)])].sort((a,b)=>a-b);
 function at(t,bell){
  const x=t.intervals.find(x=>x.start<=bell&&bell<x.end);
  if(x)return {kind:'action',...x};
  return {kind:bell===t.final.t?'stop':'beyond',bell:t.final.t,state:t.final,result:t.result};
 }
 return {left,right,commonActions:common,firstDifference:common===a.actions.length&&common===b.actions.length?null:
  {bell:common?left.intervals[common-1].end:0,left:a.actions[common]??null,right:b.actions[common]??null},
  rows:bells.map(bell=>({bell,left:at(left,bell),right:at(right,bell)}))};
}
const cargo = xs => xs.length?xs.join(','):'-';
function describe(cell,bell){
 if(cell.kind==='beyond')return `No further recorded play (stopped at ${cell.bell}; ${cell.result}).`;
 const s=cell.kind==='action'?cell.before:cell.state;
 const held=`cargo [${cargo(s.cargo)}], delivered [${cargo(s.delivered)}], draft ${draft(s)}`;
 if(cell.kind==='stop')return `${ports[s.at].name}; ${held}; ${cell.result==='partial'?'replay stops, day still open':cell.result}.`;
 const x=cell;
 if(x.action.startsWith('sail:'))return `${bell>x.start?'In transit':'Sail'} ${ports[s.at].name}->${ports[x.after.at].name} [${x.start},${x.end}); ${held}.`;
 if(x.action.startsWith('load:'))return `Loading parcel ${x.action.split(':')[1]} at ${ports[s.at].name} [${x.start},${x.end}); ${held}; aboard at bell ${x.end}.`;
 return `${ports[s.at].name}: ${x.action} [${x.start},${x.end}); ${held}.`;
}
export function renderComparison(c){
 const lines=['TIDEKEEPER / TWO RECORDED VOYAGES',
 'A = first file; B = second file. No route recommendations.',
 'Rows show action boundaries, not every bell.',
 'Intervals [start,end) exclude completion. Cargo shown is before completion.',
 ...parcels.map((p,i)=>`${i}: ${p.name}`)];
 const d=c.firstDifference;
 lines.push(d?`First different choice at bell ${d.bell}: A ${d.left??'(replay stops)'} / B ${d.right??'(replay stops)'}.`:'Identical action branches.');
 for(const [label,t] of [['A',c.left],['B',c.right]])lines.push(`${label}: ${t.final.t} bells = sailing ${t.totals.sail} + loading ${t.totals.load} + waiting ${t.totals.wait}; delivered ${t.final.delivered.length}/3; ${t.result}.`);
 for(const r of c.rows)lines.push(`\nBell ${r.bell}`,` A: ${describe(r.left,r.bell)}`,` B: ${describe(r.right,r.bell)}`);
 return lines.join('\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try {
  const args=process.argv.slice(2),json=args[0]==='--json';if(json)args.shift();
  if(args.length!==2)throw Error('Usage: node compare.mjs [--json] first.json second.json');
  const data=args.map(p=>{const bytes=readFileSync(p);if(bytes.length>8192)throw Error('Replay file exceeds 8192 bytes.');return JSON.parse(bytes.toString('utf8'));});
  const result=compare(...data);console.log(json?JSON.stringify(result):renderComparison(result));
 }catch(e){console.error(e.message);process.exitCode=1;}
}
