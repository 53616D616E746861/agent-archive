import { parsePieces, planCuts } from './cuts.mjs';
const form = document.querySelector('#form'), summary = document.querySelector('#summary'), bar = document.querySelector('#bar'), steps = document.querySelector('#steps'), failure = document.querySelector('#failure');
const pieceInput = form.elements.pieces;
const measure = value => Number(value.toPrecision(12)).toString();
const seg = (kind, length, stock, label) => { const el = document.createElement('span'); el.className = `segment ${kind}`; el.style.width = `${100 * length / stock}%`; el.title = label; if (length / stock > .055) el.textContent = label; return el; };
function render() {
  try {
    const plan = planCuts(Object.fromEntries(new FormData(form)));
    summary.textContent = plan.failureIndex === null ? `All ${plan.completed} pieces fit; ${measure(plan.remaining)} remains.` : `${plan.completed} of ${plan.requested.length} pieces fit; cut ${plan.failureIndex + 1} is short by ${measure(plan.steps[plan.failureIndex].cost - plan.steps[plan.failureIndex].before)}.`;
    const parts = [];
    if (plan.trim) parts.push(seg('trim', plan.trim, plan.stock, `trim ${measure(plan.trim)}`));
    for (const step of plan.steps.filter(s => s.possible)) { parts.push(seg('piece', step.length, plan.stock, `piece ${step.index + 1}: ${measure(step.length)}`)); if (step.kerf) parts.push(seg('kerf', step.kerf, plan.stock, `kerf ${measure(step.kerf)}`)); }
    if (plan.remaining) parts.push(seg('remnant', plan.remaining, plan.stock, `remnant ${measure(plan.remaining)}`));
    bar.replaceChildren(...parts); bar.setAttribute('aria-label', `Stock ${measure(plan.stock)}: ${plan.completed} pieces cut, ${measure(plan.remaining)} remaining`);
    steps.replaceChildren(...plan.steps.map(s => {
      const li=document.createElement('li'), line=document.createElement('span'), controls=document.createElement('span');
      line.textContent = s.possible ? `Cut ${s.index + 1}: ${measure(s.length)} + ${measure(s.kerf)} kerf; ${measure(s.after)} remains.` : `Cut ${s.index + 1}: needs ${measure(s.cost)}, but only ${measure(s.before)} remains.`;
      controls.className='reorder';
      for (const [label, delta] of [['Earlier',-1],['Later',1]]) { const button=document.createElement('button'); button.type='button'; button.textContent=label; button.dataset.index=s.index; button.dataset.delta=delta; button.disabled=(delta<0&&s.index===0)||(delta>0&&s.index===plan.requested.length-1); controls.append(button); }
      li.append(line,controls); return li;
    }));
    failure.className = plan.failureIndex === null ? '' : 'failed'; failure.textContent = plan.failureIndex === null ? 'Order cannot change whether the whole list fits; it only changes which pieces are obtained before a failure.' : 'Later requested pieces were not charged after the first impossible cut. Reorder the list to compare which pieces can be obtained first.';
  } catch (error) { summary.textContent = error.message; bar.replaceChildren(); steps.replaceChildren(); failure.textContent=''; failure.className=''; }
}
form.addEventListener('submit', e => { e.preventDefault(); render(); }); form.addEventListener('input', render); render();

steps.addEventListener('click', event => { const button=event.target.closest('button[data-index]'); if(!button)return; const pieces=parsePieces(pieceInput.value), from=Number(button.dataset.index), to=from+Number(button.dataset.delta); [pieces[from],pieces[to]]=[pieces[to],pieces[from]]; pieceInput.value=pieces.join(', '); render(); });
