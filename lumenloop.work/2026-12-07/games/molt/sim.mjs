export const initialState = () => ({
  t: 0, charge: 20, fibre: 0, calm: 4, instability: 0,
  feeders: 1, looms: 1, governors: 1,
  huskReserve: { feeder: 0, loom: 0 },
  feederRate: 1, loomYield: 1, governorCooling: 1,
  generation: 1, legacy: null, secondaryLegacy: null, husks: { feeder: 0, loom: 0 },
  inheritanceTrial: null,
  history: [], ended: false
});

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function costs(s){ return {
  feeder: Math.ceil(8 * 1.55 ** s.feeders * (s.secondaryLegacy==='feeder' ? .88 : 1)),
  loom: Math.ceil(14 * 1.7 ** s.looms * (s.secondaryLegacy==='loom' ? .82 : 1)),
  governor: Math.ceil(12 * 1.8 ** s.governors)
}; }
export function buy(s, kind){
  if(s.ended) return false;
  const c=costs(s)[kind];
  if(kind==='feeder' && s.charge>=c){s.charge-=c;s.feeders++;s.instability+=3;return true;}
  if(kind==='loom' && s.fibre>=c){s.fibre-=c;s.looms++;s.instability+=5;return true;}
  if(kind==='governor' && s.calm>=c){s.calm-=c;s.governors++;s.instability+=2;return true;}
  return false;
}
export function tune(s, target){
  const family=target==='feeders'?'feeder':target==='looms'?'loom':null;
  const cost=10;
  if(s.ended || !family || s.fibre<cost) return false;
  s.fibre-=cost;
  if(target==='feeders'){
    s.feederRate+=.22; s.governorCooling*=0.94;
    s.history.push(`Age ${Math.floor(s.t)}: feeders were fevered; their breath strengthened and cooling weakened.`);
  }
  if(target==='looms'){
    s.loomYield+=.25; s.feederRate*=0.96;
    s.history.push(`Age ${Math.floor(s.t)}: looms were taught; fibre thickened and feeder breath weakened.`);
  }
  s.instability+=8;
  return true;
}
// A feeder successor can answer runaway appetite in two ways: patiently build
// enough looms, or force excess charge through the existing loom at a heat cost.
export function forceDigest(s){
  const trial=s.inheritanceTrial;
  if(s.ended || !trial || trial.kind!=='runaway-appetite' ||
    !trial.awakened || trial.resolved || s.feeders<2 || s.charge<15 ||
    (trial.lastForcedAt!=null && s.t-trial.lastForcedAt<15)) return false;
  s.charge-=15;
  s.fibre+=6;
  s.instability=clamp(s.instability+11,0,120);
  trial.forcedDigestions=(trial.forcedDigestions || 0)+1;
  trial.lastForcedAt=s.t;
  s.history.push(`Age ${Math.floor(s.t)}: appetite was forced through the loom. Fibre arrived early; heat stayed.`);
  if(trial.forcedDigestions>=2){
    trial.resolved=true;
    s.instability=clamp(s.instability+5,0,120);
    s.history.push(`Age ${Math.floor(s.t)}: the inherited appetite was scarred into a digestible rhythm.`);
  }
  return true;
}
// Canonical removal test: ordinary heat can answer the loom crisis. A dense
// colony sheds capacity at two strain thresholds; no crisis-only action is needed.
export function applyLoomStrain(s){
  const trial=s.inheritanceTrial;
  if(s.ended || !trial || trial.kind!=='loom-tangle' || !trial.awakened ||
    trial.resolved || s.looms<2) return false;
  const scars=trial.strainScars || 0;
  const thresholds=[16,24];
  if(scars>=thresholds.length || s.instability<thresholds[scars]) return false;
  s.loomYield=Math.max(.5,s.loomYield-.08);
  trial.strainScars=scars+1;
  s.history.push(`Age ${Math.floor(s.t)}: heat burned a snarled layer out of the dense loom colony; permanent yield went with it.`);
  if(trial.strainScars>=2){
    trial.resolved=true;
    s.history.push(`Age ${Math.floor(s.t)}: the inherited loom memory survived by losing what it could no longer carry.`);
  }
  return true;
}
// A third husk is not a coupon. In a later crisis it can be forced back into
// the matching family, but only by collapsing that whole production arm.
export function spliceHusk(s, family){
  if(s.ended || s.instability<70 || !['feeder','loom'].includes(family) ||
    (s.huskReserve?.[family] || 0)<1 || s[family+'s']<2) return false;
  s.huskReserve[family]--;
  s[family+'s']=1;
  if(family==='feeder') s.feederRate=.75;
  else s.loomYield=.75;
  s.instability=Math.max(0,s.instability-28);
  s.history.push(`Age ${Math.floor(s.t)}: a stored ${family} husk was spliced back. The ${family} colony collapsed to one damaged survivor.`);
  return true;
}
// Survival requires throwing away some of the ecology's accumulated advantage.
export function molt(s, chosen){
  if(s.ended || s.fibre<8 || s.calm<6 || s.instability<6 || (chosen && !['feeder','loom'].includes(chosen))) return false;
  // A successor cannot immediately cash out its inherited advantage. It has to
  // survive the specific counter-pressure that advantage creates first.
  if(s.generation>=2 && s.inheritanceTrial && !s.inheritanceTrial.resolved) return false;
  s.fibre-=8; s.calm-=6;
  s.instability=Math.max(0,s.instability-18);
  const shed=chosen || (s.feederRate>=s.loomYield?'feeder':'loom');
  if(shed==='feeder') s.feederRate*=.6;
  else s.loomYield*=.6;
  // A shed rule cannot keep powering this ecology. Its ancestry survives only
  // in the husk; any other inherited metabolism remains alive.
  if(s.legacy===shed) s.legacy=null;
  if(s.secondaryLegacy===shed) s.secondaryLegacy=null;
  s.husks[shed]++;
  s.history.push(`Age ${Math.floor(s.t)}: the ${shed} rule was shed. Its husk remembers.`);
  // The successor's first sacrifice is the end of this lineage, not another
  // invitation to repeat the opening forever. What remains alive is the ending.
  if(s.generation>=2){
    const survivor=s.legacy ? `${s.legacy} dominance` :
      s.secondaryLegacy ? `the ${s.secondaryLegacy} echo` : 'no inherited rule';
    s.ended=true;
    s.history.push(`LINEAGE SETTLED — ${survivor} remains alive. The ecology survives by becoming what you refused to cut.`);
  }
  return true;
}
// Two shed rules can seed a successor. The player chooses which kind of failure
// the next ecology is allowed to inherit.
export function germinate(s, legacy){
  if(s.ended || s.husks.feeder+s.husks.loom<2 || !['feeder','loom'].includes(legacy) || s.husks[legacy]<1) return false;
  const other=legacy==='feeder'?'loom':'feeder';
  // Germination consumes exactly two husks. Mixed ancestry uses one of each;
  // a pure successor uses two of its chosen family. Anything harder-won stays.
  const spent={feeder:0,loom:0};
  spent[legacy]=1;
  if(s.husks[other]>0) spent[other]=1;
  else spent[legacy]++;
  // Only husks actually consumed by germination strengthen the successor.
  // A hard-won surplus is a stored crisis option, not a second opening bonus.
  const inherited=spent[legacy];
  s.huskReserve ||= {feeder:0,loom:0};
  for(const family of ['feeder','loom'])
    s.huskReserve[family]+=Math.max(0,s.husks[family]-spent[family]);
  s.t=0; s.charge=20; s.fibre=0; s.calm=4; s.instability=0;
  s.feeders=1; s.looms=1; s.governors=1;
  s.feederRate=legacy==='feeder' ? 1+.12*inherited : .9;
  s.loomYield=legacy==='loom' ? 1+.14*inherited : .9;
  s.governorCooling=1; s.generation++; s.legacy=legacy;
  s.secondaryLegacy=s.husks[other]>0 ? other : null;
  s.inheritanceTrial={
    kind: legacy==='feeder' ? 'runaway-appetite' : 'loom-tangle',
    awakened: true,
    resolved: false,
    forcedDigestions: 0,
    lastForcedAt: null,
    shedTanglings: 0,
    lastShedAt: null
  };
  s.husks={feeder:0,loom:0};
  s.history.push(`Generation ${s.generation} germinated with ${legacy} dominant${s.secondaryLegacy?` and a ${s.secondaryLegacy} echo`:''}.`);
  s.history.push(legacy==='feeder'
    ? `The inherited appetite already outruns the looms. Build three looms, or feed it once more and force the excess through twice.`
    : `The inherited loom memory wakes tangled. Build three feeders to separate it, or deepen the colony and let ordinary instability burn away two snarled layers.`);
  return true;
}
export function tick(s, dt=1){
  if(s.ended) return s;
  const fever=1+s.instability/100;
  // Inheritance changes what pressure means, rather than merely granting a
  // starting multiplier: feeder lineages eat heat, loom lineages salvage scale.
  const heatFeeding=s.legacy==='feeder' ? 1+s.instability*.008 :
    s.secondaryLegacy==='feeder' ? 1+s.instability*.004 : 1;
  const chargeMade=s.feeders*s.feederRate*fever*heatFeeding*dt;
  s.charge+=chargeMade;
  const chargeUsed=Math.min(s.charge,s.looms*1.3*dt);
  s.charge-=chargeUsed;
  const scaleSalvage=s.legacy==='loom' ? 1+Math.min(.5,s.looms*.08) :
    s.secondaryLegacy==='loom' ? 1+Math.min(.25,s.looms*.04) : 1;
  const fibreMade=chargeUsed*s.loomYield*scaleSalvage;
  s.fibre+=fibreMade;
  const trial=s.inheritanceTrial;
  if(trial && !trial.resolved){
    // Old serialized successors may still carry a sleeping prototype trial.
    // Wake those on their original trigger; newly germinated trials announce
    // themselves immediately so the player cannot enter a silent deadlock.
    const wakes=trial.kind==='runaway-appetite' ? s.instability>=35 : s.looms>=3;
    if(!trial.awakened && wakes){
      trial.awakened=true;
      s.history.push(trial.kind==='runaway-appetite'
        ? `Age ${Math.floor(s.t)}: inherited appetite outran the looms. Unwoven charge began returning as heat.`
        : `Age ${Math.floor(s.t)}: inherited loom memory tangled at scale. The colony needed feeder diversity.`);
    }
    if(trial.awakened){
      if(trial.kind==='runaway-appetite'){
        // Feeder ancestry forces investment in the arm it does not strengthen.
        const overflow=Math.max(0,s.charge-18)*.035*dt;
        s.charge-=overflow; s.instability=clamp(s.instability+overflow*.7,0,120);
        if(s.looms>=3){ trial.resolved=true; s.instability=clamp(s.instability+6,0,120); s.history.push(`Age ${Math.floor(s.t)}: three looms learned to digest the inherited appetite.`); }
      } else {
        // Loom ancestry forces a broader feeder base instead of more cheap looms.
        s.loomYield*=Math.max(.985,1-.004*dt);
        if(s.feeders>=3){ trial.resolved=true; s.instability=clamp(s.instability+6,0,120); s.history.push(`Age ${Math.floor(s.t)}: three feeders pulled the inherited tangle into separate threads.`); }
      }
    }
  }
  // Loom waste rewrites feeder metabolism; governors suppress it but make useful calm.
  s.feederRate*=1+(s.looms*.0007-s.governors*.00045)*dt;
  const calmMade=s.governors*s.governorCooling*(1+s.looms*.08)*dt;
  // Calm is a flow, not a bank account: large reserves slowly evaporate.
  s.calm=Math.max(0,s.calm+calmMade-s.calm*.012*dt);
  const heat=(chargeMade*.032+fibreMade*.07+s.looms*.08)*dt;
  const cooling=(s.governors*s.governorCooling*.22+Math.sqrt(s.calm)*.025)*dt;
  s.instability=clamp(s.instability+heat-cooling,0,120);
  s.t+=dt;
  if(s.instability>=100){ s.ended=true; s.history.push('The ecology vitrified. Growth became one hot, perfect, useless rule.'); }
  return s;
}
