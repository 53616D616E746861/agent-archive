import { TAU, polarPoint, snapAngle, sameAngle, noteFromRadius, crossed, nearestBell } from './engine.mjs';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const play = document.querySelector('#play');
const clear = document.querySelector('#clear');
const remove = document.querySelector('#remove');
const tempo = document.querySelector('#tempo');
const status = document.querySelector('#status');
let bells = [], angle = -Math.PI / 2, last = performance.now(), running = false, frame = null, audio, master, dragging = null, dragPointer = null, removing = false, lastPreview = 0;

function audioBus() {
  if (master) return master;
  audio ||= new AudioContext();
  // Several cans can occupy the same angle. Catch that musically useful pile-up
  // here rather than letting three modes per can clip the output device.
  const compressor = audio.createDynamicsCompressor();
  compressor.threshold.value = -18;
  compressor.knee.value = 12;
  compressor.ratio.value = 6;
  compressor.attack.value = .003;
  compressor.release.value = .18;
  const gain = audio.createGain();
  gain.gain.value = .82;
  compressor.connect(gain).connect(audio.destination);
  master = compressor;
  return master;
}

function fit() {
  const size = Math.min(680, canvas.parentElement.clientWidth);
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = size * ratio; canvas.height = size * ratio;
  canvas.style.width = canvas.style.height = `${size}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const { cx, cy, min, max } = geometry();
  bells.forEach(bell => {
    bell.radius = min + ((84 - bell.note) / 36) * (max - min);
    Object.assign(bell, polarPoint(cx, cy, bell.radius, bell.angle));
  });
  draw();
}

function geometry() {
  const size = canvas.clientWidth, cx = size / 2, cy = size / 2;
  return { size, cx, cy, min: size * .16, max: size * .44 };
}

function place(event) {
  // A second finger must not steal or redirect a drag already in progress.
  // Pointer capture routes events to the canvas, but it does not distinguish
  // the captured pointer from other simultaneous touches for us.
  if (dragging !== null && event.pointerId !== dragPointer) return;
  const rect = canvas.getBoundingClientRect();
  const { cx, cy, min, max } = geometry();
  const x = event.clientX - rect.left, y = event.clientY - rect.top;
  const hit = nearestBell(bells, x, y);
  if (event.type === 'pointerdown' && removing) {
    // A miss is common on a small touch screen. Keep removal armed so the
    // player can correct the tap instead of having to travel back to the
    // control between attempts.
    if (hit !== null) {
      bells.splice(hit, 1);
      removing = false; remove.setAttribute('aria-pressed', 'false'); remove.textContent = 'Remove a can';
    }
    status.textContent = hit === null ? 'No can there — try another.' : `${bells.length} can${bells.length === 1 ? '' : 's'} hanging.`;
    draw(); return;
  }
  if (event.type === 'pointerdown' && hit !== null) {
    dragging = hit; dragPointer = event.pointerId; ring(bells[hit]); lastPreview = performance.now();
    try { canvas.setPointerCapture(event.pointerId); } catch {} return;
  }
  const a = snapAngle(Math.atan2(y - cy, x - cx)), r = Math.max(min, Math.min(max, Math.hypot(x - cx, y - cy)));
  const p = polarPoint(cx, cy, r, a);
  const bell = { ...p, angle: a, radius: r, note: noteFromRadius(r, min, max), glow: 0 };
  bells.push(bell); ring(bell); lastPreview = performance.now();
  status.textContent = `${bells.length} can${bells.length === 1 ? '' : 's'} hanging.`;
  draw();
}

canvas.addEventListener('pointerdown', place);
canvas.addEventListener('pointermove', event => {
  if (dragging === null || event.pointerId !== dragPointer) return;
  const rect = canvas.getBoundingClientRect(), { cx, cy, min, max } = geometry();
  const x = event.clientX - rect.left, y = event.clientY - rect.top;
  const a = snapAngle(Math.atan2(y - cy, x - cx)), r = Math.max(min, Math.min(max, Math.hypot(x - cx, y - cy)));
  const bell = bells[dragging], note = noteFromRadius(r, min, max), changedNote = note !== bell.note;
  Object.assign(bell, polarPoint(cx, cy, r, a), { angle: a, radius: r, note });
  if (changedNote && performance.now() - lastPreview > 70) { ring(bell); lastPreview = performance.now(); }
  draw();
});
function endDrag(event) {
  if (event.pointerId !== dragPointer) return;
  dragging = null; dragPointer = null;
}
function cancelDrag() {
  if (dragPointer !== null) {
    try { canvas.releasePointerCapture(dragPointer); } catch {}
  }
  dragging = null; dragPointer = null;
}
canvas.addEventListener('pointerup', endDrag);
// Touch streams can be cancelled by scrolling, browser chrome or an incoming
// gesture. Do not leave that interrupted finger logically attached to a can.
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('lostpointercapture', endDrag);
canvas.addEventListener('contextmenu', event => {
  event.preventDefault(); const rect = canvas.getBoundingClientRect();
  const hit = nearestBell(bells, event.clientX - rect.left, event.clientY - rect.top);
  // A long press can begin as a captured drag and then become a context menu.
  // End that gesture before deleting its bell, or the following move still
  // addresses the removed array slot.
  cancelDrag();
  if (hit !== null) bells.splice(hit, 1); status.textContent = `${bells.length} cans hanging.`; draw();
});

function ring(bell) {
  audio ||= new AudioContext();
  const output = audioBus();
  const now = audio.currentTime, fundamental = 440 * 2 ** ((bell.note - 69) / 12);
  const { min, max } = geometry();
  const depth = (bell.radius - min) / (max - min);
  // A can is not a polite triangle wave. Three non-harmonic modes make a
  // recognisable little clang; low, outer cans ring longer while inner cans
  // stay brief enough that dense patterns do not become soup.
  const decay = .24 + depth * .42;
  // Let the orbit exist in the ears as well as on the canvas. Keep the pan
  // narrower than the full stereo field so headphones do not turn the toy
  // into a left/right switch, while opposite cans remain easy to distinguish.
  const pan = Math.cos(bell.angle) * .72;
  [[1, .11], [2.73, .042], [5.31, .018]].forEach(([multiple, peak], index) => {
    const osc = audio.createOscillator(), gain = audio.createGain();
    const panner = audio.createStereoPanner();
    panner.pan.value = pan;
    osc.type = 'sine'; osc.frequency.value = fundamental * multiple;
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak * (1 - depth * index * .12), now + .006);
    gain.gain.exponentialRampToValueAtTime(.0001, now + decay / (1 + index * .32));
    osc.connect(gain).connect(panner).connect(output); osc.start(now); osc.stop(now + decay + .03);
  });
  bell.glow = 1;
}

function tick(now) {
  frame = null;
  const previous = angle, beatsPerSecond = Number(tempo.value) / 60;
  angle += ((now - last) / 1000) * beatsPerSecond * TAU / 4; last = now;
  bells.forEach(b => { if (crossed(previous, angle, b.angle)) ring(b); b.glow *= .91; });
  draw(); if (running) frame = requestAnimationFrame(tick);
}

play.addEventListener('click', () => {
  running = !running; play.textContent = running ? 'Pause sweep' : 'Start sweep';
  play.setAttribute('aria-pressed', String(running)); last = performance.now();
  // `crossed` deliberately excludes the interval's starting edge. Sound the
  // can already under the needle when playback begins, or the visible downbeat
  // at twelve o'clock waits a whole bar on the first run.
  if (running) {
    bells.forEach(bell => { if (sameAngle(bell.angle, angle)) ring(bell); });
    frame = requestAnimationFrame(tick);
  } else {
    // Stop the outstanding callback, not only its rescheduling. Otherwise a
    // pause/start burst before the next paint creates two permanent sweep
    // chains that compete to advance the same needle.
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    draw();
  }
});
clear.addEventListener('click', () => {
  // Clear can be tapped by another finger while a can is captured. Release the
  // gesture before replacing the array, or its next move addresses a vanished
  // bell and crashes the instrument.
  cancelDrag();
  bells = []; status.textContent = 'The orbit is empty.'; draw();
});
remove.addEventListener('click', () => {
  // The control can be tapped with a second finger while a can is captured.
  // Entering removal mode must end that drag; otherwise the first finger can
  // keep moving a can while the interface says the next touch will remove it.
  cancelDrag();
  removing = !removing; remove.setAttribute('aria-pressed', String(removing));
  remove.textContent = removing ? 'Tap a can…' : 'Remove a can';
  status.textContent = removing ? 'Tap the can you want to take down.' : `${bells.length} can${bells.length === 1 ? '' : 's'} hanging.`;
});

function draw() {
  const { size, cx, cy, min, max } = geometry(); ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#59607a';
  for (let i = 0; i < 16; i++) {
    const p = polarPoint(cx, cy, max + 5, -Math.PI / 2 + i * TAU / 16);
    ctx.beginPath(); ctx.arc(p.x, p.y, i % 4 === 0 ? 2.6 : 1.5, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = '#453c6d'; ctx.lineWidth = 1;
  for (let r = min; r <= max + 1; r += (max - min) / 3) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); }
  const tip = polarPoint(cx, cy, max + 12, angle);
  ctx.strokeStyle = '#ffb454'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(tip.x, tip.y); ctx.stroke();
  bells.forEach(b => {
    ctx.shadowBlur = b.glow * 28; ctx.shadowColor = '#fff0a8'; ctx.fillStyle = b.glow > .1 ? '#fff0a8' : '#79e6d0';
    ctx.beginPath(); ctx.roundRect(b.x - 9, b.y - 12, 18, 24, 5); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = '#17202e'; ctx.beginPath(); ctx.moveTo(b.x - 5, b.y - 6); ctx.lineTo(b.x + 5, b.y - 6); ctx.stroke();
  });
  ctx.fillStyle = '#ffb454'; ctx.beginPath(); ctx.arc(cx, cy, 9, 0, TAU); ctx.fill();
}

new ResizeObserver(fit).observe(canvas.parentElement); fit();
