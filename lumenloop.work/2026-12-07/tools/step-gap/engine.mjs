const marker = /^(\s*)(\d+)([.)])(?:\s+|$)/;

export function inspectSteps(text) {
  const found = String(text).replace(/\r\n?/g, '\n').split('\n').flatMap((line, i) => {
    const m = line.match(marker);
    return m ? [{ line: i + 1, indent: m[1].replace(/\t/g, '    ').length, number: Number(m[2]), style: m[3], text: line.slice(m[0].length) }] : [];
  });
  if (!found.length) return { valid:false, reason:'none', found, issues:[] };
  const baseline = Math.min(...found.map(x => x.indent));
  const steps = found.filter(x => x.indent === baseline);
  const excluded = found.filter(x => x.indent > baseline);
  const styles = new Set(steps.map(x => x.style));
  if (styles.size > 1) return { valid:false, reason:'mixed-style', found, steps, excluded, issues:[] };
  const issues=[];
  for (let i=1;i<steps.length;i++) {
    const previous=steps[i-1], current=steps[i];
    if (current.number === previous.number) issues.push({kind:'duplicate',line:current.line,number:current.number});
    else if (current.number < previous.number) issues.push({kind:'backward',line:current.line,from:previous.number,to:current.number});
    else if (current.number > previous.number + 1) issues.push({kind:'gap',line:current.line,from:previous.number,to:current.number,missing:Array.from({length:current.number-previous.number-1},(_,j)=>previous.number+j+1)});
  }
  return { valid:true, reason:null, found, steps, excluded, issues };
}
