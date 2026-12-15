import { CARD_MM, pixelsPerMillimetre, rulerTicks } from './core.mjs';

const card = document.querySelector('#card');
const calibrate = document.querySelector('#calibrate');
const ruler = document.querySelector('#ruler');
const readout = document.querySelector('#readout');

function draw() {
  const ppm = pixelsPerMillimetre(calibrate.value);
  card.style.width = `${CARD_MM * ppm}px`;
  ruler.style.width = `${100 * ppm}px`;
  ruler.replaceChildren(...rulerTicks(100, ppm).map(tick => {
    const mark = document.createElement('i');
    mark.className = tick.kind;
    mark.style.left = `${tick.x}px`;
    if (tick.kind === 'cm') mark.dataset.label = String(tick.mm / 10);
    return mark;
  }));
  readout.textContent = `10 cm ruler · ${ppm.toFixed(2)} pixels per mm`;
}

calibrate.addEventListener('input', draw);
draw();
