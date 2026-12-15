export const SIZE=240;
export const paper='#f7f1df';
export const inks=['#244c45','#d75435','#345c99','#c28b24'];
export function copies(stroke,size=SIZE){
 const xs=stroke.points.map(p=>p[0]),ys=stroke.points.map(p=>p[1]),r=stroke.width/2;
 const minX=Math.min(...xs)-r,maxX=Math.max(...xs)+r,minY=Math.min(...ys)-r,maxY=Math.max(...ys)+r;
 const result=[];
 for(let x=Math.ceil(-maxX/size);x<=Math.floor((size-minX)/size);x++)
 for(let y=Math.ceil(-maxY/size);y<=Math.floor((size-minY)/size);y++)result.push([x*size||0,y*size||0]);
 return result;
}
export function tileMarkup(strokes){
 return strokes.map(s=>{
  const p=s.points; if(!p.length)return '';
  const d='M'+p.map(v=>v.map(n=>Number(n.toFixed(2))).join(',')).join(' L');
  return copies(s).map(([x,y])=>p.length===1?`<circle cx="${p[0][0]+x}" cy="${p[0][1]+y}" r="${s.width/2}" fill="${s.color}"/>`:`<path d="${d}" transform="translate(${x} ${y})" fill="none" stroke="${s.color}" stroke-width="${s.width}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
 }).join('');
}
export function exportSVG(strokes){return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}"><defs><clipPath id="tile"><rect width="${SIZE}" height="${SIZE}"/></clipPath></defs><rect width="${SIZE}" height="${SIZE}" fill="${paper}"/><g clip-path="url(#tile)">${tileMarkup(strokes)}</g></svg>`;}
export function seed(){
 return [
 {color:inks[0],width:9,points:[[205,160],[225,145],[245,120],[266,94],[286,70]]},
 {color:inks[0],width:6,points:[[239,128],[215,105],[204,85],[226,92],[239,128],[267,129],[282,111],[260,113],[239,128]]},
 {color:inks[1],width:14,points:[[64,48]]},
 {color:inks[3],width:5,points:[[116,182],[129,169],[141,183],[128,197],[116,182]]}
 ];
}
