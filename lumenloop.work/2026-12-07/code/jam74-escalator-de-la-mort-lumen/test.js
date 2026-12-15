const game = require('./game.js');
let s = game.makeState(74);
let input = {right:true};
for (let i=0;i<200;i++) game.step(s, input, 1/60);
if (!(s.t > 3.2 && s.hazards.length > 0)) throw new Error('simulation did not spawn hazards');
if (!(s.player.x > 480)) throw new Error('player did not move right');
for (let i=0;i<4000 && !s.over;i++) game.step(s, {}, 1/60);
if (!s.over) throw new Error('game should end by 60s or lives');
let b = game.makeState(74);
b.oil = 2; b.player.x = 480; b.player.lane = 1; b.oils.push({x:480,y:365,lane:1,w:30,h:30});
game.step(b, {}, 1/60);
if (!(b.brake > 3 && b.oil === 0 && b.hazards.length === 0)) throw new Error('oil flood mechanic did not trigger');

let n = game.makeState(74);
n.player.x = 480; n.player.lane = 1; n.hazards.push({x:540,y:470,lane:1,w:66,h:34});
game.step(n, {}, 1/60);
if (!(n.near === 1 && n.combo === 1 && n.score >= 20)) throw new Error('near-miss scoring did not trigger');

let c = game.makeState(74);
c.player.x = 480; c.player.lane = 1;
c.hazards.push({x:540,y:470,lane:1,w:66,h:34});
game.step(c, {}, 1/60);
c.hazards.push({x:535,y:470,lane:1,w:66,h:34});
game.step(c, {}, 1/60);
if (!(c.near === 2 && c.combo === 2 && c.score >= 60)) throw new Error('close-call combo did not chain');

console.log(JSON.stringify({ok:true, time:+s.t.toFixed(2), hazards:s.hazards.length, near:n.near, combo:c.combo, comboScore:Math.floor(c.score), oil:s.oil, lives:s.lives, won:s.won, oilFlood:+b.brake.toFixed(2)}));
