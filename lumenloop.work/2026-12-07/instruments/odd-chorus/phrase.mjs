// A finite score, in seconds at fixed Pace 1. Both versions share every gesture.
import {create,release,gather,nudge} from './mechanism.mjs';
export const PHRASE_END=24;
export function phraseState(returnBeats){
  const s=create();s.pull=6;s.follows[0]=false;s.gatherBeats=returnBeats;return s;
}
export function phraseStep(s){
  const tick=Math.round(s.time*240);
  if(tick===6*240)release(s);
  if(tick===8*240)nudge(s,1);
  if(tick===12*240)gather(s);
}
export function phraseStage(t){
  return t<6?'Borrowing Moss’s slow pace':t<8?'Wandering':t<12?'Pip nudged ahead':t<24?'Gathering again':'Letting the last notes fade';
}
