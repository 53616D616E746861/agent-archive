import{timestamps,classify,ageLabel}from'./core.mjs';
const $=id=>document.getElementById(id), input=$('input'),now=$('now'),hours=$('hours'),out=$('results'),status=$('status'),zone=$('zone');
now.value=new Date().toISOString().slice(0,16);
zone.textContent=`Reference uses this browser's local zone (${Intl.DateTimeFormat().resolvedOptions().timeZone||'local time'}).`;
$('inspect').addEventListener('click',()=>{
  out.replaceChildren();
  try{
    const data=JSON.parse(input.value), nowMs=new Date(now.value).getTime(), stale=Number(hours.value);
    if(!now.value||!hours.value||!Number.isFinite(nowMs)||!Number.isFinite(stale)||stale<0)throw new Error('Choose a valid reference time and non-negative threshold.');
    const rows=timestamps(data);
    for(const row of rows){
      const verdict=classify(row.ms,nowMs,stale),li=document.createElement('li');li.className=verdict.status;
      li.innerHTML=`<code></code><strong></strong><span class="age"></span><span class="meaning"></span>`;
      li.querySelector('code').textContent=row.pointer;li.querySelector('strong').textContent=verdict.status;li.querySelector('.age').textContent=ageLabel(verdict.ageHours);li.querySelector('.meaning').textContent=`${row.kind} · ${row.value} · ${new Date(row.ms).toISOString()}`;out.append(li);
    }
    status.textContent=rows.length?`${rows.length} timestamp${rows.length===1?'':'s'} found. “Stale” means older than ${stale} hours.`:'No strict ISO timestamps found.';
  }catch(e){status.textContent=`Could not inspect: ${e.message}`}
});
