export const papers = {a4:[210,297], letter:[215.9,279.4]};
export function layout(width, ratio, paper='a4', overlap=10, orientation='portrait') {
  if (!papers[paper] || !Number.isFinite(width) || width<50 || width>1000 || !Number.isFinite(ratio) || ratio<=0 || !Number.isFinite(overlap) || overlap<5 || overlap>20) throw Error('Choose a width from 50–1000 mm and overlap from 5–20 mm.');
  if(!['portrait','landscape','auto'].includes(orientation)) throw Error('Choose a sheet orientation.');
  const height=width/ratio;
  const options=['portrait','landscape'].map(direction=>{
    const [pw,ph]=direction==='portrait'?papers[paper]:[...papers[paper]].reverse(),cw=pw-20,ch=ph-40;
    const cols=Math.max(1,Math.ceil((width-overlap-1e-9)/(cw-overlap))),rows=Math.max(1,Math.ceil((height-overlap-1e-9)/(ch-overlap)));
    return {orientation:direction,pw,ph,cw,ch,cols,rows,count:cols*rows};
  });
  // Fewest whole sheets; stable portrait tie-break. Never change the poster scale.
  const chosen=orientation==='auto'?(options[1].count<options[0].count?options[1]:options[0]):options.find(p=>p.orientation===orientation);
  const {pw,ph,cw,ch,cols,rows}=chosen;
  const counts=Object.fromEntries(options.map(p=>[p.orientation,p.count]));
  if(cols*rows>25) throw Error('This needs more than 25 sheets. Reduce the poster width.');
  const tiles=[];
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const x=c*(cw-overlap),y=r*(ch-overlap);
    tiles.push({r,c,x,y,w:Math.min(cw,width-x),h:Math.min(ch,height-y),label:`${String.fromCharCode(65+r)}${c+1}`});
  }
  return {width,height,pw,ph,cw,ch,cols,rows,overlap,tiles,orientation:chosen.orientation,counts};
}
// Crop the same full-size image in poster coordinates; never scale each tile separately.
export function sheetSVG(plan,tile,url){
  const {pw,ph,width,height}=plan,{x,y,w,h,label}=tile;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}mm" height="${ph}mm" viewBox="0 0 ${pw} ${ph}" role="img" aria-label="Sheet ${label}">
  <rect width="${pw}" height="${ph}" fill="white"/>
  <g font-family="sans-serif" fill="#222"><text x="10" y="12" font-size="4">Paper Bridge · ${label} · row ${tile.r+1}, column ${tile.c+1}</text></g>
  <svg x="10" y="20" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden"><image href="${url}" width="${width}" height="${height}" preserveAspectRatio="none"/></svg>
  <path d="M7 20h2m1 -3v2M${11+w} 20h2m-3 -3v2M7 ${20+h}h2m1 1v2M${11+w} ${20+h}h2m-3 1v2" fill="none" stroke="#555" stroke-width="0.15"/>
  <g fill="#222" font-family="sans-serif" font-size="3"><text x="10" y="${ph-13}">Trim between corner marks; keep the repeated ${plan.overlap} mm image strip.</text><text x="70" y="${ph-6}">50 mm — check print scale</text></g>
  <path d="M10 ${ph-9}v4m0 -2h50m0 -2v4" fill="none" stroke="black" stroke-width="0.3"/>
  </svg>`;
}
