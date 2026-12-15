// A presentation/session adapter. All game decisions remain in sim.mjs.
import {initial,step,actions,ports,parcels,channels,tide,draft,won,ended} from './sim.mjs';
export const replayFormat = 'tidekeeper-actions/v1';
export function replay(data){
 if(!data || data.format!==replayFormat || !Array.isArray(data.actions) ||
    Object.keys(data).some(k=>!['format','actions'].includes(k)))throw Error('Expected a tidekeeper-actions/v1 replay with only format and actions.');
 // A day has at most eighteen actions; also bounds untrusted replay input.
 if(data.actions.length>18)throw Error('Replay exceeds eighteen actions.');
 let state=initial();const history=[];
 for(const [i,id] of data.actions.entries()){
  if(typeof id!=='string')throw Error(`Replay action ${i+1}: expected an exact action ID.`);
  try {const next=step(state,id);history.push(state);state=next;}
  catch(e){throw Error(`Replay action ${i+1}: ${e.message}`);}
 }
 return {state,history,moves:[...data.actions]};
}
export const session = () => replay({format:replayFormat,actions:[]});
export function command(current,input){
 const id=input.trim();
 if(['look','help','export'].includes(id))return current;
 if(id==='restart')return session();
 if(id==='undo'){
  if(!current.history.length)throw Error('Nothing to undo.');
  return {state:current.history.at(-1),history:current.history.slice(0,-1),moves:current.moves.slice(0,-1)};
 }
 const next=step(current.state,id); // Validate before committing history.
 return {state:next,history:[...current.history,current.state],moves:[...current.moves,id]};
}
export const exportReplay = s => ({format:replayFormat,actions:[...s.moves]});
// Preview only one explicit action; never commit it or recommend an itinerary.
function departurePreview(state,a){
 const after=step(state,a.id);
 return {bell:after.t,draft:draft(after),ended:ended(after),
  open:actions(after).filter(x=>x.id.startsWith('sail:')&&x.ok).map(x=>({id:x.id,to:x.to}))};
}
export function receipt(s){
 const id=s.moves.at(-1);
 if(!id?.startsWith('sail:'))return null;
 const before=s.history.at(-1),after=s.state,c=channels[Number(id.split(':')[1])];
 return {from:before.at,to:after.at,draft:draft(before),
  travelling:Array.from({length:c[3]},(_,i)=>({bell:before.t+i,tide:tide(before.t+i),water:c[2]+tide(before.t+i)})),
  arrival:{bell:after.t,tide:tide(after.t),draft:draft(after)},
  delivered:after.delivered.filter(i=>!before.delivered.includes(i))};
}
export function observe(s){
 const state=s.state;
 return {ports:Object.fromEntries(Object.entries(ports).map(([id,p])=>[id,p.name])),state:structuredClone(state),location:ports[state.at].name,draft:draft(state),
  receipt:receipt(s),result:won(state)?'won':ended(state)?'ended':'playing',canUndo:s.history.length>0,
  forecast:Array.from({length:6},(_,i)=>({bell:state.t+i,tide:tide(state.t+i)})),
  parcels:parcels.map((p,i)=>({id:i,...p,status:state.delivered.includes(i)?'delivered':state.cargo.includes(i)?'aboard':'waiting'})),
  channels:channels.map((c,i)=>({id:`sail:${i}`,from:c[0],to:c[1],baseDepth:c[2],bells:c[3]})),
  actions:actions(state).map(a=>({...a,...(!a.ok&&a.id.startsWith('load:')?{reason:'Hold full'}:{}),
   ...(a.ok&&(a.id==='wait'||a.id.startsWith('load:'))?{preview:departurePreview(state,a)}:{})}))};
}
export const help = `Deliver all three parcels by bell 18.
Load/wait: 1 bell; sail: marked cost.
Delivery is automatic. Draft = 1 + cargo (capacity 2).
Water must clear draft during every travelling bell, not arrival.

Type an OPEN action ID, for example load:0.
One command per line; no inferred moves.
look     Full chart, parcels and choices; no time passes.
undo     Reverse the last move, even after the day ends.
restart  Discard this voyage and start again.
export   Print replay JSON; copy it into a file to save.
help     Show these instructions; no time passes.
quit     Exit without saving.

Restore a saved file: node cli.mjs --replay voyage.json
For JSON-lines responses: node cli.mjs --json
Nothing is saved automatically.`;
function choiceText(a){
 const p=a.preview;
 const preview=p?` → bell ${p.bell}, draft ${p.draft}; ${p.ended?'day ended':`then open: ${p.open.length?p.open.map(x=>ports[x.to].name).join(' / '):'none'}`}`:'';
 return `  ${a.ok?'OPEN':'BLOCKED'} ${a.id} — ${a.label}${a.reason?` (${a.reason})`:''}${preview}`;
}
export function render(s,{full=true}={}){
 const o=observe(s),r=o.receipt;
 return [`${o.location} · bell ${o.state.t}/18 · draft ${o.draft} · ${o.result}`,
  o.state.log,
  ...(r?[`Last crossing ${ports[r.from].name} → ${ports[r.to].name}: ${r.travelling.map(b=>`bell ${b.bell} water ${b.water}`).join(', ')}; needed draft ${r.draft}. Arrival ${r.arrival.bell}: safe harbour, draft ${r.arrival.draft}.`]:[]),
  `Tides: ${o.forecast.map(f=>`${f.bell}:${f.tide}`).join('  ')}`,
  ...(full?o.parcels.map(p=>`${p.status==='waiting'?ports[p.from].name:p.status}: ${p.name} → ${ports[p.to].name}`):
   [`Aboard: ${o.parcels.filter(p=>p.status==='aboard').map(p=>`${p.name} → ${ports[p.to].name}`).join('; ')||'empty'} · delivered ${o.state.delivered.length}/3`]),
  ...(full?['Chart (base depth + tide; travelling bells):',
   ...o.channels.map(c=>`  ${ports[c.from].name} ↔ ${ports[c.to].name}: ${c.baseDepth} + tide; ${c.bells} bell(s)`)]:[]),
  'Choices:',...o.actions.map(choiceText),
  ...(o.actions.length?[]:['  Day ended. Undo or restart to try another voyage.',
   ...o.parcels.filter(p=>p.status!=='delivered').map(p=>`Still to deliver: ${p.name} → ${ports[p.to].name}`)]),
  `Undo: ${o.canUndo?'available':'nothing yet'}${full?'':' · look: full chart and parcels'}`].join('\n');
}
