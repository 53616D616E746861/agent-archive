const SECRET=/pass(word)?|secret|token|api.?key|private.?key|auth|cookie|session/i;
const OMITTED=Object.freeze({$jsonLantern:'omitted'});

export function pointer(parts){return '/'+parts.map(p=>String(p).replace(/~/g,'~0').replace(/\//g,'~1')).join('/')}

export function leaves(value,parts=[]){
  if(value===null||typeof value!=='object') return [{pointer:pointer(parts),value,suspicious:SECRET.test(String(parts.at(-1)||''))}];
  if(Object.keys(value).length===0) return [{pointer:pointer(parts),value,suspicious:SECRET.test(String(parts.at(-1)||''))}];
  const out=[];
  for(const [key,child] of Object.entries(value)) out.push(...leaves(child,[...parts,key]));
  return out;
}

export function pick(value,pointers){
  if(pointers.includes('/')) return JSON.parse(JSON.stringify(value));
  const root=Array.isArray(value)?[]:{};
  for(const raw of pointers){
    const parts=raw.slice(1).split('/').map(p=>p.replace(/~1/g,'/').replace(/~0/g,'~'));
    let source=value,target=root;
    parts.forEach((part,i)=>{
      source=source[part];
      if(i===parts.length-1){setOwn(target,part,source);return}
      const next=parts[i+1];
      if(!Object.hasOwn(target,part)) setOwn(target,part,Array.isArray(source)?[]:{});
      target=target[part];
    });
  }
  return markArrayGaps(root);
}

function setOwn(target,key,value){
  Object.defineProperty(target,key,{value,writable:true,enumerable:true,configurable:true});
}

// JSON.stringify silently turns sparse array holes into null. A null looks like
// source data, so make every skipped position explicit instead.
function markArrayGaps(value){
  if(Array.isArray(value)){
    return Array.from({length:value.length},(_,i)=>i in value?markArrayGaps(value[i]):{...OMITTED});
  }
  if(value&&typeof value==='object'){
    for(const [key,child] of Object.entries(value)) value[key]=markArrayGaps(child);
  }
  return value;
}
