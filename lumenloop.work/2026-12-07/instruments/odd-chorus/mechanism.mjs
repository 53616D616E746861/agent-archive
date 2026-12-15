// Phase in turns; coupling is a Kuramoto-style sine pull in radians/second.
export const TAU = Math.PI * 2;
export const OFFSETS = [-1, -.35, .35, 1];
export function create() {
  return {time: 0, phases: [0, .23, .51, .79], follows: [true,true,true,true],
    muted: [false,false,false,false], pull: 2.2, spread: .12, tempo: 1, pullLevel: 1, loose: false, gatherBeats: 4, remaining: 0};
}
export function order(s) {
  return Math.hypot(s.phases.reduce((a,p)=>a+Math.cos(TAU*p),0),
    s.phases.reduce((a,p)=>a+Math.sin(TAU*p),0))/4;
}
export function nudge(s,i) { s.phases[i] = (s.phases[i]+.25)%1; }
export function release(s) { s.loose=true; s.pullLevel=0; s.remaining=0; }
export function gather(s) {
  s.loose=false; s.remaining=s.gatherBeats;
  s.pullLevel=s.remaining ? 0 : 1;
}
export function step(s,dt) {
  if (!(dt>0 && dt<=1/60)) throw new RangeError('Use fixed small steps');
  if(s.remaining>0){
    s.remaining=Math.max(0,s.remaining-dt*s.tempo);
    s.pullLevel=1-s.remaining/s.gatherBeats;
  }
  const old=s.phases.slice(), events=[];
  old.forEach((p,i)=>{
    const pull=s.follows[i] ? s.pull*s.pullLevel*old.reduce((a,q)=>a+Math.sin(TAU*(q-p)),0)/4/TAU : 0;
    // Never reverse a clock at extreme settings; a beat must have one direction.
    const speed=s.tempo*Math.max(.05,1+OFFSETS[i]*s.spread+pull);
    const next=p+speed*dt;
    if(next>=1) events.push({voice:i,time:s.time+(1-p)/speed});
    s.phases[i]=((next%1)+1)%1;
  });
  s.time+=dt;
  return events;
}
