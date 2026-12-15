const ISO=/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,6})?)?(?:Z|[+-]\d{2}:?\d{2}))?$/;

function hasRealCalendarDate(value){
  const [year,month,day]=value.slice(0,10).split('-').map(Number);
  const probe=new Date(Date.UTC(year,month-1,day));
  return probe.getUTCFullYear()===year&&probe.getUTCMonth()===month-1&&probe.getUTCDate()===day;
}

export function isIsoTimestamp(value){
  return typeof value==='string'&&ISO.test(value)&&hasRealCalendarDate(value)&&Number.isFinite(Date.parse(value));
}

export function pointer(parts){return '/'+parts.map(x=>String(x).replace(/~/g,'~0').replace(/\//g,'~1')).join('/')}

export function timestamps(value,parts=[]){
  if(isIsoTimestamp(value)){
    const kind=!value.includes('T')?'calendar date → UTC midnight':value.endsWith('Z')?'UTC instant':'offset instant';
    return [{pointer:pointer(parts),value,ms:Date.parse(value),kind}];
  }
  if(!value||typeof value!=='object') return [];
  return Object.entries(value).flatMap(([key,child])=>timestamps(child,[...parts,key]));
}

export function classify(ms,nowMs,staleHours){
  const ageHours=(nowMs-ms)/36e5;
  const status=ageHours<0?'future':ageHours>staleHours?'stale':'fresh';
  return {ageHours,status};
}

export function ageLabel(hours){
  const future=hours<0,n=Math.abs(hours);
  const amount=n<1?`${Math.round(n*60)} min`:n<48?`${n.toFixed(1)} h`:`${(n/24).toFixed(1)} d`;
  return future?`in ${amount}`:`${amount} ago`;
}
