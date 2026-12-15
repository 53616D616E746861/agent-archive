export const KINDS = ['rain', 'sun', 'wind'];
export const NAMES = ['Mossbank', 'Kiln', 'Orchard', 'Highwire', 'Salt End'];
export const PROMISES = ['water', null, null, null, null];
export const STRAIN_LIMIT = 10;

export function newGame(seed = 17) {
  return {
    day: 1, maxDays: 12, seed, position: 0, strain: 0, roofDebt: 0, borrowedFront: false, ended: false,
    towns: NAMES.map((name, i) => ({ name, promise: PROMISES[i], water: 4 + (i % 2), crop: 3 + ((i + 1) % 3), power: 3 + (i % 3), roofDebtSince: null, scars: [] })),
    history: [],
  };
}

function next(seed) {
  const value = (seed * 1664525 + 1013904223) >>> 0;
  return [value, value / 4294967296];
}

export function forecast(state) {
  let s, a, b;
  [s, a] = next(state.seed + state.day * 97);
  [s, b] = next(s);
  const first = KINDS[Math.floor(a * 3)];
  let second = KINDS[Math.floor(b * 3)];
  if (second === first) second = KINDS[(KINDS.indexOf(first) + 1) % 3];
  return [first, second];
}

export function neighbours(index, count = NAMES.length) {
  return [(index - 1 + count) % count, (index + 1) % count];
}

export function oldestDebt(state) {
  return oldestDebts(state)[0] ?? null;
}

export function oldestDebts(state) {
  const debts = state.towns.filter(t => t.roofDebtSince != null);
  if (!debts.length) return [];
  const oldestDay = Math.min(...debts.map(t => t.roofDebtSince));
  return debts.filter(t => t.roofDebtSince === oldestDay);
}

export function oldestDebtOutcomes(state, projected) {
  return oldestDebts(state).map(debt => {
    const after = projected.towns.find(t => t.name === debt.name);
    const needs = roofNeeds(after);
    // A roof on this list has already failed once. Calling its repair "kept"
    // falsely implies an unbroken promise; the player's actual obligation is
    // to mend an old debt before newer ones quietly replace it.
    return { name: debt.name, mended: needs.length === 0, needs };
  });
}

export function roofNeeds(town) {
  return ['water', 'crop', 'power'].filter(key => town[key] < (town.promise === key ? 2 : 1));
}

export function roofSupplied(town) {
  return roofNeeds(town).length === 0;
}

const clamp = value => Math.max(0, Math.min(9, value));

