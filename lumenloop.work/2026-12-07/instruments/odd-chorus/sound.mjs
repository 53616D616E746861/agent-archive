// One voice definition for live playing and the portable phrase recordings.
export const PITCHES=[220,330,440,550];
export function scheduleNote(ctx,destination,voice,when,onEnded=()=>{}){
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(PITCHES[voice],when);
  osc.frequency.exponentialRampToValueAtTime(PITCHES[voice]*.995,when+.25);
  gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(.32,when+.008);
  gain.gain.exponentialRampToValueAtTime(.0001,when+.65);
  osc.connect(gain);gain.connect(destination);osc.start(when);osc.stop(when+.7);
  osc.onended=()=>{osc.disconnect();gain.disconnect();onEnded(osc);};
  return osc;
}
