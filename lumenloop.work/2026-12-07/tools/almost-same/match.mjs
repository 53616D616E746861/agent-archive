export function clean(value) {
  return value.toLowerCase().normalize('NFKD').replace(/\p{M}+/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
export const LIST_LIMIT=75, ITEM_LIMIT=120;
export function lines(value) {
  const items=value.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  if(items.length>LIST_LIMIT)throw new RangeError(`Use ${LIST_LIMIT} items or fewer in each list.`);
  if(items.some(x=>[...x].length>ITEM_LIMIT))throw new RangeError(`Keep each item to ${ITEM_LIMIT} characters or fewer.`);
  return items;
}
export function distance(a, b) {
  const x = [...clean(a)], y = [...clean(b)], row = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) { let diagonal = row[0]; row[0] = i; for (let j = 1; j <= y.length; j++) { const above = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (x[i - 1] === y[j - 1] ? 0 : 1)); diagonal = above; } }
  return row[y.length];
}
export function likeness(a, b) { const x=clean(a),y=clean(b); if(!x||!y)return 0;if(x===y)return 1;return 1-distance(x,y)/Math.max([...x].length,[...y].length); }

// Maximum-total assignment for a rectangular score matrix. Zero-weight dummy
// columns let a line remain unmatched; callers still decide which scores are
// credible enough to enter the matrix.
export function bestAssignment(scores) {
  const rows=scores.length;if(!rows)return [];
  const realCols=scores[0]?.length||0,cols=Math.max(rows,realCols);
  const u=Array(rows+1).fill(0),v=Array(cols+1).fill(0),p=Array(cols+1).fill(0),way=Array(cols+1).fill(0);
  for(let i=1;i<=rows;i++){
    p[0]=i;let j0=0;const minv=Array(cols+1).fill(Infinity),used=Array(cols+1).fill(false);
    do{
      used[j0]=true;const i0=p[j0];let delta=Infinity,j1=0;
      for(let j=1;j<=cols;j++)if(!used[j]){
        const weight=j<=realCols?scores[i0-1][j-1]:0;
        const cur=-weight-u[i0]-v[j];
        if(cur<minv[j]){minv[j]=cur;way[j]=j0}
        if(minv[j]<delta){delta=minv[j];j1=j}
      }
      for(let j=0;j<=cols;j++)if(used[j]){u[p[j]]+=delta;v[j]-=delta}else minv[j]-=delta;
      j0=j1;
    }while(p[j0]!==0);
    do{const j1=way[j0];p[j0]=p[j1];j0=j1}while(j0!==0);
  }
  const result=[];
  for(let j=1;j<=realCols;j++)if(p[j])result.push({li:p[j]-1,ri:j-1,score:scores[p[j]-1][j-1]});
  return result;
}
export function reconcile(left, right, threshold=.68) {
  const unusedLeft=new Set(left.map((_,i)=>i)),unusedRight=new Set(right.map((_,i)=>i)),exact=[],possible=[];

  // Reserve every exact agreement before making any spelling guess. Otherwise
  // an earlier typo such as “Jon” can steal the sole “John” from an exact John.
  for(const li of [...unusedLeft]){
    const normalized=clean(left[li]);
    const ri=normalized?[...unusedRight].find(i=>normalized===clean(right[i])):undefined;
    if(ri!==undefined){exact.push({left:left[li],right:right[ri]});unusedLeft.delete(li);unusedRight.delete(ri)}
  }

  // Choose the credible assignment with the greatest total likeness. Taking the
  // strongest edge first can strand two moderately strong pairs as leftovers.
  const edges=[];
  for(const li of unusedLeft)for(const ri of unusedRight){
    const score=likeness(left[li],right[ri]);
    if(score>=threshold)edges.push({li,ri,score});
  }
  const leftIds=[...unusedLeft].sort((a,b)=>clean(left[a]).localeCompare(clean(left[b]))||a-b);
  const rightIds=[...unusedRight].sort((a,b)=>clean(right[a]).localeCompare(clean(right[b]))||a-b);
  const scores=leftIds.map(li=>rightIds.map(ri=>{const score=likeness(left[li],right[ri]);return score>=threshold?score:0}));
  const chosen=bestAssignment(scores).filter(x=>x.score>0).map(x=>({li:leftIds[x.li],ri:rightIds[x.ri],score:x.score}));
  chosen.sort((a,b)=>b.score-a.score||a.li-b.li||a.ri-b.ri);
  for(const edge of chosen){
    const rivals=edges.filter(x=>!(x.li===edge.li&&x.ri===edge.ri) && (x.li===edge.li||x.ri===edge.ri) && x.score>=edge.score-.06);
    possible.push({
      left:left[edge.li],right:right[edge.ri],score:edge.score,
      ambiguous:rivals.length>0,
      alternatives:rivals.map(x=>x.li===edge.li?right[x.ri]:left[x.li])
    });
    unusedLeft.delete(edge.li);unusedRight.delete(edge.ri);
  }
  return {exact,possible,onlyLeft:[...unusedLeft].map(i=>left[i]),onlyRight:[...unusedRight].map(i=>right[i])};
}


export function reviewReport(result, decisions) {
  const accepted=[],onlyLeft=[...result.onlyLeft],onlyRight=[...result.onlyRight];
  result.possible.forEach((pair,i)=>{
    if(decisions[i]==='same')accepted.push(`${pair.left} -> ${pair.right}`);
    if(decisions[i]==='different'){onlyLeft.push(pair.left);onlyRight.push(pair.right)}
  });
  const section=(title,items)=>`${title} (${items.length})\n${items.length?items.map(x=>`- ${x}`).join('\n'):'- none'}`;
  const exact=result.exact.map(pair=>pair.left===pair.right?pair.left:`${pair.left} = ${pair.right}`);
  return [section('Accepted changes',accepted),section('Only earlier',onlyLeft),section('Only later',onlyRight),section('Exact agreements',exact)].join('\n\n');
}
