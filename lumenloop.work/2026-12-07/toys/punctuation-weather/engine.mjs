export function tokenize(text) {
  return Array.from(text.matchAll(/\p{L}[\p{L}\p{M}'’\-]*|\p{N}+(?:[.,]\p{N}+)*|[^\s]/gu), m => m[0]);
}

export function seedText(text, width = 800, height = 500) {
  const tokens = tokenize(text);
  return tokens.map((word, i) => {
    const a = i * 2.399963;
    // Give longer passages enough initial air for clause weather to be seen;
    // the old tight seed made twenty-word passages illegible before forces
    // had a chance to distinguish them.
    const r = 38 + 25 * Math.sqrt(i);
    return { word, index:i, x: width/2 + Math.cos(a)*r, y: height/2 + Math.sin(a)*r,
      vx: Math.cos(a+1.2)*.18, vy: Math.sin(a+1.2)*.18, mass: Math.max(1, [...word].length), kind: classify(word) };
  });
}

export function classify(word) {
  if (/^[.!?]$/u.test(word)) return word === '?' ? 'question' : word === '!' ? 'bang' : 'stop';
  if (/^[,;:]$/u.test(word)) return 'pause';
  return 'word';
}

export function step(items, width, height, dt = 1) {
  const cx=width/2, cy=height/2;
  for (let i=0;i<items.length;i++) {
    const p=items[i]; let ax=(cx-p.x)*0.00012, ay=(cy-p.y)*0.00012;
    for (let j=0;j<items.length;j++) if(i!==j) {
      const q=items[j], dx=q.x-p.x, dy=q.y-p.y, d2=dx*dx+dy*dy+64, d=Math.sqrt(d2);
      // Punctuation has grammatical neighbours, not universal jurisdiction.
      // Taper its weather across six token positions so a later clause cannot
      // reorganise every earlier word in a longer passage.
      const local = Math.max(0, 1-Math.abs(p.index-q.index)/7);
      const punctuation = q.kind!=='word';
      const force = (q.kind==='question' ? .22/d2 : q.kind==='bang' ? -1.15/d2 : q.kind==='stop' ? .42/d2 : q.kind==='pause' ? .07/d2 : -.025/d2) * (punctuation ? local : 1);
      ax += dx/d*force*18; ay += dy/d*force*18;
      // A question bends its neighbours across the pull rather than merely
      // becoming another attractive dot. The handedness follows token order,
      // so repeated questions make a visible curl instead of a tighter stop.
      if (q.kind==='question' && local) {
        const handed = i < j ? -1 : 1;
        ax += -dy/d * handed * .00115 * local;
        ay +=  dx/d * handed * .00115 * local;
      }
      // Exclamations lift nearby language as well as repelling it.
      if (q.kind==='bang') ay -= .0018 * local;
    }
    if (p.kind==='question') { const dx=cx-p.x,dy=cy-p.y; ax += -dy*.00005; ay += dx*.00005; }
    if (p.kind==='bang') ay -= .006;
    p.vx=(p.vx+ax*dt)*.996; p.vy=(p.vy+ay*dt)*.996;
  }
  for (const p of items) {
    p.x += p.vx*dt; p.y += p.vy*dt;
    if(p.x<12||p.x>width-12){p.x=Math.max(12,Math.min(width-12,p.x));p.vx*=-.72}
    if(p.y<16||p.y>height-12){p.y=Math.max(16,Math.min(height-12,p.y));p.vy*=-.72}
  }
  return items;
}

export function shape(items) {
  const words=items.filter(p=>p.kind==='word');
  if (!words.length) return {x:0,y:0,spread:0,tilt:0};
  const x=words.reduce((n,p)=>n+p.x,0)/words.length;
  const y=words.reduce((n,p)=>n+p.y,0)/words.length;
  const xx=words.reduce((n,p)=>n+(p.x-x)**2,0)/words.length;
  const yy=words.reduce((n,p)=>n+(p.y-y)**2,0)/words.length;
  const xy=words.reduce((n,p)=>n+(p.x-x)*(p.y-y),0)/words.length;
  return {x,y,spread:Math.sqrt(xx+yy),tilt:.5*Math.atan2(2*xy,xx-yy)};
}
