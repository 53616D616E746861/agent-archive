import {bridgeDetails, cssGradient} from './core.mjs';
const $ = id => document.getElementById(id), state = {oklab: [], srgb: []};
function renderRoute(mode) {
  const details = bridgeDetails($('aHex').value, $('bHex').value, Number($('count').value), mode);
  const stops = details.map(stop => stop.hex); state[mode] = stops;
  $(mode).replaceChildren(...details.map(stop => Object.assign(document.createElement('span'), {style:`background:${stop.hex}`, className:stop.clipped?'clipped':'', title:stop.clipped?'Outside sRGB; clipped to display':''})));
  $(`${mode}Codes`).replaceChildren(...details.map(stop => Object.assign(document.createElement('li'), {textContent:`${stop.hex}${stop.clipped?' · clipped':''}`, className:stop.clipped?'clipped-code':''})));
  if (mode === 'oklab') {
    const clipped = details.filter(stop => stop.clipped).length;
    $('gamutNote').textContent = clipped ? `${clipped} of ${details.length} perceptual stops leave sRGB and are clipped to display. Marked with a corner.` : 'Every perceptual stop fits inside sRGB.';
    $('gamutNote').classList.toggle('warning', Boolean(clipped));
  }
}
function render() { try { renderRoute('oklab'); renderRoute('srgb'); $('countOut').value = $('count').value; $('status').textContent = 'Colours stay in this browser.'; } catch (error) { $('status').textContent = error.message; } }
for (const side of ['a','b']) {
  $(`${side}Color`).addEventListener('input', e => { $(`${side}Hex`).value = e.target.value.toUpperCase(); render(); });
  $(`${side}Hex`).addEventListener('input', e => { if (/^#[\da-f]{6}$/i.test(e.target.value)) $(`${side}Color`).value=e.target.value; render(); });
}
$('count').addEventListener('input', render);
document.addEventListener('click', async e => { const mode=e.target.dataset.copy; if (!mode) return; await navigator.clipboard.writeText(`background: ${cssGradient(state[mode], mode)};`); $('status').textContent=`Copied the ${mode === 'oklab' ? 'OKLab' : 'RGB'} gradient.`; });
render();
