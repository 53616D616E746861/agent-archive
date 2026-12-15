export function lines(text) {
  return String(text).split(/\r?\n/).map(s => s.trim()).filter(Boolean);
}
export function items(text) {
  return lines(text).map((raw,index) => {
    const match=raw.match(/^([^:]+?)\s*::\s*(.+)$/);
    if(match){const id=match[1].trim(),label=match[2].trim();if(id&&label)return {key:`id:${id}`,id,label,index};}
    return {key:`label:${raw}`,id:null,label:raw,index};
  });
}
export function receipt(beforeText, afterText) {
  const beforeItems=items(beforeText),afterItems=items(afterText);
  const positions=list=>{const map=new Map();list.forEach(item=>{const xs=map.get(item.key)||[];xs.push(item);map.set(item.key,xs);});return map;};
  const bp=positions(beforeItems),ap=positions(afterItems),keys=[...new Set([...bp.keys(),...ap.keys()])];
  const ambiguousKeys=keys.filter(key=>(bp.get(key)?.length||0)>1||(ap.get(key)?.length||0)>1),clean=key=>!ambiguousKeys.includes(key);
  const moved=[],changed=[];
  for(const [key,[from]] of bp){const tos=ap.get(key);if(!clean(key)||tos?.length!==1)continue;const to=tos[0];if(from.index!==to.index)moved.push({label:to.label,from:from.index,to:to.index,id:to.id});if(from.label!==to.label)changed.push({id:to.id,from:from.label,to:to.label,index:to.index});}
  const added=afterItems.filter(x=>clean(x.key)&&!bp.has(x.key)).map(x=>({label:x.label,index:x.index,id:x.id}));
  const removed=beforeItems.filter(x=>clean(x.key)&&!ap.has(x.key)).map(x=>({label:x.label,index:x.index,id:x.id}));
  const unchanged=beforeItems.filter(x=>clean(x.key)&&ap.get(x.key)?.[0]?.index===x.index&&ap.get(x.key)?.[0]?.label===x.label).map(x=>({label:x.label,index:x.index,id:x.id}));
  const ambiguous=ambiguousKeys.map(key=>{const x=bp.get(key)?.[0]||ap.get(key)[0];return {id:x.id,label:x.label};});
  return {before:lines(beforeText),after:lines(afterText),beforeText:String(beforeText),moved,changed,added,removed,unchanged,ambiguous};
}
export function undoText(result) { return result.beforeText; }
