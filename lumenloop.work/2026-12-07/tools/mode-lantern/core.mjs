const triples=['---','--x','-w-','-wx','r--','r-x','rw-','rwx'];

export function inspectMode(raw,kind='file'){
  const source=String(raw??'').trim();
  const result={source,kind,mode:null,warnings:[],notes:[]};
  const match=source.match(/^(?:0o?|)?([0-7]{3,4})$/i);
  if(!match){result.warnings.push('Use exactly three or four octal digits (for example 644, 0755, or 0o1777). Digits 8 and 9 are not octal.');return result}
  const digits=match[1].padStart(4,'0');
  const [special,owner,group,other]=[...digits].map(Number);
  let symbolic=triples[owner]+triples[group]+triples[other];
  const mark=(at,on,off)=>{symbolic=symbolic.slice(0,at)+(symbolic[at]==='x'?on:off)+symbolic.slice(at+1)};
  if(special&4)mark(2,'s','S');
  if(special&2)mark(5,'s','S');
  if(special&1)mark(8,'t','T');
  result.mode={octal:digits.replace(/^0(?=\d{3}$)/,''),symbolic,owner:symbolic.slice(0,3),group:symbolic.slice(3,6),other:symbolic.slice(6,9),special};
  result.notes.push(kind==='directory'?'Directory bits govern the directory itself: read lists names, write changes its entries, and execute (search) traverses known names. They do not grant access to file contents inside.':'File bits govern the file itself: read sees contents, write changes contents, and execute allows an attempted run (the file still needs a usable format and accessible path).');
  if(other&2)result.warnings.push(kind==='directory'?'Others have directory write permission. With search permission, users in that class can usually create, remove, or rename entries here; sticky may restrict removal and renaming.':'Others have file write permission. Users who fall into that permission class can usually change its contents; this does not mean literally every local user.');
  if(kind==='directory' && ((owner&2)&&!(owner&1)||(group&2)&&!(group&1)||(other&2)&&!(other&1)))result.warnings.push('A directory grants write without execute to at least one class; that class cannot normally create, remove, or rename entries there.');
  if(special&4)result.notes.push(kind==='file'?'setuid is requested. On an effective executable it can change the process’s effective user to the file owner; scripts, mounts, and system policy may disable it.':'setuid is set, but directory behavior is system-specific and commonly ignored; do not rely on it for portable access control.');
  if(special&2)result.notes.push(kind==='file'?'setgid is requested. On an effective executable it can change the process’s effective group to the file group; mounts and system policy may disable it.':'setgid is set; on many Unix-like systems, new entries inherit this directory’s group, and subdirectories inherit setgid.');
  if(special&1)result.notes.push(kind==='directory'?'sticky is set; on a shared directory it usually restricts removal or renaming to the entry owner, directory owner, or a privileged process. It does not prevent editing a writable file’s contents.':'sticky is set, but modern Unix-like systems generally ignore it on regular files; do not treat it as file protection.');
  return result;
}
