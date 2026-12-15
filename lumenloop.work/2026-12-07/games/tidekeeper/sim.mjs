export const ports = {H:{name:'Home',x:90,y:240},R:{name:'Reed',x:265,y:90},B:{name:'Bell',x:280,y:365},L:{name:'Lantern',x:490,y:205}};
export const channels = [ ['H','R',0,1], ['H','B',2,2], ['R','B',1,1], ['R','L',0,1], ['B','L',2,2] ];
export const parcels = [ {name:'A ridiculous brass moon',from:'H',to:'L'}, {name:'Boots for the lantern keeper',from:'H',to:'L'}, {name:'A jar of yesterday',from:'B',to:'H'} ];
export const tide = t => [0,1,2,2,1,0][t%6];
export const initial = () => ({at:'H',t:0,cargo:[],delivered:[],log:'Three parcels. Eighteen bells. A boat that sinks a little lower with every promise.'});
export const draft = s => 1+s.cargo.length;
export const won = s => s.delivered.length===parcels.length;
export const ended = s => won(s)||s.t>=18;
export function crossing(s,c){
 const depth = Math.min(...Array.from({length:c[3]},(_,i)=>c[2]+tide(s.t+i)));
 const deepEnough=depth>=draft(s), timeEnough=s.t+c[3]<=18;
 return {depth,deepEnough,timeEnough,ok:deepEnough&&timeEnough};
}
export function actions(s){
 if(ended(s))return [];
 const a=[{id:'wait',label:'Wait one bell',ok:true}];
 parcels.forEach((p,i)=>{if(p.from===s.at&&!s.cargo.includes(i)&&!s.delivered.includes(i))a.push({id:`load:${i}`,label:`Load ${p.name}`,ok:s.cargo.length<2});});
 channels.forEach((c,i)=>{if(c.slice(0,2).includes(s.at)){const to=c[0]===s.at?c[1]:c[0],check=crossing(s,c);a.push({id:`sail:${i}`,label:`Sail to ${ports[to].name} · ${c[3]} bell${c[3]>1?'s':''}`,ok:check.ok,reason:[`${check.deepEnough?'Shallowest water':'Too shallow: water'} ${check.depth} / boat needs ${draft(s)}`, ...(!check.timeEnough?[`Not enough time: needs ${c[3]} bells; ${18-s.t} ${18-s.t===1?'remains':'remain'}`]:[])].join(' · '),to});}});
 return a;
}
export function step(s,id){
 if(!actions(s).some(a=>a.id===id&&a.ok))throw Error(`Unavailable action: ${id}`);
 const n=structuredClone(s);const [kind,index]=id.split(':');
 if(kind==='wait'){n.t++;n.log='One bell passes. The tide keeps its own appointments.';}
 if(kind==='load'){n.cargo.push(+index);n.t++;n.log=`Loaded ${parcels[index].name}. Draft is now ${draft(n)}.`;}
 if(kind==='sail'){const c=channels[+index];n.at=c[0]===s.at?c[1]:c[0];n.t+=c[3];n.log=`Arrived at ${ports[n.at].name}.`;const delivered=n.cargo.filter(i=>parcels[i].to===n.at);n.delivered.push(...delivered);n.cargo=n.cargo.filter(i=>!delivered.includes(i));if(delivered.length)n.log+=` Delivered ${delivered.map(i=>parcels[i].name).join(' and ')}. The boat rises.`;}
 if(won(n))n.log+=' All three delivered. Harbour tea is on the house.';
 else if(ended(n))n.log+=' Last bell. The remaining parcels will have to wait for another day.';
 return n;
}
