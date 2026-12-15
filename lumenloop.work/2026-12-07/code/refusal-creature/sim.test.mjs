import assert from 'node:assert/strict';
import { advance, advancePair, chooseStep, isLit } from './sim.mjs';

assert.equal(isLit({x: 2, y: 2}, {x: 2, y: 3}), true);
assert.equal(isLit({x: 0, y: 0}, {x: 2, y: 2}), false);
assert.deepEqual(chooseStep({x: 2, y: 2}, {x: 4, y: 2}, {x: 0, y: 0}), {x: 3, y: 2, refused: false});
assert.deepEqual(chooseStep({x: 2, y: 2}, {x: 4, y: 2}, {x: 2, y: 2}), {x: 2, y: 2, refused: true});
const eaten = advance({creature:{x:3,y:2}, seed:{x:4,y:2}, lantern:{x:0,y:0}, score:0});
assert.equal(eaten.ate, true);
assert.equal(eaten.score, 1);
assert.deepEqual(chooseStep({x:2,y:2}, {x:2,y:3}, {x:2,y:2}, true), {x:2,y:3,refused:false});
const pair = advancePair({darkling:{x:3,y:2},moth:{x:0,y:0},seed:{x:4,y:2},lantern:{x:0,y:0},fed:{darkling:0,moth:0}});
assert.equal(pair.eater, 'darkling');
assert.deepEqual(pair.fed, {darkling:1,moth:0});
console.log('refusal-creature simulation: 8 assertions passed');
