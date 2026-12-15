export function clockState(date){
  const minutes=date.getMinutes();
  return {hour:date.getHours(),minutes, awake:minutes, label:`${date.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})} — ${minutes} ${minutes===1?'moth':'moths'} awake`};
}
export function mothPoint(i){
  const a=i*2.3999632297, radius=13+Math.sqrt(i/59)*35;
  return {x:50+Math.cos(a)*radius,y:52+Math.sin(a)*radius*.68,rotation:(a*180/Math.PI+90)%360};
}
