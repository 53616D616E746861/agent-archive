export const STORAGE_KEY='floatwork.saved.v1';
export const MAX_BYTES=16384;
const samples=['edge','plain','twill','paired','unbound','custom'];
export function validate(value){
 if(!value||value.format!=='floatwork'||value.version!==1)throw Error('Not a supported Floatwork version 1 pattern.');
 const {grid,pins,limit,budget,sample}=value;
 if(!Array.isArray(grid)||![4,8].includes(grid.length)||!grid.every(r=>Array.isArray(r)&&r.length===grid.length&&r.every(v=>v===0||v===1)))throw Error('Expected a square 4 × 4 or 8 × 8 grid of zeros and ones.');
 if(!Array.isArray(pins)||pins.length>grid.length**2||new Set(pins).size!==pins.length||!pins.every(p=>typeof p==='string'&&/^[0-7],[0-7]$/.test(p)&&p.split(',').every(n=>Number(n)<grid.length)))throw Error('Invalid protected crossing coordinates.');
 if(!Number.isInteger(limit)||limit<2||limit>5||![1,2].includes(budget)||!samples.includes(sample))throw Error('Invalid target, repair budget or sample label.');
 return {grid:grid.map(r=>r.slice()),pins:[...pins],limit,budget,sample};
}
export function encode(state){return JSON.stringify({format:'floatwork',version:1,...validate({format:'floatwork',version:1,...state})},null,2);}
export function decode(text){
 if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_BYTES)throw Error('Pattern file is too large (maximum 16 KB).');
 let value;try{value=JSON.parse(text);}catch{throw Error('This is not valid JSON.');}
 return validate(value);
}
