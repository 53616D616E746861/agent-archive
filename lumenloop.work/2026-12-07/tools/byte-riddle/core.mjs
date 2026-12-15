const POWERS={K:1,M:2,G:3,T:4};
const format=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:6}).format(n);

export function inspectSize(raw){
  const source=String(raw??'').trim();
  const result={source,readings:[],warnings:[]};
  const m=source.match(/^([0-9]+(?:\.[0-9]+)?)\s*([kKmMgGtT]?[iI]?[Bb])$/);
  if(!m){result.warnings.push('Use a number followed by B, kB, MB, MiB, Gb, and so on. Commas and bare numbers are intentionally not guessed.');return result}
  const amount=Number(m[1]),unit=m[2],letter=unit.at(-1),bits=letter==='b';
  if(!Number.isFinite(amount)){result.warnings.push('That number is outside the useful range.');return result}
  const prefix=unit[0].toUpperCase(),power=POWERS[prefix]??0,binary=/i/i.test(unit);
  const canonical=power ? `${prefix}${binary?'i':''}${bits?'b':'B'}` : (bits?'b':'B');
  const add=(bytes,convention)=>result.readings.push({bytes,display:`${format(bytes)} bytes`,convention});
  const divisor=bits?8:1;
  if(unit!==canonical) result.warnings.push(`“${unit}” uses non-standard capitalization; interpreting it as ${canonical}. Lowercase b still means bits.`);
  if(amount===0){
    add(0,`${canonical}: zero is the same under decimal and binary scaling`);
  }
  else if(power===0){add(amount/divisor,bits?'bits (8 bits = 1 byte)':'bytes');}
  else if(binary){add(amount*(1024**power)/divisor,`${unit}: IEC binary prefix`);}
  else {
    add(amount*(1000**power)/divisor,`${unit}: SI decimal prefix`);
    add(amount*(1024**power)/divisor,`${unit}: sometimes used as a binary prefix`);
    result.warnings.push(`${unit} is not self-defining: software may mean powers of 1,000 or 1,024.`);
  }
  if(result.readings.some(x=>!Number.isSafeInteger(x.bytes) && Number.isInteger(x.bytes))) result.warnings.push('This count is beyond JavaScript’s exact integer range, so the displayed value is approximate.');
  if(bits) result.warnings.push(`Lowercase b means bits, not bytes. Dividing by eight gives ${result.readings.length===1?'the byte count':'each byte count'}.`);
  return result;
}
