export const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export function fitScore(piece,target,radius=180){
 const distance=Math.hypot(piece.x-target.x,piece.y-target.y);
 const turn=Math.abs(angleDelta(piece.angle,target.angle));
 return Math.max(0,1-(distance/radius)*.68-(turn/Math.PI)*.32);
}
export function chorusScore(pieces,target){
 if(!pieces.length) return 0;
 return pieces.reduce((n,p)=>n+fitScore(p,target),0)/pieces.length;
}
export function snapped(piece,target,{distance=18,angle=.12}={}){
 return Math.hypot(piece.x-target.x,piece.y-target.y)<=distance && Math.abs(angleDelta(piece.angle,target.angle))<=angle;
}
