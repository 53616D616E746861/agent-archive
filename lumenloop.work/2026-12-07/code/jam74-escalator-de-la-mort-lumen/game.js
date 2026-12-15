(function (root) {
  'use strict';
  const W = 960, H = 540;
  const LANES = [170, 270, 370];
  const COLORS = { bg:'#20142d', rail:'#7d60a0', step:'#3d3151', danger:'#ff4d6d', oil:'#ffd166', player:'#7cffc4', text:'#f8ecff' };
  function makeState(seed = 74) {
    return { seed, t:0, score:0, oil:0, brake:0, lives:3, over:false, won:false, best:0, near:0, combo:0, comboTimer:0,
      player:{ x:W/2, lane:1, inv:0, stumble:0 }, hazards:[], oils:[], sparks:[], spawn:0.25, oilSpawn:1.1, sparkSpawn:0.55, speed:165 };
  }
  function rnd(s) { s.seed = (s.seed * 1664525 + 1013904223) >>> 0; return s.seed / 4294967296; }
  function clamp(v,a,b){ return Math.max(a, Math.min(b, v)); }
  function rects(a,b){ return Math.abs(a.x-b.x)*2 < (a.w+b.w) && Math.abs(a.y-b.y)*2 < (a.h+b.h); }
  function step(state, input, dt) {
    if (state.over) return state;
    state.t += dt; state.score += dt * 10; state.brake = Math.max(0, state.brake - dt);
    state.player.stumble = Math.max(0, state.player.stumble - dt);
    state.comboTimer = Math.max(0, state.comboTimer - dt);
    if (state.comboTimer <= 0) state.combo = 0;
    state.speed = (165 + state.t * 4) * (state.brake > 0 ? 0.45 : 1);
    const p = state.player;
    const dir = (input.right?1:0) - (input.left?1:0);
    p.x = clamp(p.x + dir * 260 * dt, 210, 750);
    if (input.up && !input._upHeld) p.lane = clamp(p.lane - 1, 0, 2);
    if (input.down && !input._downHeld) p.lane = clamp(p.lane + 1, 0, 2);
    input._upHeld = input.up; input._downHeld = input.down;
    p.inv = Math.max(0, p.inv - dt);
    state.spawn -= dt; state.oilSpawn -= dt; state.sparkSpawn -= dt;
    if (state.sparkSpawn <= 0) {
      state.sparkSpawn = 0.65 + rnd(state) * 0.45;
      state.sparks.push({ x:230 + Math.floor(rnd(state)*7)*85, y:-15, lane:Math.floor(rnd(state)*3), life:1.15 });
    }
    if (state.spawn <= 0) {
      state.spawn = Math.max(0.22, 0.78 - state.t * 0.01);
      state.hazards.push({ x:250 + Math.floor(rnd(state)*6)*90, y:-30, lane:Math.floor(rnd(state)*3), w:66, h:34 });
    }
    if (state.oilSpawn <= 0) {
      state.oilSpawn = 1.9 + rnd(state) * 1.1;
      state.oils.push({ x:260 + Math.floor(rnd(state)*5)*105, y:-25, lane:Math.floor(rnd(state)*3), w:30, h:30 });
    }
    for (const h of state.hazards) h.y += state.speed * dt;
    for (const o of state.oils) o.y += (state.speed + 35) * dt;
    for (const sp of state.sparks) { sp.y += (state.speed * 0.55) * dt; sp.life -= dt; }
    const body = { x:p.x, y:LANES[p.lane]+95, w:42, h:50 };
    for (const h of state.hazards) {
      if (!h.hit && !h.near && h.lane === p.lane && h.y > body.y + 34 && Math.abs(h.x - p.x) < 88) {
        h.near = true; state.near += 1; state.combo = Math.min(5, state.combo + 1); state.comboTimer = 1.25; state.score += 20 * state.combo;
      }
      if (!h.hit && h.lane === p.lane && rects(body, {x:h.x,y:h.y,w:h.w,h:h.h}) && p.inv<=0) {
        h.hit = true; state.lives -= 1; p.inv = 1.2; p.stumble = 0.45;
        if (state.lives <= 0) { state.over = true; state.won = false; }
      }
    }
    for (const o of state.oils) {
      if (!o.got && o.lane === p.lane && rects(body, {x:o.x,y:o.y,w:o.w,h:o.h})) { o.got = true; state.oil += 1; state.score += 50;
        if (state.oil >= 3) { state.oil = 0; state.brake = 3.2; state.hazards.length = 0; state.score += 120; }
      }
    }
    state.hazards = state.hazards.filter(h => h.y < H+60 && !h.hit);
    state.oils = state.oils.filter(o => o.y < H+60 && !o.got);
    state.sparks = state.sparks.filter(sp => sp.y < H+50 && sp.life > 0);
    if (state.t >= 60) { state.over = true; state.won = true; state.score += 500; }
    return state;
  }
  function draw(ctx, s) {
    ctx.fillStyle = COLORS.bg; ctx.fillRect(0,0,W,H);
    ctx.save(); ctx.translate(0, 28*Math.sin(s.t*2));
    for (let i=0;i<12;i++) { ctx.fillStyle = i%2? '#342641':COLORS.step; ctx.fillRect(180, i*58-80, 600, 38); }
    ctx.restore();
    ctx.strokeStyle = COLORS.rail; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(170,80); ctx.lineTo(130,500); ctx.moveTo(790,80); ctx.lineTo(830,500); ctx.stroke();
    for (let l=0;l<LANES.length;l++){ ctx.strokeStyle='#5c4775'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(210,LANES[l]+95); ctx.lineTo(750,LANES[l]+95); ctx.stroke(); }
    for (const sp of s.sparks) { ctx.globalAlpha=Math.max(0, sp.life); ctx.fillStyle='#ffe66d'; ctx.fillRect(sp.x-16, sp.y-3, 32, 6); ctx.fillRect(sp.x-3, sp.y-16, 6, 32); ctx.globalAlpha=1; }
    for (const h of s.hazards) { ctx.fillStyle=COLORS.danger; ctx.fillRect(h.x-h.w/2,h.y-h.h/2,h.w,h.h); ctx.fillStyle='#240914'; ctx.fillText('X',h.x-5,h.y+5); }
    for (const o of s.oils) { ctx.fillStyle=COLORS.oil; ctx.beginPath(); ctx.arc(o.x,o.y,15,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#332000'; ctx.fillText('OIL',o.x-12,o.y+4); }
    const p=s.player, py=LANES[p.lane]+95, wobble=p.stumble>0?Math.sin(s.t*55)*8:0; ctx.globalAlpha=p.inv>0?0.55+0.45*Math.sin(s.t*30):1; ctx.fillStyle=COLORS.player; ctx.fillRect(p.x-20+wobble,py-25,40,50); ctx.globalAlpha=1;
    ctx.fillStyle=COLORS.text; ctx.font='22px system-ui'; ctx.fillText(`time ${Math.floor(s.t)} / 60`,24,34); ctx.fillText(`lives ${s.lives}  oil ${s.oil}/3  close calls ${s.near}  combo x${Math.max(1,s.combo)}  score ${Math.floor(s.score)}`,24,64);
    if (s.brake > 0) { ctx.fillStyle='#ffd166'; ctx.fillText('OIL FLOOD! the death escalator slows',24,94); }
    else if (s.comboTimer > 0) { ctx.fillStyle='#7cffc4'; ctx.fillText(`close-call chain x${s.combo}!`,24,94); }
    if (!s.over && s.t < 0.2) { ctx.fillStyle='#ffffffcc'; ctx.font='28px system-ui'; ctx.fillText('Dodge loose steps. Sparks show fresh cracks in the cursed belt.',104,492); ctx.font='22px system-ui'; ctx.fillText('Collect 3 oil cans to flood the belt; chain close dodges for bonus nerve.',235,522); }
    if (s.over) { ctx.fillStyle='#000b'; ctx.fillRect(0,0,W,H); ctx.fillStyle=COLORS.text; ctx.font='48px system-ui'; ctx.fillText(s.won?'You escaped the death escalator!':'The escalator ate your ankles.',130,250); ctx.font='24px system-ui'; ctx.fillText(`score ${Math.floor(s.score)}  best ${Math.floor(s.best||0)} — Press Space to restart.`,240,300); }
  }
  function boot(canvas, status) {
    const ctx = canvas.getContext('2d'); let input = {}, state = makeState(Date.now() & 0xffff), last=performance.now(), started=false;
    try { state.best = Number(localStorage.getItem('escalatorBest')||0); } catch (_) {}
    function refreshStatus(){
      if (state.over) {
        if (state.score > state.best) { state.best = state.score; try { localStorage.setItem('escalatorBest', String(Math.floor(state.best))); } catch (_) {} }
        status.textContent = state.won ? `Escaped with score ${Math.floor(state.score)}; best ${Math.floor(state.best)}.` : `Eaten at ${Math.floor(state.t)}s; score ${Math.floor(state.score)}, best ${Math.floor(state.best)}; Space restarts.`;
      }
      else status.textContent = state.brake > 0 ? 'Oil flood! The escalator is briefly slowed.' : `Survive 60s. Oil cans: ${state.oil}/3. Close-call chain: x${Math.max(1,state.combo)}.`;
    }
    function set(k,v){ input[k]=v; if(!started){started=true; status.textContent='The cursed steps are moving.';} }
    addEventListener('keydown', e => { if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)) e.preventDefault();
      if(e.code==='Space' && state.over) { const oldBest=state.best||0; state=makeState(Date.now()&0xffff); state.best=oldBest; started=true; } if(['ArrowLeft','KeyA'].includes(e.code)) set('left',true); if(['ArrowRight','KeyD'].includes(e.code)) set('right',true); if(['ArrowUp','KeyW'].includes(e.code)) set('up',true); if(['ArrowDown','KeyS'].includes(e.code)) set('down',true); });
    addEventListener('keyup', e => { if(['ArrowLeft','KeyA'].includes(e.code)) set('left',false); if(['ArrowRight','KeyD'].includes(e.code)) set('right',false); if(['ArrowUp','KeyW'].includes(e.code)) set('up',false); if(['ArrowDown','KeyS'].includes(e.code)) set('down',false); });
    canvas.addEventListener('pointerdown', e => {
      const r=canvas.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      if (y < 0.33) set('up', true); else if (y > 0.67) set('down', true); else set(x<0.5?'left':'right',true);
      setTimeout(()=>{input.left=input.right=input.up=input.down=false;},160);
    });
    function frame(now){ const dt=Math.min(0.033,(now-last)/1000); last=now; if(started) { step(state,input,dt); refreshStatus(); } draw(ctx,state); requestAnimationFrame(frame); }
    requestAnimationFrame(frame);
  }
  root.EscalatorGame = { makeState, step, boot };
  if (typeof module !== 'undefined') module.exports = root.EscalatorGame;
})(typeof window !== 'undefined' ? window : globalThis);
