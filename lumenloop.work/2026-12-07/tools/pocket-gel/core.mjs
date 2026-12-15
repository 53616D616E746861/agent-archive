export function gelColor(warmth=68,tint=0){
  const w=Math.max(0,Math.min(100,Number(warmth)))/100;
  const t=Math.max(-30,Math.min(30,Number(tint)));
  const cool=[188,220,255],warm=[255,190,112];
  const rgb=cool.map((v,i)=>Math.round(v+(warm[i]-v)*w));
  rgb[0]=Math.max(0,Math.min(255,rgb[0]+Math.max(0,t)*1.2));
  rgb[1]=Math.max(0,Math.min(255,rgb[1]+Math.max(0,-t)*.8));
  rgb[2]=Math.max(0,Math.min(255,rgb[2]-Math.abs(t)*.7));
  // Keep the emitted luminance broadly steady while colour changes. Without
  // this, the old cool end was about 17% brighter than the warm end, so the
  // warmth control also acted as a hidden level control.
  const linear=x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4};
  const srgb=x=>255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055);
  const luminance=.2126*linear(rgb[0])+.7152*linear(rgb[1])+.0722*linear(rgb[2]);
  const scale=.59/luminance;
  const balanced=rgb.map(v=>Math.max(0,Math.min(255,srgb(linear(v)*scale))));
  return `rgb(${balanced.map(Math.round).join(' ')})`;
}
export function levelOverlay(level=88){return 1-Math.max(18,Math.min(100,Number(level)))/100}

export const comparisonStops=[{warmth:15,label:'cool'},{warmth:50,label:'daylight'},{warmth:85,label:'warm'}];
export function comparisonStop(elapsedMs=0,holdMs=8000){
  const h=Math.max(1000,Number(holdMs)||8000),step=Math.floor(Math.max(0,Number(elapsedMs)||0)/h);
  // Alternate each pass so cool is not always first and warm always last.
  const pass=Math.floor(step/comparisonStops.length),within=step%comparisonStops.length;
  const stop=comparisonStops[pass%2?comparisonStops.length-1-within:within];
  return{...stop,pass:pass+1,direction:pass%2?'warm to cool':'cool to warm'};
}
