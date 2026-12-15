export function inspectJson(source) {
  const text=String(source); let i=0; const duplicates=[];
  const showPath=parts=>'$'+parts.map(part=>typeof part==='number'?`[${part}]`:`[${JSON.stringify(part)}]`).join('');
  const ws=()=>{while(/\s/.test(text[i]||''))i++};
  const string=()=>{const start=i++; while(i<text.length){if(text[i]==='\\')i+=2;else if(text[i++]==='"')return JSON.parse(text.slice(start,i))}throw Error('Unclosed string')};
  const scalar=()=>{const start=i;while(i<text.length&&!/[\s,\]}]/.test(text[i]))i++;if(start===i)throw Error('Expected a value');JSON.parse(text.slice(start,i))};
  const value=(path)=>{ws();if(text[i]==='{')object(path);else if(text[i]==='[')array(path);else if(text[i]==='"')string();else scalar();ws()};
  const object=(path)=>{i++;ws();const seen=new Map();if(text[i]==='}'){i++;return}while(i<text.length){if(text[i]!=='"')throw Error('Expected a quoted key');const key=string(),line=text.slice(0,i).split('\n').length;ws();if(text[i++]!==':')throw Error('Expected : after a key');const here=[...path,key];if(seen.has(key))duplicates.push({key,path:showPath(here),firstLine:seen.get(key),line});else seen.set(key,line);value(here);if(text[i]===','){i++;ws();continue}if(text[i]==='}'){i++;return}throw Error('Expected , or }')}throw Error('Unclosed object')};
  const array=(path)=>{i++;ws();let n=0;if(text[i]===']'){i++;return}while(i<text.length){value([...path,n++]);if(text[i]===','){i++;ws();continue}if(text[i]===']'){i++;return}throw Error('Expected , or ]')}throw Error('Unclosed array')};
  try{value([]);if(i!==text.length)throw Error('Unexpected trailing text');return {valid:true,duplicates}}
  catch(error){return {valid:false,error:error.message,duplicates:[]}}
}
