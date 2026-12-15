export const W=720,H=540,COLS=12,ROWS=9;
export function cellAt(x,y){const col=Math.max(0,Math.min(COLS-1,Math.floor(x/(W/COLS))));const row=Math.max(0,Math.min(ROWS-1,Math.floor(y/(H/ROWS))));return row*COLS+col}
export function makeWind(){return Array.from({length:COLS*ROWS},()=>({x:0,y:0}))}
export function stroke(wind,a,b){const col=Math.max(0,Math.min(COLS-1,Math.floor(a.x/(W/COLS)))),row=Math.max(0,Math.min(ROWS-1,Math.floor(a.y/(H/ROWS)))),dx=b.x-a.x,dy=b.y-a.y,m=Math.hypot(dx,dy)||1;for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){const c=col+ox,r=row+oy;if(c<0||c>=COLS||r<0||r>=ROWS)continue;const i=r*COLS+c,k=ox===0&&oy===0?.62:ox===0||oy===0?.28:.14;wind[i]={x:wind[i].x*(1-k)+dx/m*k,y:wind[i].y*(1-k)+dy/m*k}}return wind}
export function sample(wind,x,y){return wind[cellAt(x,y)]||{x:0,y:0}}
export function step(m,wind,dt=1,kind='moth'){const v=sample(wind,m.x,m.y);let wx=v.x,wy=v.y,gravity=.018,grip=.075,drag=.992;if(kind==='samara'){// A one-winged seed autorotates: the same draft becomes forward push plus sideways lift.
const turn=.5;wx=v.x*Math.cos(turn)-v.y*Math.sin(turn);wy=v.x*Math.sin(turn)+v.y*Math.cos(turn);gravity=.034;grip=.09;drag=.987}m.vx=(m.vx+wx*grip*dt)*drag;m.vy=(m.vy+(gravity+wy*grip)*dt)*drag;const s=Math.hypot(m.vx,m.vy);if(s>5){m.vx=m.vx/s*5;m.vy=m.vy/s*5}m.x+=m.vx*dt;m.y+=m.vy*dt;return m}
export function hitCircle(a,b,r){return Math.hypot(a.x-b.x,a.y-b.y)<=r}
