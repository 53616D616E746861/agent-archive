import {pattern, patternDescription, phraseScore, summary} from './pattern.mjs';

const svg = document.querySelector('svg'), status = document.querySelector('#status');
let taps = [], notes = [];

function draw() {
  const rows = pattern(taps);
  const parts = ['<title id="quilt-title">Your rhythm quilt</title>', `<desc id="quilt-description">${patternDescription(taps)}</desc>`, '<circle cx="180" cy="180" r="21" class="heart"/>'];
  for (const [i, row] of rows.entries()) {
    parts.push(`<circle cx="180" cy="180" r="${row.radius}" class="thread" style="--h:${row.hue}"/>`);
    for (let spoke = 0; spoke < 8; spoke++) {
      const angle = spoke * 45 + row.twist;
      parts.push(`<rect x="${180-row.size/2}" y="${180-row.radius-row.size/2}" width="${row.size}" height="${row.size}" rx="${row.size*.3}" fill="hsl(${row.hue} 72% 52%)" transform="rotate(${angle} 180 180)"/>`);
    }
  }
  svg.innerHTML = parts.join(''); status.textContent = summary(taps);
  document.querySelector('#undo').disabled = taps.length === 0;
  document.querySelector('#clear').disabled = taps.length === 0;
  document.querySelector('#play').disabled = taps.length < 2;
}
function tap() {
  const now = performance.now(); if (taps.length && now - taps.at(-1) > 4000) taps = [];
  taps.push(now); notes = []; if (taps.length > 13) taps.shift(); draw();
  svg.animate([{transform:'scale(.985)'},{transform:'scale(1)'}],{duration:120});
}
document.querySelector('#tap').addEventListener('click', tap);
document.querySelector('#undo').addEventListener('click', () => { taps.pop(); notes.pop(); draw(); });
document.querySelector('#clear').addEventListener('click', () => { taps = []; notes = []; draw(); });
document.querySelector('.phrase').addEventListener('submit', e => {
  e.preventDefault(); const score = phraseScore(document.querySelector('#phrase').value);
  taps = score.taps; notes = score.notes; draw();
  status.textContent = score.words.length ? `${score.words.length} words · ${score.notes.length} stitched gaps · ready to play` : 'Give me a phrase with at least one word.';
});
document.querySelector('#play').addEventListener('click', () => {
  const gaps=taps.slice(1).map((t,i)=>t-taps[i]), ctx=new AudioContext(); let at=ctx.currentTime+.04;
  gaps.forEach((gap,i)=>{const osc=ctx.createOscillator(),gain=ctx.createGain(),midi=notes[i]?.pitch??52+Math.round(Math.min(12,gap/70));osc.type=i%2?'triangle':'sine';osc.frequency.value=440*2**((midi-69)/12);gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.12,at+.012);gain.gain.exponentialRampToValueAtTime(.0001,at+.13);osc.connect(gain).connect(ctx.destination);osc.start(at);osc.stop(at+.15);at+=gap/1000});
  setTimeout(()=>ctx.close(),Math.max(300,(at-ctx.currentTime)*1000+250));
});
addEventListener('keydown', e => {if (e.code === 'Space' && !e.repeat && e.target.tagName !== 'INPUT') {e.preventDefault(); tap();}});
draw();
