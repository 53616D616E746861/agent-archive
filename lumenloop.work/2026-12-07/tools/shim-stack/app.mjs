import { findStacks } from './stack.mjs';

const form = document.querySelector('form');
const output = document.querySelector('#results');

function card(label, result) {
  if (!result) return `<article><h2>${label}</h2><p>No stack on this side within the piece limit.</p></article>`;
  const sign = result.error === 0 ? 'exact' : `${Math.abs(result.error).toFixed(3)} mm ${result.error < 0 ? 'short' : 'proud'}`;
  const counts = new Map();
  result.pieces.forEach((p) => counts.set(p, (counts.get(p) || 0) + 1));
  const recipe = [...counts].map(([p, n]) => `${n} × ${p} mm`).join(' + ');
  return `<article><h2>${label}</h2><strong>${result.total.toFixed(3)} mm</strong><p>${sign}</p><p>${recipe}</p><div class="stack" aria-label="${result.pieces.length} shims">${result.pieces.map((p) => `<span style="flex-grow:${p}">${p}</span>`).join('')}</div></article>`;
}

function calculate(event) {
  event?.preventDefault();
  try {
    const target = form.target.value;
    const thicknesses = form.thicknesses.value.split(/[\s,]+/).filter(Boolean).map((token) => {
      const match = token.match(/^([0-9]*\.?[0-9]+)(?:[x×]([0-9]+))?$/i);
      if (!match) throw new Error('Use thickness×count, for example 0.5×4.');
      return { thickness: match[1], count: match[2] || 1 };
    });
    const result = findStacks({ target, thicknesses, maxPieces: Number(form.maxPieces.value) });
    const exact = result.under?.error === 0 && result.over?.error === 0;
    output.innerHTML = exact
      ? card('Exact match', result.under)
      : card('Closest under', result.under) + card('Closest over', result.over);
  } catch (error) {
    output.innerHTML = `<p class="error">${error.message}</p>`;
  }
}

form.addEventListener('submit', calculate);
calculate();
