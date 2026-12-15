const HEADER = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(?: (.*))?$/;

export function parsePatch(text) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  let i = 0;
  while (i < lines.length && !lines[i].startsWith('--- ')) i++;
  if (i === lines.length || !lines[i + 1]?.startsWith('+++ ')) throw new Error('Expected one ---/+++ file header.');
  const oldFile = lines[i].slice(4).split('\t')[0];
  const newFile = lines[i + 1].slice(4).split('\t')[0];
  i += 2;
  const hunks = [];
  while (i < lines.length) {
    if (lines[i] === '') { i++; continue; }
    const match = HEADER.exec(lines[i]);
    if (!match) throw new Error(`Unsupported patch line: ${lines[i]}`);
    const hunk = { oldStart:+match[1], oldCount:match[2]===undefined?1:+match[2], newStart:+match[3], newCount:match[4]===undefined?1:+match[4], label:match[5]||'', lines:[] };
    i++;
    while (i < lines.length && !lines[i].startsWith('@@ ')) {
      const line = lines[i];
      if (line === '\\ No newline at end of file') {
        const previous=hunk.lines.at(-1);
        if (!previous) throw new Error('No-newline marker has no preceding hunk line.');
        previous.noNewline=true; i++; continue;
      }
      if (![' ', '+', '-'].includes(line[0])) {
        if (line === '') break;
        throw new Error(`Unsupported hunk line: ${line}`);
      }
      hunk.lines.push({kind:line[0], text:line.slice(1)}); i++;
    }
    const oldSeen=hunk.lines.filter(x=>x.kind!=='+' ).length;
    const newSeen=hunk.lines.filter(x=>x.kind!=='-' ).length;
    if (oldSeen!==hunk.oldCount || newSeen!==hunk.newCount) throw new Error(`Hunk count mismatch: header says ${hunk.oldCount}/${hunk.newCount}, body has ${oldSeen}/${newSeen}.`);
    hunks.push(hunk);
  }
  if (!hunks.length) throw new Error('No hunks found.');
  return {oldFile,newFile,hunks};
}

export function applySelection(original, patch, selected = patch.hunks.map(()=>true)) {
  const hadFinalNewline = original.endsWith('\n');
  const source = original === '' ? [] : original.replace(/\r\n?/g,'\n').split('\n');
  if (hadFinalNewline) source.pop();
  const out=[]; let cursor=0, resultFinalNewline=hadFinalNewline;
  patch.hunks.forEach((h,index)=>{
    const target=Math.max(0,h.oldStart-1);
    if (target < cursor) throw new Error(`Hunk ${index+1} overlaps an earlier hunk.`);
    out.push(...source.slice(cursor,target));
    let p=target;
    for (const line of h.lines) {
      if (line.kind==='+' ) { if(selected[index]) out.push(line.text); continue; }
      if (source[p]!==line.text) throw new Error(`Hunk ${index+1} does not match original line ${p+1}.`);
      if (line.kind===' ' || !selected[index]) out.push(source[p]);
      p++;
    }
    const boundaryLines=h.lines.filter(line=>line.noNewline);
    if (boundaryLines.length) {
      const oldNoNewline=boundaryLines.some(line=>line.kind!=='+' );
      const newNoNewline=boundaryLines.some(line=>line.kind!=='-' );
      if (p!==source.length) throw new Error(`Hunk ${index+1} has a no-newline marker away from the end of the original.`);
      if (hadFinalNewline===oldNoNewline) throw new Error(`Hunk ${index+1} disagrees with the original end-of-file newline.`);
      if (selected[index]) resultFinalNewline=!newNoNewline;
    }
    if (selected[index] && p===source.length && !boundaryLines.length) resultFinalNewline=true;
    cursor=p;
  });
  out.push(...source.slice(cursor));
  return out.length ? out.join('\n') + (resultFinalNewline ? '\n' : '') : '';
}
