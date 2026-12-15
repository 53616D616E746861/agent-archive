#!/usr/bin/env node
import {readFileSync} from 'node:fs';
import {createInterface} from 'node:readline';
import {session,replay,command,observe,render,exportReplay,help} from './text.mjs';
const args=process.argv.slice(2);let json=false,current=session();
try {
 for(let i=0;i<args.length;i++){
  if(args[i]==='--json')json=true;
  else if(args[i]==='--replay'&&args[i+1]){
   const source=readFileSync(args[++i],'utf8');
   if(source.length>8192)throw Error('Replay file exceeds 8192 characters.');
   current=replay(JSON.parse(source));
  }else if(args[i]==='--help'){console.log(help);process.exit(0);}
  else throw Error(`Unknown or incomplete option: ${args[i]}`);
 }
}catch(e){console.error(e.message);process.exit(1);}
function output(error=null,extra={},full=false){
 if(json)console.log(JSON.stringify({ok:!error,...(error?{error}:{}),...observe(current),...extra}));
 else console.log([error?`Not applied: ${error}`:'',extra.help||'',extra.replay?JSON.stringify(extra.replay):render(current,{full})].filter(Boolean).join('\n'));
}
if(!json)console.log('TIDEKEEPER — text helm\n'+help+'\n');
output(null,{},true);
const lines=createInterface({input:process.stdin,crlfDelay:Infinity});
for await (const line of lines){
 const input=line.trim();if(!input)continue;if(input==='quit')break;
 try {current=command(current,input);output(null,input==='export'?{replay:exportReplay(current)}:input==='help'?{help}:{},['look','restart'].includes(input));}
 catch(e){output(e.message);}
}

// readline closure alone leaves a TTY stdin resumed after quit.
lines.close();
process.stdin.pause();
