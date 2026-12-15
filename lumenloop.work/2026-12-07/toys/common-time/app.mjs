import { lcm, snapshot, meetingTicks, nextMeeting } from './core.mjs';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const controls = [...document.querySelectorAll('[data-period]')];
const tickOut = document.querySelector('#tick');
const cycleOut = document.querySelector('#cycle');
const nextOut = document.querySelector('#next');
const log = document.querySelector('#log');
const play = document.querySelector('#play');
const step = document.querySelector('#step');
const reset = document.querySelector('#reset');
const predict = document.querySelector('#predict');
const prediction = document.querySelector('#prediction');
const predictionStatus = document.querySelector('#prediction-status');
const guessButtons = [...document.querySelectorAll('[data-guess]')];
const tempo = document.querySelector('#tempo');
const trail = document.querySelector('#trail');
const colours = ['#ff7069', '#ffd166', '#67d5c1'];
let tick = 0, timer = null, sparks = [], guess = null;

function periods() { return controls.map(input => Number(input.value)); }

function clearTrail() { trail.replaceChildren(Object.assign(document.createElement('li'), {textContent: 'None yet'})); }

function clearPrediction() {
  guess = null; prediction.hidden = true; predictionStatus.textContent = 'Choose before the travellers move again.';
  guessButtons.forEach(button => button.setAttribute('aria-pressed', 'false'));
}

function meetingCode(home) { return home.map((yes, i) => yes ? String.fromCharCode(65 + i) : '').filter(Boolean).join(''); }

function rememberMeeting(returning, allHome) {
  if (trail.firstElementChild?.textContent === 'None yet') trail.replaceChildren();
  const item = document.createElement('li');
  item.textContent = `${tick}: ${returning.join('+')}`;
  if (allHome) item.className = 'all';
  trail.append(item);
}

function fit() {
  const box = canvas.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(box.width * dpr); canvas.height = Math.round(box.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw();
}

function draw() {
  const w = canvas.clientWidth, h = canvas.clientHeight, cx = w / 2, cy = h / 2;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#08131a'; ctx.fillRect(0, 0, w, h);
  const ps = periods(), state = snapshot(ps, tick);
  const gap = Math.min(w, h) * .105, base = Math.min(w, h) * .18;
  ps.forEach((period, i) => {
    const r = base + gap * i, angle = -Math.PI / 2 + state.phases[i] / period * Math.PI * 2;
    ctx.strokeStyle = '#24424e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#55717b';
    for (let n = 0; n < period; n++) {
      const a = -Math.PI / 2 + n / period * Math.PI * 2;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = colours[i]; ctx.shadowColor = colours[i]; ctx.shadowBlur = state.home[i] ? 20 : 7;
    ctx.beginPath(); ctx.arc(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r, state.home[i] ? 9 : 7, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  });
  ctx.fillStyle = state.allHome ? '#fff5c2' : '#9cb4bd'; ctx.textAlign = 'center'; ctx.font = '600 15px system-ui';
  ctx.fillText(state.allHome && tick ? 'TOGETHER' : `beat ${tick}`, cx, cy + 5);
  sparks = sparks.filter(s => s.life > 0);
  sparks.forEach(s => { ctx.globalAlpha = s.life / 12; ctx.strokeStyle = s.colour; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, s.r + (12-s.life)*4, 0, Math.PI*2); ctx.stroke(); s.life--; });
  ctx.globalAlpha = 1;
}

function update(announce = false) {
  const ps = periods(), state = snapshot(ps, tick), cycle = lcm(ps);
  tickOut.textContent = tick; cycleOut.textContent = `${cycle} beats`; nextOut.textContent = state.allHome && tick ? 'now' : `beat ${state.nextAllHome}`;
  if (announce) {
    const returning = state.home.map((yes, i) => yes ? String.fromCharCode(65+i) : '').filter(Boolean);
    if (returning.length >= 2) {
      const result = `${returning.join(' + ')} meet on beat ${tick}${state.allHome ? ' — all together.' : '.'}`;
      if (guess) {
        const correct = guess.code === meetingCode(state.home);
        log.textContent = `${correct ? 'Yes' : 'Not this time'} — ${result}`;
        predictionStatus.textContent = correct ? `You called it: ${returning.join(' + ')}.` : `You chose ${guess.label}; ${returning.join(' + ')} arrived first.`;
        guess = null;
        guessButtons.forEach(button => button.setAttribute('aria-pressed', 'false'));
      } else log.textContent = result;
      rememberMeeting(returning, state.allHome);
      returning.forEach(letter => sparks.push({life:12, r:42, colour:colours[letter.charCodeAt(0)-65]}));
    }
  }
  draw();
}

function advance() { if (tick > 0 && tick % lcm(periods()) === 0) clearTrail(); tick += 1; update(true); }
function stop() { if (timer) clearInterval(timer); timer = null; play.textContent = 'Play'; play.setAttribute('aria-pressed','false'); }
function start() { stop(); timer = setInterval(advance, 60000 / Number(tempo.value)); play.textContent = 'Pause'; play.setAttribute('aria-pressed','true'); }
play.addEventListener('click', () => timer ? stop() : start());
step.addEventListener('click', () => { stop(); advance(); });
reset.addEventListener('click', () => { stop(); tick = 0; sparks = []; clearTrail(); log.textContent = 'All three begin at home.'; update(); });
predict.addEventListener('click', () => {
  stop(); clearPrediction(); prediction.hidden = false;
  prediction.dataset.answerTick = String(nextMeeting(periods(), tick).tick);
  predictionStatus.textContent = `The travellers are paused on beat ${tick}. Choose, then press Play or One beat.`;
  guessButtons[0].focus();
});
guessButtons.forEach(button => button.addEventListener('click', () => {
  guess = {code: button.dataset.guess, label: button.textContent};
  guessButtons.forEach(candidate => candidate.setAttribute('aria-pressed', String(candidate === button)));
  predictionStatus.textContent = `${button.textContent} locked in. Now let time move.`;
  play.focus();
}));
reset.addEventListener('click', clearPrediction);
controls.forEach(input => input.addEventListener('input', () => { input.nextElementSibling.value = input.value; tick = 0; clearTrail(); clearPrediction(); const meetings = meetingTicks(periods()); log.textContent = `${meetings.length} shared returns occur in one full cycle.`; update(); }));
tempo.addEventListener('input', () => { if (timer) start(); });
new ResizeObserver(fit).observe(canvas); update();
