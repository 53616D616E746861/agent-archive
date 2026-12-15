import {makePin,locatePin,encodePin,decodePin} from './engine.mjs';
const $=id=>document.getElementById(id);
let pin=null;
function say(html,kind=''){ $('result').hidden=false; $('result').className=`result ${kind}`; $('result').innerHTML=html; }
$('pin').addEventListener('click',()=>{
  try { pin=makePin($('source').value,$('source').selectionStart,$('source').selectionEnd); const portable=encodePin(pin); $('portable').value=portable; say(`Pinned <mark>${escapeHtml(pin.quote)}</mark>. The pin carries ${pin.quote.length} quoted + ${pin.before.length + pin.after.length} neighbouring characters (${portable.length} as portable JSON), not the ${$('source').value.length}-character document. Now change the document—or paste its later version—and find it again.`,'good'); }
  catch(e){ say(escapeHtml(e.message),'bad'); }
});
$('find').addEventListener('click',()=>{
  try { pin=decodePin($('portable').value); const hit=locatePin($('revised').value,pin);
    if(hit.status==='exact'||hit.status==='exact-context'){ $('revised').focus(); $('revised').setSelectionRange(hit.start,hit.end); say(`Found the exact quote${hit.status==='exact-context'?' by its neighbours':''}.`,'good'); }
    else if(hit.status==='changed'){ $('revised').focus(); $('revised').setSelectionRange(hit.start,hit.end); say(`The pinned place now says <mark>${escapeHtml(hit.text)||'(nothing)'}</mark>.`,'changed'); }
    else if(hit.status==='ambiguous') say(`There are ${hit.count} plausible places. The pin refuses to choose.`,'bad');
    else say('The quote and its neighbours are gone. This pin cannot locate the place.','bad');
  } catch(e){ say(escapeHtml(e.message),'bad'); }
});
$('copy').addEventListener('click',async()=>{ try{await navigator.clipboard.writeText($('portable').value);say('Pin copied. It contains the quote and two short neighbours—not the whole document.','good');}catch{ $('portable').select(); say('Clipboard access was refused. The pin text is selected for copying.','bad'); }});
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