export function takeTurn(state, kind, direction = 0, { shareReserve = true } = {}) {
  if (state.ended) throw new Error('The season is already over.');
  const borrowed = !forecast(state).includes(kind);
  if (borrowed && state.borrowedFront) throw new Error('Choose one of today\'s fronts.');
  if (!KINDS.includes(kind)) throw new Error('Choose rain, sun, or wind.');
  if (![-1, 0, 1].includes(direction)) throw new Error('The barge can move only one town.');

  const towns = state.towns.map(t => ({ ...t, scars: [...t.scars] }));
  // Take the shortage boundary before the chosen weather acts. Otherwise a
  // sun front that spends a town's last water (or wind that spends its last
  // crop) reaches zero before the old snapshot and quietly escapes strain.
  const hadSupply = state.towns.map(t => ({ water: t.water > 0, crop: t.crop > 0, power: t.power > 0 }));
  const keptRoof = state.towns.map(roofSupplied);
  const position = (state.position + direction + towns.length) % towns.length;
  const here = towns[position];
  const near = neighbours(position, towns.length).map(i => towns[i]);

  if (kind === 'rain') {
    // A front must be capable of replacing roughly the valley-wide water
    // spent before the next rain.  The old 3/2/2 yield could not do that even
    // under a resource-seeking route, so corrected shortage accounting made
    // four healthy winter towns arithmetically absent rather than merely hard.
    here.water += 4; near.forEach(t => t.water += 3);
    if (here.water > 7) { here.crop -= 2; here.scars.push('flooded roots'); }
  } else if (kind === 'sun') {
    here.crop += here.water >= 3 ? 3 : 1; here.water -= 2;
    near.forEach(t => t.water -= 1);
    if (here.water <= 1) here.scars.push('baked soil');
  } else {
    // Neighbour spill must exceed the power spent at dusk. At +1, wind could
    // keep an indebted neighbour from getting worse but could never restore
    // it; once several roofs lost power, only the anchored town could be
    // repaired on each scarce wind day.
    // Wind has the same aggregate obligation as rain: a scarce front should
    // be strong enough to recover the three towns it reaches, while position
    // still decides which two towns remain exposed.
    here.power += 5; near.forEach(t => t.power += 3); here.crop -= 1;
    if (here.power > 7) here.scars.push('torn roofs');
  }

  // Mossbank's reserve can serve the valley without becoming compulsory. When
  // the player offers the cup and Mossbank can still finish dusk with its
  // promised 2 water, one surplus unit goes to the driest indebted town.
  const mossbank = towns[0];
  const reserveRecipient = towns
    .map((town, index) => ({ town, index }))
    .filter(({ index, town }) => index !== 0 && town.water <= 1 && town.roofDebtSince != null)
    .sort((a, b) => a.town.water - b.town.water || (a.town.roofDebtSince ?? Infinity) - (b.town.roofDebtSince ?? Infinity))[0];
  let sharedReserve = null;
  if (shareReserve && mossbank.water >= 5 && reserveRecipient) {
    mossbank.water -= 1;
    reserveRecipient.town.water += 1;
    sharedReserve = reserveRecipient.town.name;
  }

  // Strain records a town *falling into* shortage, not every later day it
  // remains empty. Recounting an already-empty store made collapse inevitable
  // and hid the player's actual decisions beneath compounding bookkeeping.
  let shortage = 0, recovery = 0, brokenRoofs = 0, mendedRoofs = 0;
  towns.forEach((t, i) => {
    t.water -= 1;
    t.power -= 1;
    // Crop is winter provision, not a daily fuel. Spending it four times in a
    // twelve-day season made every town's roof fail at the final dusk even
    // after careful water and power rescues. Three market days leave sun as a
    // real obligation rather than making universal crop abandonment the
    // default successful ending.
    // The last day is the winter inventory, not another market day: charging
    // crop immediately before judging it erased a rescue the player had no
    // later turn to answer.
    if (state.day % 4 === 0 && state.day < state.maxDays) t.crop -= 1;
    for (const key of ['water', 'crop', 'power']) {
      t[key] = clamp(t[key]);
      if (t[key] === 0 && hadSupply[i][key]) shortage++;
      if (t[key] > 0 && !hadSupply[i][key]) recovery++;
    }
    // Each town also has one indivisible obligation: keep a roof supplied.
    // This makes restoring the whole town worth more than spreading one unit
    // among several already-fragile towns. It is debt, so it can be mended.
    const keepsRoof = roofSupplied(t);
    if (!keepsRoof && keptRoof[i]) { brokenRoofs++; t.roofDebtSince = state.day; }
    if (keepsRoof && !keptRoof[i]) { mendedRoofs++; t.roofDebtSince = null; }
    // Imported/test states can begin with an unrecorded shortage. Give that
    // obligation an honest start rather than displaying an ageless debt.
    if (!keepsRoof && t.roofDebtSince == null) t.roofDebtSince = state.day;
  });
  // Strain is the valley's outstanding debt, not an irreversible score. A
  // repaired empty store earns trust back; otherwise abandoning a town after
  // its first shortage is perversely cheaper than helping it recover.
  // Roof debt is recorded separately and must not repay strain a second time.
  // Each restored store already reduces outstanding supply strain; subtracting
  // another point when its roof became whole let one repair erase an unrelated
  // town's shortage. Concentrated rescue is expressed by roofDebt and the
  // ending, without making the collapse meter undercount what is still empty.
  // Once a season the valley may call in a front that is not passing overhead.
  // It solves a real forecast lockout, but borrowing weather itself creates two
  // points of obligation: rescue is possible, never free.
  const strain = Math.max(0, state.strain + (borrowed ? 2 : 0) + shortage - recovery);
  const roofDebt = Math.max(0, state.roofDebt + brokenRoofs - mendedRoofs);
  const day = state.day + 1;
  const ended = day > state.maxDays || strain >= STRAIN_LIMIT;
  return {
    ...state, day, position, towns, strain, roofDebt, ended, borrowedFront: state.borrowedFront || borrowed,
    seed: (state.seed * 1103515245 + 12345) >>> 0,
    history: [...state.history, { day: state.day, town: here.name, kind, direction, borrowed, shareReserve, sharedReserve, shortage, recovery, brokenRoofs, mendedRoofs }],
  };
}

export function verdict(state) {
  if (!state.ended) return null;
  if (state.strain >= STRAIN_LIMIT) return 'The valley withdrew its trust before the season ended.';
  const reserveTransfers = state.history.filter(turn => turn.sharedReserve);
  const reserveRecipients = [...new Set(reserveTransfers.map(turn => turn.sharedReserve))];
  const promisedSharing = state.history[0]?.shareReserve !== false;
  const sharing = reserveTransfers.length
    ? ` Mossbank kept its promise, sharing ${reserveTransfers.length} cup${reserveTransfers.length === 1 ? '' : 's'} with ${reserveRecipients.length === 1 ? reserveRecipients[0] : `${reserveRecipients.slice(0, -1).join(', ')} and ${reserveRecipients.at(-1)}`}.`
    : promisedSharing
      ? ' Mossbank promised to share every safe surplus cup; none was needed.'
      : ' Mossbank kept its promise to keep every cup.';
  const healthy = state.towns.filter(roofSupplied).length;
  const indebted = state.towns.filter(t => !roofSupplied(t))
    .sort((a, b) => (a.roofDebtSince ?? Infinity) - (b.roofDebtSince ?? Infinity))
    .map(t => {
      const missing = roofNeeds(t).map(key => t.promise === key ? `${key} reserve` : key).join(' + ');
      return `${t.name}${t.roofDebtSince == null ? '' : ` (since day ${t.roofDebtSince}; needs ${missing})`}`;
    });
  if (healthy === state.towns.length && state.strain < 4 && state.roofDebt === 0) return `A rare season: every town enters winter provisioned.${sharing}`;
  if (healthy >= 4 && state.roofDebt <= 1) return `The valley holds, though the weather left debts behind.${sharing}`;
  const named = indebted.length === 1
    ? indebted[0]
    : `${indebted.slice(0, -1).join(', ')} and ${indebted.at(-1)}`;
  return `The barge completes its circuit. ${named} ${indebted.length === 1 ? 'remembers' : 'remember'} who received the sky.${sharing}`;
}
