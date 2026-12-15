// Unit gravity, massless rods. Each rod lies h units below its suspension pivot.
export const H = 24;
export const initial = () => ({mass:[2,3,3], pos:[-80,40,-70,100]});
export function beam(loads,h=H){
  const mass=loads.reduce((s,p)=>s+p.mass,0);
  const moment=loads.reduce((s,p)=>s+p.mass*p.x,0);
  return {mass,moment,angle:Math.atan2(moment,h*mass)};
}
export function measure(s){
  const lower=beam([{mass:s.mass[0],x:s.pos[0]},{mass:s.mass[1],x:s.pos[1]}]);
  const upper=beam([{mass:lower.mass,x:s.pos[2]},{mass:s.mass[2],x:s.pos[3]}]);
  return {lower,upper,balanced:Math.abs(lower.moment)<.01&&Math.abs(upper.moment)<.01};
}
export function transfer(s,from,to){
  if(from===to||s.mass[from]<=1)return false;
  s.mass[from]--;s.mass[to]++;return true;
}
export function point(pivot,x,angle,h=H){
  return {x:pivot.x+x*Math.cos(angle)-h*Math.sin(angle),y:pivot.y+x*Math.sin(angle)+h*Math.cos(angle)};
}

export const ranges = mode => mode==='perches'
  ? [[-90,-60],[40,60],[-100,-60],[25,60]]
  : [[-110,-20],[20,110],[-130,-25],[25,130]];
export function canBalance(mass,mode='perches'){
  const r=ranges(mode);
  for(let a=r[0][0];a<=r[0][1];a+=5)
    for(let b=r[1][0];b<=r[1][1];b+=5)
      if(mass[0]*a+mass[1]*b===0)
        for(let branch=r[2][0];branch<=r[2][1];branch+=5)
          for(let c=r[3][0];c<=r[3][1];c+=5)
            if((mass[0]+mass[1])*branch+mass[2]*c===0)return true;
  return false;
}
export const arrangement = mode => mode==='perches'
  ? {mass:[2,3,3],pos:[-80,40,-70,50]} : initial();
