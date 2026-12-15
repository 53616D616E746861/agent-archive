// Binary drawdown convention: 1 = vertical warp above horizontal weft.
export function validate(grid) {
  if (!Array.isArray(grid) || grid.length < 1 || grid.length > 32 ||
      !Array.isArray(grid[0]) || grid[0].length < 1 || grid[0].length > 32 ||
      grid.some(row => !Array.isArray(row) || row.length !== grid[0].length || row.some(v => v !== 0 && v !== 1)))
    throw new Error('Expected a rectangular binary grid, at most 32 × 32.');
}
export function cyclicRuns(line) {
  if (!line.length || line.some(v => v !== 0 && v !== 1)) throw new Error('Expected a nonempty binary line.');
  const n = line.length;
  const start = line.findIndex((v, i) => v !== line[(i + n - 1) % n]);
  if (start < 0) return [{value:line[0],length:Infinity,indices:line.map((_,i)=>i),wrap:true}];
  const runs=[];
  for (let step=0;step<n;) {
    const value=line[(start+step)%n], indices=[];
    do { indices.push((start+step)%n); step++; } while(step<n && line[(start+step)%n]===value);
    runs.push({value,length:indices.length,indices,wrap:indices.some((v,i)=>i>0 && v<indices[i-1])});
  }
  return runs;
}
export function analyze(grid, limit=3) {
  validate(grid);
  if (!Number.isInteger(limit) || limit<1 || limit>31) throw new Error('Run limit must be 1–31.');
  const h=grid.length,w=grid[0].length,runs=[];
  for(const axis of ['row','column']) {
    const count=axis==='row'?h:w;
    for(let line=0;line<count;line++) {
      const bits=axis==='row'?grid[line]:grid.map(row=>row[line]);
      for(const run of cyclicRuns(bits)) runs.push({...run,axis,line,
        face:axis==='row'?(run.value===0?'front':'back'):(run.value===1?'front':'back'),
        thread:axis==='row'?'weft':'warp',
        cells:run.indices.map(i=>axis==='row'?[line,i]:[i,line])});
    }
  }
  const bad=runs.filter(r=>r.length>limit);
  // Count cyclic monochrome windows of limit+1 crossings. Finite and bounded
  // even for all-one lines. Zero iff every cyclic run is within the limit.
  const score=bad.reduce((sum,r)=>sum+(r.length===Infinity?r.indices.length:r.length-limit),0);
  return {runs,bad,score,unbounded:runs.filter(r=>r.length===Infinity).length,
    longest:Math.max(...runs.map(r=>r.length))};
}
export function flipped(grid,r,c) { const next=grid.map(row=>row.slice()); next[r][c]=1-next[r][c]; return next; }
export function suggest(grid,pins,limit=3,maxChanges=1) {
  if (![1,2].includes(maxChanges)) throw new Error("Repair budget must be 1 or 2.");
  const before=analyze(grid,limit); let best=null;
  for(let r=0;r<grid.length;r++)for(let c=0;c<grid[0].length;c++) {
    if(pins.has(`${r},${c}`))continue;
    const next=flipped(grid,r,c),after=analyze(next,limit);
    if(after.score<before.score && (!best || after.score<best.after.score))best={r,c,changes:[[r,c]],next,before,after};
  }
  // Prefer the smallest intervention; pairs only help when single descent stalls.
  if(best || maxChanges===1 || before.score===0)return best;
  const cells=[];
  for(let r=0;r<grid.length;r++)for(let c=0;c<grid[0].length;c++)if(!pins.has(`${r},${c}`))cells.push([r,c]);
  for(let i=0;i<cells.length;i++)for(let j=i+1;j<cells.length;j++) {
    const [r,c]=cells[i],[s,t]=cells[j];
    const next=flipped(flipped(grid,r,c),s,t),after=analyze(next,limit);
    if(after.score<before.score && (!best || after.score<best.after.score))best={changes:[cells[i],cells[j]],next,before,after};
  }
  return best;
}
export function sample(name='edge') {
  if(name==='paired')return [[0,1,1,1],[0,0,1,1],[1,1,0,0],[1,0,0,0]];
  const grid=Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>(r+c)%2));
  if(name==='edge')grid[0]=[1,1,0,1,0,1,1,1];
  if(name==='twill')return grid.map((row,r)=>row.map((_,c)=>Number((c-r+8)%4<2)));
  if(name==='unbound')grid[0].fill(1);
  return grid;
}
