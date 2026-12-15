import {specimen} from './math.mjs';
const $=id=>document.getElementById(id);
const controls=['angle','spacing','offset'];
let held=null;
function values(){return Object.fromEntries(controls.map(id=>[id,Number($(id).value)]));}
function draw(svg,v,label){
  const ink='#183e49';
  svg.innerHTML=`<defs><pattern id="a-${label}" width="${v.spacing}" height="${v.spacing}" patternUnits="userSpaceOnUse"><path d="M0 0V${v.spacing}" stroke="${ink}" stroke-width="3" stroke-opacity=".66"/></pattern><pattern id="b-${label}" width="${v.spacing}" height="${v.spacing}" patternUnits="userSpaceOnUse" patternTransform="translate(${v.offset} 0) rotate(${v.angle} 300 220)"><path d="M0 0V${v.spacing}" stroke="${ink}" stroke-width="3" stroke-opacity=".66"/></pattern></defs><rect width="600" height="440" fill="#f8f1df"/><rect width="600" height="440" fill="url(#a-${label})"/><rect width="600" height="440" fill="url(#b-${label})"/>`;
}
function render(){
  const v=specimen(values()); draw($('live'),v,'live');
  $('readout').textContent=`${v.angle.toFixed(1)}° · ${v.spacing.toFixed(0)} px · shift ${v.offset.toFixed(0)} px`;
  $('beat').textContent=Number.isFinite(v.beat)?`The broad repeat is about ${v.beat.toFixed(0)} px apart.`:'The two veils coincide: no broad repeat.';
  compare(v);
}
function compare(live){
  if(!held)return;
  const directions=live.angle*held.angle<0?'lean in opposite directions':live.angle===held.angle?'have the same lean':'lean in the same direction';
  let scale='One has no broad repeat.';
  if(Number.isFinite(live.beat)&&Number.isFinite(held.beat)){
    const ratio=Math.max(live.beat,held.beat)/Math.min(live.beat,held.beat);
    scale=ratio<1.2?'Their broad repeats are nearly alike.':`One broad repeat is about ${ratio.toFixed(1)}× wider than the other.`;
  }
  $('difference').textContent=`The two veils ${directions}. ${scale}`;
}
for(const id of controls)$(id).addEventListener('input',render);
$('hold').onclick=()=>{held=specimen(values());draw($('held'),held,'held');$('held-card').hidden=false;$('held-label').textContent=`Held: ${held.angle.toFixed(1)}°, ${held.spacing.toFixed(0)} px, shift ${held.offset.toFixed(0)} px`;compare(held);};
$('swap').onclick=()=>{if(!held)return;const old=specimen(values());for(const id of controls)$(id).value=held[id];held=old;render();draw($('held'),held,'held');$('held-label').textContent=`Held: ${held.angle.toFixed(1)}°, ${held.spacing.toFixed(0)} px, shift ${held.offset.toFixed(0)} px`;};
$('reset').onclick=()=>{Object.assign($('angle'),{value:7});Object.assign($('spacing'),{value:14});Object.assign($('offset'),{value:0});render();};
for(const button of document.querySelectorAll('.preset'))button.onclick=()=>{for(const id of controls)$(id).value=button.dataset[id];render();};
render();
