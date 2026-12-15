import{leaves,pick}from'./lantern.mjs';
const input=document.querySelector('#input'),paths=document.querySelector('#paths'),output=document.querySelector('#output'),status=document.querySelector('#status');
let parsed;
document.querySelector('#inspect').onclick=()=>{
  try{parsed=JSON.parse(input.value);const found=leaves(parsed);paths.replaceChildren(...found.map((leaf,i)=>{const label=document.createElement('label');label.className=leaf.suspicious?'danger':'';const box=document.createElement('input');box.type='checkbox';box.value=leaf.pointer;box.id=`p${i}`;const code=document.createElement('code');code.textContent=leaf.pointer||'/';const sample=document.createElement('span');sample.textContent=` ${JSON.stringify(leaf.value).slice(0,72)}`;label.append(box,code,sample);return label}));output.value='';status.textContent=`Found ${found.length} leaf value${found.length===1?'':'s'}. Nothing is selected yet.`}
  catch(e){parsed=undefined;paths.replaceChildren();output.value='';status.textContent=`That is not valid JSON: ${e.message}`}
};
document.querySelector('#build').onclick=()=>{
  if(parsed===undefined)return;
  const checked=[...paths.querySelectorAll('input:checked')];
  output.value=JSON.stringify(pick(parsed,checked.map(x=>x.value)),null,2);
  const risky=checked.filter(x=>x.closest('label').classList.contains('danger')).length;
  status.textContent=checked.length?`Selected ${checked.length} leaf value${checked.length===1?'':'s'}.${risky?` Warning: ${risky} name${risky===1?' looks':'s look'} secret-like.`:''}`:'Nothing selected: the share copy is empty.';
};
document.querySelector('#copy').onclick=async()=>{if(!output.value)return;try{await navigator.clipboard.writeText(output.value);status.textContent='Copied the selected JSON.'}catch{output.focus();output.select();status.textContent='Copy was blocked. The share copy is selected; copy it manually.'}};
