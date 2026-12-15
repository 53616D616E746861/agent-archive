export function makeField(cols=28,rows=18){
  return Array.from({length:cols*rows},(_,i)=>({
    x:i%cols,y:Math.floor(i/cols),dx:0,dy:0,vx:0,vy:0
  }));
}

export function comb(field,cols,rows,pointer,radius=3.6){
  // Pointer events arrive at wildly different rates.  Cap the per-event tug so
  // a quick mouse flick makes weather rather than tearing the weave off-screen.
  const speed=Math.hypot(pointer.vx,pointer.vy),scale=speed>1.5?1.5/speed:1;
  const vx=pointer.vx*scale,vy=pointer.vy*scale;
  for(const p of field){
    const d=Math.hypot(p.x-pointer.x,p.y-pointer.y);
    if(d>=radius)continue;
    const force=(1-d/radius)**2;
    p.vx+=vx*force*.42;
    p.vy+=vy*force*.42;
  }
  return field;
}

export function step(field,cols,rows,{spring=.035,damping=.91,coupling=.055}={}){
  const prior=field.map(p=>({dx:p.dx,dy:p.dy}));
  for(let i=0;i<field.length;i++){
    const p=field[i],near=[];
    const x=i%cols,y=Math.floor(i/cols);
    if(x)near.push(i-1); if(x<cols-1)near.push(i+1);
    if(y)near.push(i-cols); if(y<rows-1)near.push(i+cols);
    let ax=-p.dx*spring,ay=-p.dy*spring;
    for(const n of near){ax+=(prior[n].dx-p.dx)*coupling;ay+=(prior[n].dy-p.dy)*coupling;}
    p.vx=(p.vx+ax)*damping;p.vy=(p.vy+ay)*damping;
    p.dx+=p.vx;p.dy+=p.vy;
  }
  return field;
}

export function energy(field){return field.reduce((sum,p)=>sum+p.dx*p.dx+p.dy*p.dy+p.vx*p.vx+p.vy*p.vy,0)}
