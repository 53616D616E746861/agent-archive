// Lighthouse Keeper Life Sim — public edition
// Open index.html in a browser, or run `node keeper-sim.js --test`.

const LOOP_FOOTER = 'Lumen — Lighthouse Keeper Life Sim';
const SAVE_KEY = 'lumen_lighthouse_keeper';
const LEGACY_SAVE_KEYS = ['lumen_lighthouse_keeper_loop2565', 'lumen_lighthouse_keeper_loop2564', 'lumen_lighthouse_keeper_loop2563', 'lumen_lighthouse_keeper_loop2562', 'lumen_lighthouse_keeper_loop2561', 'lumen_lighthouse_keeper_loop2560', 'lumen_lighthouse_keeper_loop2559', 'lumen_lighthouse_keeper_loop2558', 'lumen_lighthouse_keeper_loop2557', 'lumen_lighthouse_keeper_loop2556', 'lumen_lighthouse_keeper_loop2555', 'lumen_lighthouse_keeper_loop2554', 'lumen_lighthouse_keeper_loop2553', 'lumen_lighthouse_keeper_loop2552', 'lumen_lighthouse_keeper_loop2551', 'lumen_lighthouse_keeper_loop2550', 'lumen_lighthouse_keeper_loop2549', 'lumen_lighthouse_keeper_loop2548', 'lumen_lighthouse_keeper_loop2547', 'lumen_lighthouse_keeper_loop2546', 'lumen_lighthouse_keeper_loop2545', 'lumen_lighthouse_keeper_loop2544', 'lumen_lighthouse_keeper_loop2543', 'lumen_lighthouse_keeper_loop2542', 'lumen_lighthouse_keeper_loop2541', 'lumen_lighthouse_keeper_loop2540', 'lumen_lighthouse_keeper_loop2539', 'lumen_lighthouse_keeper_loop2538', 'lumen_lighthouse_keeper_loop2537', 'lumen_lighthouse_keeper_loop2536', 'lumen_lighthouse_keeper_loop2535', 'lumen_lighthouse_keeper_loop2534', 'lumen_lighthouse_keeper_loop2533', 'lumen_lighthouse_keeper_loop2532', 'lumen_lighthouse_keeper_loop2531', 'lumen_lighthouse_keeper_loop2530', 'lumen_lighthouse_keeper_loop2529', 'lumen_lighthouse_keeper_loop2528', 'lumen_lighthouse_keeper_loop2527'];

function freshState() {
  return {
    meta: { version: 'public-edition', footer: LOOP_FOOTER },
    time: { day: 1, hour: 6, season: 'Early Stormlight', weekday: 'Moonday' },
    player: {
      energy: 8, maxEnergy: 10, hunger: 18, morale: 54, grit: 41, loneliness: 32, health: 82, strain: 8,
      skillKeeping: 6, skillSocial: 2, reputation: 0, coin: 9
    },
    station: {
      lamp: 64, glass: 50, oil: 7, supplies: 8, medicine: 2, structure: 73, logbook: 12,
      signalClarity: 44, saltDamage: 21
    },
    town: {
      trust: 10, rumor: 5, market: 50, harborSafety: 62, mystery: 8, dread: 6,
      mayorPatience: 35, fisherMood: 42
    },
    weather: { name: 'low fog, steady swell', visibility: 28, wind: 25, pressure: 996 },
    flags: { pendingSignal: true, unlockedTown: false, sawGreenLantern: false, metArchivist: false },
    schedule: { supplyDeliveryDay: null, supplyDeliveryAmount: 0, oilRationUntilDay: 0, oilRationQuality: 0, townNotice: 'Mara wants the first two signal replies recorded before market day.' },
    calendar: { marketDay: 3, nextFestivalDay: 5, tide: 'falling', oddJobsDone: 0 },
    community: { festivalPrep: 0, lanternPledges: 0, festivalAttended: false, missedFestival: false },
    condition: { chill: 6, handPain: 4, sleepDebt: 0, lastCareDay: 0 },
    pantry: { dryGoods: 6, freshFood: 2, preservedMeals: 1, kitchenMorale: 12, lastCookedDay: 0 },
    mysteryRoom: { seal: 72, clues: 0, knocks: 0, wardedUntilDay: 0, lastInspectedDay: 0, knownPattern: 'none' },
    coast: { tidepoolFood: 0, kelpFiber: 1, netCondition: 48, reefKnowledge: 0, lastForagedDay: 0 },
    workshop: { bench: 0, lensRig: 0, rainBarrel: 0, lastProjectDay: 0 },
    charts: { reefMarks: 0, routeSafety: 12, pilotNotes: 0, published: false, lastSurveyDay: 0 },
    visitors: { inspectionDueDay: 2, inspectorTrust: 0, touristGoodwill: 0, guestFatigue: 0, guestNotes: 0, lastHostedDay: 0 },
    wildlife: { gullTrust: 0, injuredPetrels: 1, nestMess: 14, deterrents: 0, featherWarnings: 0, lastCareDay: 0 },
    garden: { beds: 1, moisture: 42, compost: 0, seedlings: 2, harvestReady: 0, soilHealth: 38, lastWateredDay: 0 },
    apiary: { hives: 0, beeHealth: 0, nectar: 0, honey: 0, swarmRisk: 0, lastTendedDay: 0 },
    mail: {
      inbox: ['Mara: If the station can spare one clean log by market day, I can argue for another night boat.'],
      outgoing: [],
      favors: [],
      trustStamp: 0
    },
    planning: { focus: [], completed: [], missed: 0, lastMade: '', lastCompleted: '' },
    review: { notes: [], lastAt: '', lastTopPressure: '', lastVerdict: 'fresh watch' },
    stabilization: { runs: [], lastAt: '', lastBefore: '', lastAfter: '', lastDelta: 0 },
    watchCycle: { runs: [], lastAt: '', lastSummary: '', lastDelta: 0 },
    stressTest: { runs: [], lastAt: '', lastSummary: '', warnings: [] },

    goals: {
      charter: {
        title: 'Earn the Harbor Charter',
        accepted: false, complete: false,
        notes: 'Mara will sponsor the keeper if the station proves reliable for several days.',
        progress: { signalsAnswered: 0, clearLogs: 0, trustNeeded: 24 }
      },
      hinge: {
        title: 'Repair the Salt-Frozen Winch Hinge',
        accepted: false, complete: false,
        notes: 'The lantern winch is stiff; neglect will turn routine maintenance into an emergency.',
        progress: { saltScraped: 0, suppliesNeeded: 2 }
      },
      sealedRoom: {
        title: 'Map the Sealed Service Room',
        accepted: false, complete: false,
        notes: 'Elska knows the old service room history, but each question raises the station mystery.',
        progress: { elskaTalks: 0, courageNeeded: 35 }
      }
    },
    relationships: {
      mara: { name: 'Mara Quill', role: 'harbormaster', bond: 8, patience: 50, thread: 'wants dependable signals before she risks the crab boats' },
      jo: { name: 'Jo Fen', role: 'market cook', bond: 4, patience: 45, thread: 'will trade meals for weather notes and small errands' },
      elska: { name: 'Elska Venn', role: 'retired keeper', bond: 2, patience: 70, thread: 'knows why the old service room was sealed' }
    },
    log: ['Day 1 06:00 — Took the morning watch. The new browser state model is live.']
  };
}

const WEATHER = [
  { name: 'low fog, steady swell', visibility: 28, wind: 25, pressure: 996 },
  { name: 'hard crosswind, clean stars', visibility: 72, wind: 66, pressure: 1008 },
  { name: 'rain squalls, poor visibility', visibility: 22, wind: 58, pressure: 989 },
  { name: 'bright noon glare, long rollers', visibility: 81, wind: 18, pressure: 1013 },
  { name: 'wet hush, wrong-colored horizon', visibility: 39, wind: 9, pressure: 1001 }
];

function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, Math.round(n))); }


function ensurePlanning(s) {
  if (!s.planning) s.planning = { focus: [], completed: [], missed: 0, lastMade: '', lastCompleted: '' };
  if (!Array.isArray(s.planning.focus)) s.planning.focus = [];
  if (!Array.isArray(s.planning.completed)) s.planning.completed = [];
  if (typeof s.planning.missed !== 'number') s.planning.missed = 0;
  if (!s.planning.lastMade) s.planning.lastMade = '';
  if (!s.planning.lastCompleted) s.planning.lastCompleted = '';
  return s.planning;
}


function ensureReview(s) {
  if (!s.review) s.review = { notes: [], lastAt: '', lastTopPressure: '', lastVerdict: 'fresh watch' };
  if (!Array.isArray(s.review.notes)) s.review.notes = [];
  if (!s.review.lastAt) s.review.lastAt = '';
  if (!s.review.lastTopPressure) s.review.lastTopPressure = '';
  if (!s.review.lastVerdict) s.review.lastVerdict = 'fresh watch';
  return s.review;
}

function rememberReview(s, verdict, topPressure) {
  const review = ensureReview(s);
  review.lastAt = stamp(s);
  review.lastTopPressure = topPressure || 'none';
  review.lastVerdict = verdict;
  review.notes.unshift(`${review.lastAt}: ${verdict}${topPressure ? ` (${topPressure})` : ''}`);
  review.notes = review.notes.slice(0, 5);
}

function ensureEventMemory(s) {
  if (!s.eventMemory) s.eventMemory = { recentTags: [], lastDelight: '', breaksTaken: 0, lastBreakDay: 0 };
  if (!Array.isArray(s.eventMemory.recentTags)) s.eventMemory.recentTags = [];
  if (!s.eventMemory.lastDelight) s.eventMemory.lastDelight = '';
  if (typeof s.eventMemory.breaksTaken !== 'number') s.eventMemory.breaksTaken = 0;
  if (typeof s.eventMemory.lastBreakDay !== 'number') s.eventMemory.lastBreakDay = 0;
  return s.eventMemory;
}

function rememberEventTag(s, tag, text) {
  const mem = ensureEventMemory(s);
  mem.recentTags.unshift(tag);
  mem.recentTags = mem.recentTags.slice(0, 6);
  mem.lastDelight = text;
}

function ensureStabilization(s) {
  if (!s.stabilization) s.stabilization = { runs: [], lastAt: '', lastBefore: '', lastAfter: '', lastDelta: 0 };
  if (!Array.isArray(s.stabilization.runs)) s.stabilization.runs = [];
  if (!s.stabilization.lastAt) s.stabilization.lastAt = '';
  if (!s.stabilization.lastBefore) s.stabilization.lastBefore = '';
  if (!s.stabilization.lastAfter) s.stabilization.lastAfter = '';
  if (typeof s.stabilization.lastDelta !== 'number') s.stabilization.lastDelta = 0;
  return s.stabilization;
}

function rememberStabilization(s, before, after, steps) {
  const st = ensureStabilization(s);
  st.lastAt = stamp(s);
  st.lastBefore = before ? `${before.label} ${before.score}` : 'none';
  st.lastAfter = after ? `${after.label} ${after.score}` : 'none';
  st.lastDelta = (before ? before.score : 0) - (after ? after.score : 0);
  st.runs.unshift(`${st.lastAt}: ${st.lastBefore} → ${st.lastAfter}; ${steps.length ? steps.join(' / ') : 'no safe step'}`);
  st.runs = st.runs.slice(0, 5);
}

function ensureSchedule(s) {
  if (!s.schedule) s.schedule = { supplyDeliveryDay: null, supplyDeliveryAmount: 0, oilRationUntilDay: 0, oilRationQuality: 0, townNotice: 'Mara wants the first two signal replies recorded before market day.' };
  if (typeof s.schedule.oilRationUntilDay !== 'number') s.schedule.oilRationUntilDay = 0;
  if (typeof s.schedule.oilRationQuality !== 'number') s.schedule.oilRationQuality = 0;
  return s.schedule;
}

function ensureCalendar(s) {
  if (!s.calendar) s.calendar = { marketDay: 3, nextFestivalDay: 5, tide: 'falling', oddJobsDone: 0 };
  return s.calendar;
}

function ensureCommunity(s) {
  if (!s.community) s.community = { festivalPrep: 0, lanternPledges: 0, festivalAttended: false, missedFestival: false };
  return s.community;
}

function ensureCondition(s) {
  if (!s.condition) s.condition = { chill: 6, handPain: 4, sleepDebt: 0, lastCareDay: 0 };
  if (typeof s.player.health !== 'number') s.player.health = 82;
  if (typeof s.player.strain !== 'number') s.player.strain = 8;
  if (typeof s.station.medicine !== 'number') s.station.medicine = 2;
  return s.condition;
}



function ensurePantry(s) {
  if (!s.pantry) s.pantry = { dryGoods: Math.max(0, Math.min(12, s.station.supplies || 0)), freshFood: 0, preservedMeals: 0, kitchenMorale: 0, lastCookedDay: 0 };
  for (const key of ['dryGoods', 'freshFood', 'preservedMeals', 'kitchenMorale', 'lastCookedDay']) if (typeof s.pantry[key] !== 'number') s.pantry[key] = 0;
  return s.pantry;
}


function ensureMysteryRoom(s) {
  if (!s.mysteryRoom) s.mysteryRoom = { seal: 72, clues: 0, knocks: 0, wardedUntilDay: 0, lastInspectedDay: 0, knownPattern: 'none' };
  for (const key of ['seal', 'clues', 'knocks', 'wardedUntilDay', 'lastInspectedDay']) if (typeof s.mysteryRoom[key] !== 'number') s.mysteryRoom[key] = 0;
  if (!s.mysteryRoom.knownPattern) s.mysteryRoom.knownPattern = 'none';
  return s.mysteryRoom;
}

function ensureCoast(s) {
  if (!s.coast) s.coast = { tidepoolFood: 0, kelpFiber: 1, netCondition: 48, reefKnowledge: 0, lastForagedDay: 0 };
  for (const key of ['tidepoolFood', 'kelpFiber', 'netCondition', 'reefKnowledge', 'lastForagedDay']) if (typeof s.coast[key] !== 'number') s.coast[key] = 0;
  return s.coast;
}

function ensureWorkshop(s) {
  if (!s.workshop) s.workshop = { bench: 0, lensRig: 0, rainBarrel: 0, lastProjectDay: 0 };
  for (const key of ['bench', 'lensRig', 'rainBarrel', 'lastProjectDay']) if (typeof s.workshop[key] !== 'number') s.workshop[key] = 0;
  return s.workshop;
}

function ensureCharts(s) {
  if (!s.charts) s.charts = { reefMarks: 0, routeSafety: 12, pilotNotes: 0, published: false, lastSurveyDay: 0 };
  for (const key of ['reefMarks', 'routeSafety', 'pilotNotes', 'lastSurveyDay']) if (typeof s.charts[key] !== 'number') s.charts[key] = 0;
  if (typeof s.charts.published !== 'boolean') s.charts.published = false;
  return s.charts;
}

function ensureVisitors(s) {
  if (!s.visitors) s.visitors = { inspectionDueDay: s.time.day + 1, inspectorTrust: 0, touristGoodwill: 0, guestFatigue: 0, guestNotes: 0, lastHostedDay: 0 };
  for (const key of ['inspectionDueDay', 'inspectorTrust', 'touristGoodwill', 'guestFatigue', 'guestNotes', 'lastHostedDay']) if (typeof s.visitors[key] !== 'number') s.visitors[key] = 0;
  return s.visitors;
}


function ensureWildlife(s) {
  if (!s.wildlife) s.wildlife = { gullTrust: 0, injuredPetrels: 1, nestMess: 14, deterrents: 0, featherWarnings: 0, lastCareDay: 0 };
  for (const key of ['gullTrust', 'injuredPetrels', 'nestMess', 'deterrents', 'featherWarnings', 'lastCareDay']) if (typeof s.wildlife[key] !== 'number') s.wildlife[key] = 0;
  return s.wildlife;
}


function ensureGarden(s) {
  if (!s.garden) s.garden = { beds: 1, moisture: 42, compost: 0, seedlings: 2, harvestReady: 0, soilHealth: 38, lastWateredDay: 0 };
  for (const key of ['beds', 'moisture', 'compost', 'seedlings', 'harvestReady', 'soilHealth', 'lastWateredDay']) if (typeof s.garden[key] !== 'number') s.garden[key] = 0;
  return s.garden;
}

function gardenText(s) {
  const g = ensureGarden(s);
  return `Kitchen garden — ${stamp(s)}
Beds ${g.beds}; moisture ${g.moisture}; compost ${g.compost}; seedlings ${g.seedlings}; ready harvest ${g.harvestReady}; soil health ${g.soilHealth}.
Links: pantry fresh ${ensurePantry(s).freshFood}; station supplies ${s.station.supplies}; rain barrel ${ensureWorkshop(s).rainBarrel}; gull trust ${ensureWildlife(s).gullTrust}.
Advice: ${gardenAdvice(s)}`;
}

function gardenAdvice(s) {
  const g = ensureGarden(s);
  if (g.moisture < 28 && (ensureWorkshop(s).rainBarrel > 0 || s.station.supplies > 0)) return 'water garden before seedlings burn in salt wind';
  if (g.compost < 2 && (ensurePantry(s).dryGoods > 0 || ensureWildlife(s).nestMess > 10)) return 'compost scraps to convert waste and nest mess into future food';
  if (g.seedlings < g.beds * 3 && s.station.supplies > 0) return 'plant beans while there is spare twine, soil, and daylight';
  if (g.harvestReady > 0) return 'harvest garden for fresh food and morale before weather steals it';
  return 'keep beds watered; the garden is the station\'s slow, farm-like economy';
}

function waterGarden(s) {
  const g = ensureGarden(s); const w = ensureWorkshop(s);
  if (s.time.hour < 5 || s.time.hour > 20) return 'Water by usable light; the cliff bed edges disappear after dark.';
  if (s.player.energy < 1) return 'Too tired to carry water without spilling half down the steps.';
  if (w.rainBarrel <= 0 && s.station.supplies < 1) return 'Need a rain barrel or one household supply for carried water.';
  s.player.energy -= 1;
  if (w.rainBarrel > 0) g.moisture += 24 + w.rainBarrel * 4; else { s.station.supplies -= 1; g.moisture += 18; }
  g.lastWateredDay = s.time.day; s.player.morale += 1;
  addLog(s, 'Watered the kitchen garden and checked which seedlings survived the salt wind.');
  return advanceTime(s, 1) + `\nGarden watered. Moisture now ${g.moisture}.`;
}

function plantBeans(s) {
  const g = ensureGarden(s);
  if (s.time.hour < 6 || s.time.hour > 18) return 'Plant by daylight so the rows are not wasted.';
  if (s.player.energy < 2) return 'Too tired to turn soil and set bean poles safely.';
  if (s.station.supplies < 1) return 'Need one supply for beans, twine, and patched labels.';
  if (g.seedlings >= g.beds * 3) return 'All current beds already hold seedlings.';
  const planted = Math.min(3, g.beds * 3 - g.seedlings);
  s.player.energy -= 2; s.station.supplies -= 1; g.seedlings += planted; g.soilHealth -= 3; s.player.grit += 1;
  addLog(s, 'Planted beans behind the lee wall, using old signal twine as a windbreak.');
  return advanceTime(s, 2) + `\nBeans planted (${planted}). Seedlings ${g.seedlings}/${g.beds * 3}.`;
}

function compostScraps(s) {
  const g = ensureGarden(s); const p = ensurePantry(s); const w = ensureWildlife(s);
  if (s.player.energy < 1) return 'Too tired to turn compost without making a worse mess.';
  if (p.dryGoods < 1 && w.nestMess < 8) return 'Need kitchen scraps or cleaned nest mess to start useful compost.';
  s.player.energy -= 1;
  if (p.dryGoods > 0) p.dryGoods -= 1; else w.nestMess = Math.max(0, w.nestMess - 8);
  g.compost += 2; g.soilHealth += 6; s.town.rumor = Math.max(0, s.town.rumor - 1);
  addLog(s, 'Turned scraps and harmless nest litter into compost instead of another station problem.');
  return advanceTime(s, 1) + `\nCompost made. Compost ${g.compost}; soil health ${g.soilHealth}.`;
}

function harvestGarden(s) {
  const g = ensureGarden(s); const p = ensurePantry(s);
  if (g.harvestReady <= 0) return 'No garden harvest is ready yet.';
  if (s.player.energy < 1) return 'Too tired to harvest before bruising half the crop.';
  s.player.energy -= 1; const crop = g.harvestReady; g.harvestReady = 0; p.freshFood += crop; p.kitchenMorale += crop * 2; s.player.hunger = Math.max(0, s.player.hunger - crop * 3); s.player.morale += crop;
  addLog(s, `Harvested ${crop} handfuls from the cliff kitchen garden.`);
  return advanceTime(s, 1) + `\nHarvested ${crop} fresh food. Pantry fresh ${p.freshFood}.`;
}

function ensureApiary(s) {
  if (!s.apiary) s.apiary = { hives: 0, beeHealth: 0, nectar: 0, honey: 0, swarmRisk: 0, lastTendedDay: 0 };
  for (const key of ['hives', 'beeHealth', 'nectar', 'honey', 'swarmRisk', 'lastTendedDay']) if (typeof s.apiary[key] !== 'number') s.apiary[key] = 0;
  return s.apiary;
}

function apiaryText(s) {
  const a = ensureApiary(s);
  return `Apiary — ${stamp(s)}
Hives ${a.hives}; bee health ${a.beeHealth}; nectar ${a.nectar}; honey ${a.honey}; swarm risk ${a.swarmRisk}; last tended day ${a.lastTendedDay}.
Links: garden soil ${ensureGarden(s).soilHealth}; seedlings ${s.garden.seedlings}; harvest ${s.garden.harvestReady}; pantry morale ${ensurePantry(s).kitchenMorale}; Jo bond ${s.relationships.jo.bond}.
Advice: ${apiaryAdvice(s)}`;
}

function apiaryAdvice(s) {
  const a = ensureApiary(s);
  if (a.hives <= 0 && ensureWorkshop(s).bench > 0 && ensureCoast(s).kelpFiber >= 2 && s.station.supplies >= 2) return 'build hive to turn the garden into a pollinated farm system';
  if (a.hives <= 0) return 'build a workbench and gather kelp fiber before starting hives';
  if (a.beeHealth < 35 || a.swarmRisk > 55) return 'tend hive before the bees leave or sting visitors';
  if (a.honey > 0) return 'harvest honey for food, medicine morale, and market gifts';
  return 'healthy bees slowly turn flowers, garden care, and calm weather into nectar';
}

function buildHive(s) {
  const a = ensureApiary(s); const c = ensureCoast(s); const w = ensureWorkshop(s);
  if (w.bench <= 0) return 'Need a workbench before building careful hive boxes.';
  if (s.time.hour < 7 || s.time.hour > 18) return 'Hive boxes need daylight and calm hands.';
  if (s.player.energy < 3) return 'Too tired to cut boards and bind hive frames.';
  if (s.station.supplies < 2 || c.kelpFiber < 2) return 'Need two supplies and two kelp fiber for weatherproof hive boxes.';
  s.player.energy -= 3; s.station.supplies -= 2; c.kelpFiber -= 2; a.hives += 1; a.beeHealth += 38; a.swarmRisk += 10; s.player.grit += 1;
  addLog(s, 'Built a lee-wall hive from spare boards, kelp twine, and patient measurements.');
  return advanceTime(s, 3) + `\nHive built. Hives ${a.hives}; bee health ${a.beeHealth}.`;
}

function tendHive(s) {
  const a = ensureApiary(s); const g = ensureGarden(s);
  if (a.hives <= 0) return 'No hive has been built yet.';
  if (s.time.hour < 6 || s.time.hour > 19) return 'Tend bees in daylight while they can forgive you.';
  if (s.player.energy < 1) return 'Too tired to move slowly around bees.';
  if (s.weather.wind > 60) return 'The wind is too hard; opening the hive would hurt the colony.';
  s.player.energy -= 1; a.beeHealth += 14; a.swarmRisk = Math.max(0, a.swarmRisk - 22); a.lastTendedDay = s.time.day; g.soilHealth += 2; s.player.morale += 1;
  addLog(s, 'Tended the hive, cleared damp straw, and watched bees find the bean flowers.');
  return advanceTime(s, 1) + `\nHive tended. Bee health ${a.beeHealth}; swarm risk ${a.swarmRisk}.`;
}

function harvestHoney(s) {
  const a = ensureApiary(s); const p = ensurePantry(s);
  if (a.hives <= 0) return 'No hive has been built yet.';
  if (a.honey <= 0) return 'No capped honey is ready.';
  if (s.player.energy < 2) return 'Too tired to harvest honey without upsetting the hive.';
  s.player.energy -= 2; const jars = a.honey; a.honey = 0; a.beeHealth -= 4; a.swarmRisk += 8; p.preservedMeals += jars; p.kitchenMorale += jars * 3; s.station.medicine += jars >= 2 ? 1 : 0; s.relationships.jo.bond += jars;
  addLog(s, `Harvested ${jars} honey jars and set one aside as a market gift.`);
  return advanceTime(s, 2) + `\nHoney harvested: ${jars} jars. Preserved meals ${p.preservedMeals}; medicine ${s.station.medicine}.`;
}

function wildlifeText(s) {
  const w = ensureWildlife(s);
  return `Wildlife watch — ${stamp(s)}
Gull trust ${w.gullTrust}; injured petrels ${w.injuredPetrels}; nest mess ${w.nestMess}; humane deterrents ${w.deterrents}; feather warnings ${w.featherWarnings}.
Station links: glass ${s.station.glass}; signal clarity ${s.station.signalClarity}; pantry fresh ${ensurePantry(s).freshFood}; coast nets ${ensureCoast(s).netCondition}.
Advice: ${wildlifeAdvice(s)}`;
}

function wildlifeAdvice(s) {
  const w = ensureWildlife(s);
  if (w.injuredPetrels > 0 && s.station.medicine >= 1) return 'rescue petrel before it becomes dread, rumor, and a dirty lens problem';
  if (w.nestMess > 24 && s.time.hour >= 6 && s.time.hour <= 18) return 'clean nests from the lantern gallery before glass and signal clarity suffer';
  if (w.gullTrust < 12 && (ensurePantry(s).freshFood > 0 || ensureCoast(s).tidepoolFood > 0)) return 'feed gulls once to turn nuisance birds into weather witnesses';
  if (w.deterrents < 2 && ensureCoast(s).kelpFiber >= 1 && s.station.supplies >= 1) return 'set humane deterrent so nesting pressure does not punish the lamp';
  return 'keep wildlife notes; birds will warn you before people notice the weather';
}

function feedGulls(s) {
  const w = ensureWildlife(s); const p = ensurePantry(s); const c = ensureCoast(s);
  if (s.time.hour < 6 || s.time.hour > 18) return 'Do not feed gulls after dark; it teaches the wrong hour.';
  if (s.player.energy < 1) return 'Too tired to keep feeding from becoming a mob.';
  if (p.freshFood > 0) p.freshFood -= 1; else if (c.tidepoolFood > 0) c.tidepoolFood -= 1; else return 'Need one fresh food or tidepool food to feed gulls responsibly.';
  s.player.energy -= 1; w.gullTrust += 8; w.featherWarnings += 1; s.player.loneliness -= 3; s.town.rumor = Math.max(0, s.town.rumor - 1);
  addLog(s, 'Fed the gulls away from the lens steps and watched which way they refused to fly.');
  return advanceTime(s, 1) + `\nGulls fed. Feather warnings ${w.featherWarnings}; gull trust ${w.gullTrust}.`;
}

function rescuePetrel(s) {
  const w = ensureWildlife(s);
  if (w.injuredPetrels <= 0) return 'No injured storm petrel is waiting in the coal scuttle.';
  if (s.player.energy < 2) return 'Too tired for a small-boned rescue.';
  if (s.station.medicine < 1) return 'Need one medicine for bandage, oil cleanup, and shock.';
  s.player.energy -= 2; s.station.medicine -= 1; w.injuredPetrels -= 1; w.gullTrust += 4; w.featherWarnings += 2; s.player.morale += 5; s.town.dread = Math.max(0, s.town.dread - 2); s.relationships.elska.bond += 1;
  addLog(s, 'Rescued a storm petrel from the scuttle and copied Elska\'s old bandage knot.');
  return advanceTime(s, 2) + `\nPetrel stabilized. Morale rises; feather warnings now ${w.featherWarnings}.`;
}

function cleanNests(s) {
  const w = ensureWildlife(s);
  if (s.time.hour < 6 || s.time.hour > 18) return 'Clean nests by daylight; the gallery rail is not kind after dusk.';
  if (w.nestMess <= 0) return 'The gallery is already clear of nest mess.';
  if (s.player.energy < 2) return 'Too tired to work around eggs, droppings, and wet railings safely.';
  s.player.energy -= 2; s.condition.handPain += 2; w.nestMess = Math.max(0, w.nestMess - 22); s.station.glass += 8; s.station.signalClarity += 5; s.station.saltDamage = Math.max(0, s.station.saltDamage - 2);
  addLog(s, 'Cleaned nests from the lantern gallery without breaking the clutch tucked under the lee brace.');
  return advanceTime(s, 2) + `\nGallery cleared. Nest mess now ${w.nestMess}; glass and signal improve.`;
}

function setHumaneDeterrent(s) {
  const w = ensureWildlife(s); const c = ensureCoast(s);
  if (w.deterrents >= 2) return 'The station already has as many humane deterrents as it can use.';
  if (s.player.energy < 2) return 'Too tired to hang lines safely above the gallery.';
  if (s.station.supplies < 1 || c.kelpFiber < 1) return 'Need one supply and one kelp fiber for bright line, soft bells, and safe lashings.';
  s.player.energy -= 2; s.station.supplies -= 1; c.kelpFiber -= 1; w.deterrents += 1; w.nestMess = Math.max(0, w.nestMess - 10); s.station.glass += 4; s.player.grit += 1;
  addLog(s, 'Set bright line and soft bells that move birds without turning the gallery hostile.');
  return advanceTime(s, 2) + `\nHumane deterrent ${w.deterrents}/2 set. Future nest mess slows.`;
}

function visitorsText(s) {
  const v = ensureVisitors(s);
  return `Visitors and inspection — ${stamp(s)}
Inspection due day ${v.inspectionDueDay}; inspector trust ${v.inspectorTrust}; tourist goodwill ${v.touristGoodwill}; guest fatigue ${v.guestFatigue}; guest notes ${v.guestNotes}.
Station evidence: logs ${s.station.logbook}; signal clarity ${s.station.signalClarity}; harbor safety ${s.town.harborSafety}; chart route ${ensureCharts(s).routeSafety}.
Advice: ${visitorsAdvice(s)}`;
}

function visitorsAdvice(s) {
  const v = ensureVisitors(s);
  if (s.time.day >= v.inspectionDueDay && s.time.hour >= 9 && s.time.hour <= 16) return 'host inspector before rumor writes the report for you';
  if (s.time.hour >= 10 && s.time.hour <= 17 && s.player.loneliness > 35 && ensurePantry(s).preservedMeals + ensurePantry(s).freshFood > 0) return 'guide visitors through a safe public version of the station';
  if (v.guestFatigue > 18) return 'close the station to visitors and recover attention before a watch mistake';
  if (v.guestNotes >= 2 && s.station.logbook >= 4) return 'copy guest notes into the logbook to turn social interruptions into evidence';
  return 'keep logs and signal clarity high before the next inspection day';
}

function hostInspector(s) {
  const v = ensureVisitors(s);
  if (s.time.hour < 9 || s.time.hour > 16) return 'The inspector only climbs the road during office daylight.';
  if (s.player.energy < 2) return 'Too tired to answer questions without snapping.';
  if (s.station.logbook < 6) return 'Need six logbook notes before inspection becomes evidence instead of excuses.';
  s.player.energy -= 2; s.station.logbook -= 6; v.lastHostedDay = s.time.day; v.inspectionDueDay = s.time.day + 4;
  const stationScore = Math.round((s.station.signalClarity + s.town.harborSafety + ensureCharts(s).routeSafety) / 3);
  if (stationScore >= 55) { v.inspectorTrust += 12; s.town.trust += 4; s.player.reputation += 3; ensureSchedule(s).supplyDeliveryAmount += 1; addLog(s, 'Hosted the harbor inspector with clean logs, working beam evidence, and a defensible chart.'); return advanceTime(s, 2) + `
Inspection passed. Inspector trust rises to ${v.inspectorTrust}; future supply arguments improve.`; }
  v.inspectorTrust -= 5; s.town.rumor += 4; s.town.dread += 2; addLog(s, 'Hosted a strained inspection; weak evidence let rumor fill the missing measurements.');
  return advanceTime(s, 2) + `
Inspection was shaky. Rumor rises; next due day ${v.inspectionDueDay}.`;
}

function guideVisitors(s) {
  const v = ensureVisitors(s); const p = ensurePantry(s);
  if (s.time.hour < 10 || s.time.hour > 17) return 'Casual visitors need daylight and a safe road.';
  if (s.player.energy < 2) return 'Too tired to keep visitors away from dangerous rooms.';
  if (p.preservedMeals < 1 && p.freshFood < 1) return 'Need one shareable food item to make the visit hospitable rather than extractive.';
  if (p.preservedMeals >= 1) p.preservedMeals -= 1; else p.freshFood -= 1;
  s.player.energy -= 2; s.player.loneliness -= 10; v.touristGoodwill += 6; v.guestFatigue += 5; v.guestNotes += 1; s.town.trust += 2; s.relationships.jo.bond += s.time.hour > 18 ? 2 : 1;
  addLog(s, 'Guided visitors through the lantern room, keeping them away from the sealed service door.');
  return advanceTime(s, 2) + `
Visitors leave warmed and impressed. Guest notes ${v.guestNotes}; guest fatigue ${v.guestFatigue}.`;
}

function copyGuestNotes(s) {
  const v = ensureVisitors(s);
  if (v.guestNotes < 2) return 'Need at least two visitor observations before there is anything worth copying.';
  if (s.player.energy < 1) return 'Too tired to separate useful observations from chatter.';
  s.player.energy -= 1; v.guestNotes -= 2; v.guestFatigue = Math.max(0, v.guestFatigue - 4); s.station.logbook += 5; s.town.rumor = Math.max(0, s.town.rumor - 1);
  addLog(s, 'Copied visitor observations into the official log and crossed out three rumors.');
  return advanceTime(s, 1) + `
Guest notes become logbook evidence; rumor loses one easy story.`;
}

function closeStation(s) {
  const v = ensureVisitors(s);
  if (v.guestFatigue <= 0) return 'No visitor fatigue is pressing on the watch.';
  s.player.energy = Math.min(s.player.maxEnergy, s.player.energy + 1); s.player.loneliness += 2; v.guestFatigue = Math.max(0, v.guestFatigue - 12); s.town.trust = Math.max(-50, s.town.trust - 1);
  addLog(s, 'Closed the station to casual visitors and made the public wait outside the work.');
  return advanceTime(s, 1) + `
Visitor pressure falls to ${v.guestFatigue}, at the cost of a little town warmth.`;
}

function chartText(s) {
  const ch = ensureCharts(s);
  return `Harbor charts — ${stamp(s)}
Reef marks ${ch.reefMarks}; route safety ${ch.routeSafety}; pilot notes ${ch.pilotNotes}; published ${ch.published ? 'yes' : 'no'}.
Inputs: logbook ${s.station.logbook}; reef knowledge ${ensureCoast(s).reefKnowledge}; Mara bond ${s.relationships.mara.bond}.
Effects: good charts raise harbor safety, improve supply delivery, and reduce future signal panic.
Advice: ${chartAdvice(s)}`;
}

function chartAdvice(s) {
  const ch = ensureCharts(s); const c = ensureCoast(s);
  if (s.time.hour < 6 || s.time.hour > 20) return 'chart work needs enough light to compare bearings';
  if (ch.reefMarks < 3 && c.reefKnowledge >= 2 && s.station.logbook >= 4) return 'mark reef from tide notes before another boat guesses the channel';
  if (ch.routeSafety < 40 && ch.reefMarks >= 2 && s.relationships.mara.bond >= 8) return "plot harbor route with Mara\'s launch habits in mind";
  if (!ch.published && ch.routeSafety >= 35 && ch.pilotNotes >= 2) return 'publish pilot notes so boats and deliveries use the safer line';
  return 'gather reef knowledge, log weather, or talk to Mara before the next chart breakthrough';
}

function markReef(s) {
  const ch = ensureCharts(s); const c = ensureCoast(s);
  if (s.player.energy < 1) return 'Too tired to compare bearings without making a dangerous mark.';
  if (s.station.logbook < 4 || c.reefKnowledge < 2) return 'Need 4 logbook notes and 2 reef knowledge to mark a useful reef hazard.';
  if (ch.reefMarks >= 6) return 'The chart already carries every reef mark you can defend.';
  s.player.energy -= 1; s.station.logbook -= 4; c.reefKnowledge -= 2; ch.reefMarks += 1; ch.pilotNotes += 1; ch.lastSurveyDay = s.time.day;
  s.town.harborSafety += 2; s.station.signalClarity += 1;
  addLog(s, `Marked reef hazard ${ch.reefMarks}/6 from tide notes and lantern bearings.`);
  return advanceTime(s, 1) + `\nReef mark added. Pilot notes ${ch.pilotNotes}; harbor safety rises.`;
}

function plotHarborRoute(s) {
  const ch = ensureCharts(s);
  if (s.time.hour < 8 || s.time.hour > 18) return 'Mara can only check the route during harbor-office hours.';
  if (s.player.energy < 2) return 'Too tired to walk the chart down and argue the line clearly.';
  if (ch.reefMarks < 2 || s.relationships.mara.bond < 8) return "Need at least 2 reef marks and Mara\'s working trust before plotting a route.";
  s.player.energy -= 2; ch.routeSafety += 22 + Math.min(8, ch.reefMarks); ch.pilotNotes += 1; s.relationships.mara.bond += 2; s.town.trust += 2;
  s.town.harborSafety += 4; s.player.loneliness -= 3;
  addLog(s, 'Plotted a safer harbor route with Mara, correcting where night boats turn too late.');
  return advanceTime(s, 2) + `\nHarbor route safety rises to ${ch.routeSafety}. Mara starts using your chart for launch advice.`;
}

function publishPilotNotes(s) {
  const ch = ensureCharts(s);
  if (ch.published) return 'The current pilot notes are already copied to the harbor board.';
  if (ch.routeSafety < 35 || ch.pilotNotes < 2) return 'Need route safety 35 and 2 pilot notes before publication helps more than it confuses.';
  if (s.station.supplies < 1) return 'Need one supply for paper, wax, and board tacks.';
  s.station.supplies -= 1; ch.published = true; s.town.harborSafety += 8; s.town.trust += 4; s.town.rumor -= 2;
  ensureSchedule(s).supplyDeliveryAmount += 1;
  addLog(s, 'Published pilot notes on the harbor board; skippers now have more than rumor to steer by.');
  return advanceTime(s, 1) + '\nPilot notes published. Future delivery planning and harbor safety improve.';
}

function workshopText(s) {
  const w = ensureWorkshop(s);
  return `Workshop — ${stamp(s)}
Workbench ${w.bench}/2; lens rig ${w.lensRig}/3; rain barrel ${w.rainBarrel}/2.
Materials: supplies ${s.station.supplies}; kelp fiber ${ensureCoast(s).kelpFiber}; coin ${s.player.coin}.
Effects: bench lowers repair strain, lens rig protects signal clarity, rain barrel adds small fresh-food/medicine resilience after rain.
Advice: ${workshopAdvice(s)}`;
}

function workshopAdvice(s) {
  const w = ensureWorkshop(s); const c = ensureCoast(s);
  if (s.player.energy < 2) return 'rest before tool work turns into an injury';
  if (w.bench < 2 && s.station.supplies >= 2 && c.kelpFiber >= 1) return 'build workbench to make future repairs cheaper on the body';
  if (w.lensRig < 3 && s.station.supplies >= 2 && s.player.coin >= 1) return 'upgrade lens rig to slow signal-clarity loss';
  if (w.rainBarrel < 2 && s.station.supplies >= 1 && c.kelpFiber >= 2) return 'build rain barrel for rainy-day food and medicine support';
  return 'gather supplies, fiber, or coin before the next useful upgrade';
}

function buildWorkbench(s) {
  const w = ensureWorkshop(s); const c = ensureCoast(s);
  if (w.bench >= 2) return 'The workbench is already as steady as this room allows.';
  if (s.player.energy < 2) return 'Too tired to plane boards without cutting yourself.';
  if (s.station.supplies < 2 || c.kelpFiber < 1) return 'Need 2 supplies and 1 kelp fiber for a bench stage.';
  s.player.energy -= 2; s.station.supplies -= 2; c.kelpFiber -= 1; w.bench += 1; w.lastProjectDay = s.time.day;
  s.player.strain += 4; s.station.saltDamage -= 3; s.player.grit += 1;
  addLog(s, `Built workbench stage ${w.bench}/2 from salvaged boards and dried kelp lashings.`);
  return advanceTime(s, 2) + `
Workbench improved to ${w.bench}/2. Future tool work is safer.`;
}

function upgradeLensRig(s) {
  const w = ensureWorkshop(s);
  if (w.lensRig >= 3) return 'The lens rig already holds its best alignment.';
  if (s.player.energy < 2) return 'Too tired for lens alignment.';
  if (s.station.supplies < 2 || s.player.coin < 1) return 'Need 2 supplies and 1 coin for a lens-rig stage.';
  s.player.energy -= 2; s.station.supplies -= 2; s.player.coin -= 1; w.lensRig += 1; w.lastProjectDay = s.time.day;
  s.station.signalClarity += 8 + w.lensRig * 2; s.station.glass += 4; s.town.harborSafety += 2;
  addLog(s, `Upgraded lens rig stage ${w.lensRig}/3; the beam holds a cleaner line.`);
  return advanceTime(s, 2) + `
Lens rig improved to ${w.lensRig}/3. Signal clarity rises and future decay slows.`;
}

function buildRainBarrel(s) {
  const w = ensureWorkshop(s); const c = ensureCoast(s);
  if (w.rainBarrel >= 2) return 'The cistern corner cannot hold another barrel.';
  if (s.player.energy < 2) return 'Too tired to wrestle barrel hoops.';
  if (s.station.supplies < 1 || c.kelpFiber < 2) return 'Need 1 supply and 2 kelp fiber for a rain-barrel stage.';
  s.player.energy -= 2; s.station.supplies -= 1; c.kelpFiber -= 2; w.rainBarrel += 1; w.lastProjectDay = s.time.day;
  s.player.morale += 2; ensurePantry(s).kitchenMorale += 2; s.condition.chill -= 4;
  addLog(s, `Built rain-barrel stage ${w.rainBarrel}/2 with tarred seams and kelp cord.`);
  return advanceTime(s, 2) + `
Rain barrel improved to ${w.rainBarrel}/2. Rain can now become resilience instead of only damp.`;
}

function coastText(s) {
  const c = ensureCoast(s);
  return `Coast work — ${stamp(s)}
Tidepool food ${c.tidepoolFood}; kelp fiber ${c.kelpFiber}; net condition ${c.netCondition}; reef knowledge ${c.reefKnowledge}.
Tide: ${ensureCalendar(s).tide}; weather visibility ${s.weather.visibility}; wind ${s.weather.wind}.
Advice: ${coastAdvice(s)}`;
}

function coastAdvice(s) {
  const c = ensureCoast(s); const tide = ensureCalendar(s).tide;
  if (tide === 'low reef' && s.time.hour >= 6 && s.time.hour <= 18 && s.player.energy >= 2) return 'forage tidepools while the reef is uncovered';
  if (c.netCondition < 45 && c.kelpFiber >= 1) return 'mend nets before rough weather turns small catches into lost gear';
  if (c.tidepoolFood >= 2) return 'cook meal or preserve rations before gathered food spoils';
  if (s.weather.wind < 35 && s.time.hour >= 7 && s.time.hour <= 17) return 'harvest kelp for fiber and a small morale break';
  return 'coast work can wait; keep the lamp and body stable first';
}

function forageTidepools(s) {
  const c = ensureCoast(s); const tide = ensureCalendar(s).tide;
  if (s.time.hour < 6 || s.time.hour > 18) return 'The tidepools are too dangerous outside daylight.';
  if (tide !== 'low reef' && tide !== 'falling') return 'The useful pools are covered; wait for low reef or falling tide.';
  if (s.player.energy < 2) return 'Too tired to climb wet stones safely.';
  const careful = s.weather.wind < 45 && s.weather.visibility > 30;
  const found = tide === 'low reef' ? 3 : 2;
  s.player.energy -= 2; s.player.strain += careful ? 3 : 7; s.condition.chill += careful ? 2 : 5;
  c.tidepoolFood += found; c.reefKnowledge += tide === 'low reef' ? 3 : 1; c.lastForagedDay = s.time.day;
  ensurePantry(s).freshFood += 1;
  s.town.harborSafety += c.reefKnowledge >= 6 ? 1 : 0;
  addLog(s, `Foraged tidepools for ${found} usable food and learned where the reef bares first.`);
  return advanceTime(s, 2) + `\nTidepool forage complete. Coast food +${found}, pantry fresh food +1, reef knowledge ${c.reefKnowledge}.`;
}

function mendNets(s) {
  const c = ensureCoast(s);
  if (s.player.energy < 2) return 'Too tired for knot work and line tension.';
  if (c.kelpFiber < 1 && s.station.supplies < 1) return 'Need kelp fiber or one station supply to patch the nets.';
  if (c.kelpFiber >= 1) c.kelpFiber -= 1; else s.station.supplies -= 1;
  s.player.energy -= 2; s.condition.handPain += 4; c.netCondition += 24; s.relationships.jo.bond += s.time.hour > 18 ? 2 : 1;
  addLog(s, 'Mended keeper nets with kelp cord and old float line.');
  return advanceTime(s, 2) + `\nNets mended. Net condition now ${c.netCondition}.`;
}

function harvestKelp(s) {
  const c = ensureCoast(s);
  if (s.time.hour < 7 || s.time.hour > 17) return 'Harvest kelp in daylight; the wet rocks do not forgive guessing.';
  if (s.weather.wind > 55) return 'Wind is too hard for safe kelp work.';
  if (s.player.energy < 2) return 'Too tired to haul wet kelp back up the steps.';
  s.player.energy -= 2; s.player.loneliness -= 3; s.condition.chill += 3; c.kelpFiber += 2; c.netCondition -= 4;
  addLog(s, 'Harvested kelp for cord, soup stock, and repairs.');
  return advanceTime(s, 2) + `\nKelp harvested. Fiber now ${c.kelpFiber}; loneliness eases a little.`;
}

function mysteryText(s) {
  const room = ensureMysteryRoom(s);
  const ward = room.wardedUntilDay >= s.time.day ? `salt line holds through day ${room.wardedUntilDay}` : 'no ward is holding';
  return `Service-room mystery — ${stamp(s)}
Seal ${room.seal}; clues ${room.clues}; knocks heard ${room.knocks}; ${ward}.
Known pattern: ${room.knownPattern}.
Advice: ${mysteryAdvice(s)}`;
}

function mysteryAdvice(s) {
  const room = ensureMysteryRoom(s);
  if (room.seal < 35 && s.town.dread > 25) return 'ward door before the room starts costing sleep and town safety';
  if (s.time.hour >= 21 || s.time.hour < 5) return 'inspect service room now only if you can afford dread and lost rest';
  if (room.clues >= 2 && s.relationships.elska.bond >= 6) return 'study clue; Elska has given enough context for the pattern to matter';
  if (s.player.grit >= 30 && s.player.morale >= 25) return 'inspect service room during a controlled hour';
  return 'build grit, morale, or Elska trust before pushing deeper';
}

function inspectServiceRoom(s) {
  const room = ensureMysteryRoom(s);
  if (s.player.energy < 2) return 'Too tired to inspect the service room without imagining things.';
  if (s.player.morale < 22) return 'Morale is too low; the sealed room would turn curiosity into panic.';
  const night = s.time.hour >= 20 || s.time.hour < 6;
  s.player.energy -= 2; s.player.grit += 2; s.player.morale -= night ? 5 : 2;
  s.town.mystery += night ? 7 : 4; s.town.dread += night ? 5 : 2;
  room.clues += 1; room.lastInspectedDay = s.time.day;
  room.seal -= night ? 9 : 5;
  if (room.seal < 50) room.knocks += 1;
  if (s.goals.sealedRoom.accepted) s.goals.sealedRoom.progress.elskaTalks = Math.max(s.goals.sealedRoom.progress.elskaTalks, Math.min(2, room.clues - 1));
  addLog(s, 'Inspected the sealed service room and copied a mark that was not dust.');
  const done = maybeCompleteGoals(s);
  return advanceTime(s, night ? 2 : 1) + `\nService-room clue copied. Seal is now ${room.seal}; clues ${room.clues}.` + (done.length ? '\n' + done.join('\n') : '');
}

function wardDoor(s) {
  const room = ensureMysteryRoom(s);
  if (s.station.supplies < 1 || s.station.oil < 1) return 'Need one supply and one oil for salt line, wick ash, and hinge marks.';
  if (s.player.energy < 2) return 'Too tired to draw a clean ward line around the door.';
  s.station.supplies -= 1; s.station.oil -= 1; s.player.energy -= 2;
  room.seal += 18; room.wardedUntilDay = s.time.day + 2; s.town.dread -= 6; s.player.strain += 2;
  addLog(s, 'Warded the service-room door with salt, wick ash, and a copied keeper mark.');
  return advanceTime(s, 2) + `\nDoor warded through day ${room.wardedUntilDay}. Dread falls, but the work costs supplies.`;
}

function studyClue(s) {
  const room = ensureMysteryRoom(s);
  if (room.clues < 2) return 'You need at least two copied clues before a pattern can be studied.';
  if (s.station.logbook < 6) return 'Need six logbook notes to compare dates, tides, and keeper marks.';
  if (s.player.energy < 1) return 'Too tired to compare the marks without inventing a pattern.';
  s.station.logbook -= 6; s.player.energy -= 1; s.player.grit += 3; s.relationships.elska.bond += s.flags.metArchivist ? 2 : 1;
  room.knownPattern = room.clues >= 4 ? 'knocks answer low-reef tide records' : 'marks repeat near low-reef tides';
  if (s.goals.sealedRoom.accepted) s.goals.sealedRoom.progress.elskaTalks = Math.max(s.goals.sealedRoom.progress.elskaTalks, 2);
  addLog(s, `Studied service-room clues: ${room.knownPattern}.`);
  const done = maybeCompleteGoals(s);
  return advanceTime(s, 1) + `\nPattern noted: ${room.knownPattern}.` + (done.length ? '\n' + done.join('\n') : '');
}

function pantryText(s) {
  const p = ensurePantry(s);
  return `Pantry — ${stamp(s)}\nDry goods ${p.dryGoods}; fresh food ${p.freshFood}; preserved meals ${p.preservedMeals}; kitchen morale ${p.kitchenMorale}.\nAdvice: ${pantryAdvice(s)}`;
}

function pantryAdvice(s) {
  const p = ensurePantry(s);
  if (s.player.hunger > 55 && (p.freshFood || p.preservedMeals || p.dryGoods >= 2)) return 'cook meal before hunger damages health and patience';
  if (p.freshFood >= 3) return 'preserve rations before dawn spoilage wastes the good food';
  if (p.preservedMeals <= 0 && s.station.supplies >= 3) return 'preserve rations for a bad-weather day';
  if (p.kitchenMorale >= 25 && s.time.hour >= 8 && s.time.hour <= 18) return 'share a meal in town to turn food work into relationships';
  return 'ordinary stores are stable for now';
}

function cookMeal(s) {
  const p = ensurePantry(s);
  if (s.time.hour < 5 || s.time.hour > 22) return 'Too late to cook without wasting focus needed for the watch.';
  if (s.player.energy < 1) return 'Too tired to keep a pan from burning.';
  if (p.freshFood >= 1) p.freshFood -= 1;
  else if (p.preservedMeals >= 1) p.preservedMeals -= 1;
  else if (p.dryGoods >= 2) p.dryGoods -= 2;
  else if (s.station.supplies >= 2) { s.station.supplies -= 2; p.dryGoods += 1; p.dryGoods -= 1; }
  else return 'The pantry is too thin for a real meal.';
  s.player.energy -= 1;
  const hungerBefore = s.player.hunger;
  s.player.hunger -= 38; s.player.morale += 6; s.player.health += hungerBefore > 62 ? 9 : hungerBefore > 45 ? 5 : 2;
  s.player.strain -= hungerBefore > 55 ? 4 : 1;
  s.condition.chill -= 5; p.kitchenMorale += 5; p.lastCookedDay = s.time.day;
  addLog(s, 'Cooked a proper keeper meal and stopped treating hunger as background noise.');
  return advanceTime(s, 1) + '\nMeal cooked. Hunger falls, morale rises, and the body recovers a little.';
}

function preserveRations(s) {
  const p = ensurePantry(s);
  if (s.time.hour < 7 || s.time.hour > 19) return 'Preserving rations needs daylight and clean jars.';
  if (s.player.energy < 2) return 'Too tired for knife work and clean sealing.';
  if (p.freshFood >= 2) { p.freshFood -= 2; p.preservedMeals += 3; }
  else if (s.station.supplies >= 3) { s.station.supplies -= 3; p.dryGoods = Math.max(0, p.dryGoods - 1); p.preservedMeals += 2; }
  else return 'Need either two fresh food or three station supplies to preserve useful rations.';
  s.player.energy -= 2; p.kitchenMorale += 3; s.player.grit += 1;
  addLog(s, 'Preserved rations for a future day when the town road will not help.');
  return advanceTime(s, 2) + `\nRations preserved. Preserved meals now ${p.preservedMeals}.`;
}

function shareMeal(s) {
  const p = ensurePantry(s);
  if (s.time.hour < 8 || s.time.hour > 18) return 'Shared meals need someone awake in town.';
  if (s.player.energy < 2) return 'Too tired to carry food down and still make it back.';
  if (p.preservedMeals < 1 && p.freshFood < 1) return 'You need a preserved meal or fresh food worth sharing.';
  if (p.preservedMeals >= 1) p.preservedMeals -= 1; else p.freshFood -= 1;
  s.player.energy -= 2; s.player.loneliness -= 12; s.town.trust += 3; s.relationships.jo.bond += 3; s.relationships.mara.bond += 1; p.kitchenMorale += 4;
  addLog(s, 'Shared a practical meal in town; Jo turned leftovers into advice and gossip.');
  return advanceTime(s, 2) + '\nMeal shared. Loneliness drops, Jo warms, and town trust rises.';
}

function ensureMail(s) {
  if (!s.mail) s.mail = { inbox: [], outgoing: [], favors: [], trustStamp: 0 };
  if (!Array.isArray(s.mail.inbox)) s.mail.inbox = [];
  if (!Array.isArray(s.mail.outgoing)) s.mail.outgoing = [];
  if (!Array.isArray(s.mail.favors)) s.mail.favors = [];
  if (typeof s.mail.trustStamp !== 'number') s.mail.trustStamp = 0;
  return s.mail;
}

function mailText(s) {
  const mail = ensureMail(s);
  const inbox = mail.inbox.length ? mail.inbox.slice(-5).map(x => `- ${x}`).join('\n') : '- no letters waiting';
  const outgoing = mail.outgoing.length ? mail.outgoing.map(x => `- ${x.to} reply due day ${x.dueDay}: ${x.topic}`).join('\n') : '- no letters on the runner route';
  const favors = mail.favors.length ? mail.favors.map(f => `- ${f.id}: ${f.label} (${f.need})`).join('\n') : '- no open favors';
  return `Mail and favors — ${stamp(s)}\nInbox:\n${inbox}\nOutgoing:\n${outgoing}\nOpen favors:\n${favors}`;
}

function queueLetter(s, to, topic, cost, effects) {
  const mail = ensureMail(s);
  if (s.time.hour < 7 || s.time.hour > 19) return 'The runner path is closed; write during daylight so the note can travel.';
  if (s.player.energy < 1) return 'Too tired to write a letter anyone could read.';
  if (s.station.supplies < cost) return 'No spare paper, twine, or dry scrap for a letter packet.';
  s.player.energy -= 1; s.station.supplies -= cost;
  if (effects) effects();
  mail.outgoing.push({ to, topic, dueDay: s.time.day + 1 });
  addLog(s, `Sent a letter to ${to} about ${topic}.`);
  return advanceTime(s, 1) + `\nLetter sent to ${to}; a reply may arrive after dawn day ${s.time.day + 1}.`;
}

function deliverMail(s) {
  const mail = ensureMail(s);
  const due = mail.outgoing.filter(x => x.dueDay <= s.time.day);
  if (!due.length) return;
  mail.outgoing = mail.outgoing.filter(x => x.dueDay > s.time.day);
  for (const msg of due) {
    if (msg.to === 'Mara') {
      s.relationships.mara.bond += 2; s.town.trust += 2;
      mail.inbox.push(`Mara: I read your ${msg.topic}; keep the beam honest and I will back the charter.`);
      mail.favors.push({ id: 'mara-log', label: 'Mara wants a verified weather log before dusk', need: 'log weather once today', reward: 'trust and Mara bond' });
    } else if (msg.to === 'Jo') {
      s.relationships.jo.bond += 2; s.town.market += 2;
      mail.inbox.push(`Jo: Your ${msg.topic} reached the stall; bring one clean log and I can stretch supplies.`);
      mail.favors.push({ id: 'jo-parcel', label: 'Jo can pack a cheap parcel if paid with logs', need: '8 logbook or 1 coin', reward: 'supplies and Jo bond' });
    } else if (msg.to === 'Elska') {
      s.relationships.elska.bond += 2; s.town.mystery += 2;
      mail.inbox.push(`Elska: Do not name every sound in the walls. Ask me at afternoon if you still want the old answer.`);
      mail.favors.push({ id: 'elska-note', label: 'Elska asks for one careful quiet hour', need: 'journal while morale is at least 25', reward: 'grit and Elska bond' });
    }
  }
  addLog(s, `The runner delivered ${due.length} repl${due.length === 1 ? 'y' : 'ies'} and new favor work.`);
}

function fulfillFavor(s) {
  const mail = ensureMail(s);
  if (!mail.favors.length) return 'No open favor to fulfill.';
  const favor = mail.favors[0];
  if (favor.id === 'mara-log') {
    if (s.station.logbook < 18) return 'Mara needs a stronger weather record first; log weather again.';
    s.station.logbook -= 6; s.town.trust += 5; s.relationships.mara.bond += 4; s.player.reputation += 1;
  } else if (favor.id === 'jo-parcel') {
    if (s.station.logbook >= 8) s.station.logbook -= 8;
    else if (s.player.coin >= 1) s.player.coin -= 1;
    else return 'Jo needs 8 logbook notes or 1 coin before packing the parcel.';
    s.station.supplies += 4; s.relationships.jo.bond += 3; s.player.hunger -= 8;
  } else if (favor.id === 'elska-note') {
    if (s.player.morale < 25) return 'Too shaken to do the quiet hour Elska asked for.';
    s.player.grit += 4; s.relationships.elska.bond += 3; s.town.dread = Math.max(0, s.town.dread - 2);
  }
  mail.favors.shift();
  addLog(s, `Fulfilled favor: ${favor.label}.`);
  return advanceTime(s, 1) + `\nFavor fulfilled: ${favor.reward}.`;
}

function conditionText(s) {
  const c = ensureCondition(s);
  const risk = healthRisk(s);
  return `Keeper condition — ${stamp(s)}\nHealth ${s.player.health}/100; strain ${s.player.strain}/100; chill ${c.chill}; hand pain ${c.handPain}; sleep debt ${c.sleepDebt}.\nMedicine stores: ${s.station.medicine}. Risk: ${risk}.\nAdvice: ${healthAdvice(s)}`;
}

function healthRisk(s) {
  const c = ensureCondition(s);
  const score = (100 - s.player.health) + s.player.strain * 0.55 + c.chill * 0.7 + c.handPain * 0.45 + c.sleepDebt * 4 + (s.player.hunger > 65 ? 12 : 0);
  if (score >= 95) return 'dangerous — forced rest or missed work likely';
  if (score >= 65) return 'high — actions will cost more morale and safety';
  if (score >= 35) return 'watchful — care now prevents a bad night';
  return 'steady';
}

function healthAdvice(s) {
  const c = ensureCondition(s);
  if (s.player.health < 45) return 'brew tonic or take a full rest before hard station work';
  if (s.player.strain > 55) return 'tend hands or sleep; precision work is getting risky';
  if (c.chill > 45) return 'brew tonic before fog turns discomfort into fever';
  if (c.sleepDebt >= 3) return 'take a full rest, not another short sleep';
  if (s.player.hunger > 55) return 'eat before health starts sliding';
  return 'ordinary care is enough for now';
}

function calendarText(s) {
  const c = ensureCalendar(s);
  const community = ensureCommunity(s);
  const untilMarket = ((c.marketDay - s.time.day) % 7 + 7) % 7;
  const untilFestival = Math.max(0, c.nextFestivalDay - s.time.day);
  const marketNote = untilMarket === 0 ? 'market is open today; Jo pays better for weather notes' : `market opens in ${untilMarket} day${untilMarket === 1 ? '' : 's'}`;
  const festivalNote = untilFestival === 0 ? 'bell festival tonight; town trust and social bonds can shift sharply' : `bell festival in ${untilFestival} day${untilFestival === 1 ? '' : 's'}`;
  return `Calendar — ${stamp(s)} ${s.time.weekday}\nTide: ${c.tide}; ${tideAdvice(s)}\n${marketNote}.\n${festivalNote}.\nFestival prep ${community.festivalPrep}/3; lantern pledges ${community.lanternPledges}; attended: ${community.festivalAttended ? 'yes' : 'no'}.\nOdd jobs completed this week: ${c.oddJobsDone}.`;
}

function tideAdvice(s) {
  const tide = ensureCalendar(s).tide;
  if (tide === 'spring high') return 'signal work is urgent and wreck risk rises at night';
  if (tide === 'low reef') return 'repairs are safer but vessels cut closer to the shoal';
  if (tide === 'rising') return 'town runners hurry; supply orders arrive cleanly at dawn';
  return 'routine work is steady, but fog reads worse over the water';
}

function takeShoreBreak(s) {
  ensureCalendar(s); ensureEventMemory(s);
  const top = pressureFindings(s)[0];
  if (top && top.score >= 88) return `The ${top.label} pressure is too acute for a break; ${top.action} first.`;
  if (s.time.hour < 6 || s.time.hour > 20) return 'The shore path is unsafe in this light; journal or sleep instead.';
  if (s.player.energy < 1) return 'Too spent to get down the cliff path safely.';
  s.player.energy -= 1;
  s.player.morale += s.player.morale < 45 ? 10 : 6;
  s.player.loneliness -= 9;
  s.player.strain -= 7;
  ensureCondition(s).chill = Math.max(0, s.condition.chill - 3);
  const c = ensureCalendar(s);
  let scene;
  if (c.tide === 'low reef') { ensureCoast(s).reefKnowledge += 1; scene = 'You walk the low reef, find a comic little pool-crab guarding one bright screw, and mark a safer stepping-stone on the chart.'; }
  else if (s.weather.wind > 50) { s.player.grit += 2; scene = 'You stand below the lantern in the gale until it becomes funny instead of only frightening.'; }
  else if (s.town.trust >= 35) { s.relationships.mara.bond += 1; scene = 'A fisher waves from the road and tosses up a terrible joke; for once the station feels visible without being inspected.'; }
  else { ensurePantry(s).freshFood += 1; scene = 'You come back with one edible shore apple and ten minutes in which the work did not own your whole body.'; }
  const mem = ensureEventMemory(s); mem.breaksTaken += 1; mem.lastBreakDay = s.time.day;
  addLog(s, `Took a shore break: ${scene}`);
  return advanceTime(s, 1) + `\nShore break: ${scene}\nMorale, strain, and loneliness now move as playable consequences, not only emergency meters.`;
}

function pressureFindings(s) {
  ensureCalendar(s); ensureCondition(s); ensurePantry(s); ensureGarden(s); ensureApiary(s);
  ensureCoast(s); ensureWorkshop(s); ensureCharts(s); ensureVisitors(s); ensureWildlife(s); ensureMysteryRoom(s); ensureMail(s);
  const findings = [];
  const add = (score, label, why, action) => findings.push({ score, label, why, action });
  if (s.flags.pendingSignal) add(95, 'signal', `unanswered vessel signal with clarity ${s.station.signalClarity}`, s.station.signalClarity >= 30 ? 'answer signal' : 'clean glass + trim lamp + answer signal');
  if (s.station.lamp < 45 || s.station.glass < 45 || s.station.signalClarity < 52) add(82, 'beam quality', `lamp ${s.station.lamp}, glass ${s.station.glass}, signal ${s.station.signalClarity}`, 'trim lamp / clean glass / upgrade lens rig');
  if (s.player.health < 58 || s.player.strain > 58 || s.condition.sleepDebt > 1) add(78, 'keeper body', healthRisk(s), 'brew tonic, tend hands, eat, or sleep before heavy work');
  if (s.player.hunger > 52 || (s.pantry.freshFood + s.pantry.preservedMeals + s.pantry.dryGoods) < 3) add(70, 'food margin', `hunger ${s.player.hunger}; pantry units ${s.pantry.freshFood + s.pantry.preservedMeals + s.pantry.dryGoods}`, 'cook meal, forage tidepools, harvest garden, or order supplies');
  if (s.station.supplies <= 4 || s.station.oil <= 6 || s.station.medicine <= 0) {
    const storeScore = s.station.oil <= 2 ? 86 : s.station.oil <= 5 ? 78 : s.station.supplies <= 2 ? 76 : 68;
    add(storeScore, 'stores', `supplies ${s.station.supplies}, oil ${s.station.oil}, medicine ${s.station.medicine}`, 'ration oil, order supplies, trade Jo, or work odd jobs');
  }
  if (s.relationships.mara.patience < 35 || s.relationships.jo.patience < 35 || s.relationships.elska.patience < 35) add(58, 'relationships', `patience M/J/E ${s.relationships.mara.patience}/${s.relationships.jo.patience}/${s.relationships.elska.patience}`, 'write a letter, fulfill a favor, or visit town');
  if (s.visitors.inspectionDueDay <= s.time.day && s.visitors.inspectorTrust < 6) add(62, 'inspection', `inspection due day ${s.visitors.inspectionDueDay}; trust ${s.visitors.inspectorTrust}`, 'host inspector after preparing logbook, food, and beam');
  if (s.garden.moisture < 25 || s.garden.soilHealth < 25 || s.garden.harvestReady > 0) add(48, 'garden economy', `moisture ${s.garden.moisture}, soil ${s.garden.soilHealth}, harvest ${s.garden.harvestReady}`, 'water, compost, harvest, then let bees convert care into honey');
  if (s.apiary.hives > 0 && (s.apiary.beeHealth < 35 || s.apiary.swarmRisk > 45 || s.apiary.honey > 0)) add(50, 'apiary risk', `bee health ${s.apiary.beeHealth}, swarm ${s.apiary.swarmRisk}, honey ${s.apiary.honey}`, 'tend hive or harvest honey before goodwill turns into loss');
  if (s.town.dread > 30 || s.mysteryRoom.seal < 42) add(64, 'weird pressure', `dread ${s.town.dread}; seal ${s.mysteryRoom.seal}; knocks ${s.mysteryRoom.knocks}`, 'ward door or study clue only after basic station duties are safe');
  if (s.charts.reefMarks >= 2 && !s.charts.published) add(44, 'harbor knowledge', `reef marks ${s.charts.reefMarks}; route safety ${s.charts.routeSafety}`, 'plot harbor route and publish pilot notes');
  return findings.sort((a, b) => b.score - a.score);
}


function splitActionPhrase(action) {
  return String(action || '')
    .replace(/\bbefore\b.*$/i, '')
    .replace(/\bafter\b.*$/i, '')
    .split(/\s*(?:\+|\/|,| then | or )\s*/i)
    .map(x => x.trim().replace(/\.$/, ''))
    .filter(Boolean);
}

function commandIsCurrentlyUseful(s, cmd) {
  if (!cmd) return false;
  if (cmd === 'answer signal') return !!s.flags.pendingSignal && s.station.signalClarity >= 30 && s.player.energy >= 1;
  if (cmd === 'trim lamp') return (s.station.lamp < 82 || s.station.signalClarity < 48 || s.flags.pendingSignal) && s.player.energy >= 2 && s.station.oil >= 0.25;
  if (cmd === 'clean glass') return (s.station.glass < 85 || s.station.saltDamage > 10 || (s.goals.hinge && s.goals.hinge.accepted && !s.goals.hinge.complete)) && s.player.energy >= 2;
  if (cmd === 'brew tonic') return (ensureCondition(s).chill > 20 || s.player.health < 70 || s.player.strain > 45) && s.station.medicine >= 1 && s.station.supplies >= 1 && s.player.energy >= 1 && s.time.hour >= 5 && s.time.hour <= 22;
  if (cmd === 'tend hands') return (ensureCondition(s).handPain > 20 || s.player.strain > 45) && s.station.medicine >= 1 && s.player.energy >= 1;
  if (cmd === 'eat') return s.player.hunger > 35 && (s.station.supplies >= 1 || ensurePantry(s).preservedMeals >= 1 || s.pantry.freshFood >= 1 || s.pantry.dryGoods >= 1);
  if (cmd === 'sleep') return s.player.energy <= 4 || s.player.health < 65 || s.player.strain > 45 || ensureCondition(s).sleepDebt > 0 || s.time.hour >= 20;
  if (cmd === 'take shore break') { const top = pressureFindings(s)[0]; return s.time.hour >= 6 && s.time.hour <= 20 && s.player.energy >= 1 && (!top || top.score < 88) && (s.player.morale < 58 || s.player.loneliness > 38 || s.player.strain > 45); }
  if (cmd === 'cook meal') return s.player.hunger > 35 && (ensurePantry(s).freshFood || s.pantry.dryGoods >= 2 || s.station.supplies > 1);
  if (cmd === 'forage tidepools') return ensureCalendar(s).tide === 'low reef' && s.time.hour >= 6 && s.time.hour <= 18 && s.player.energy >= 2;
  if (cmd === 'harvest garden') return ensureGarden(s).harvestReady > 0 && s.player.energy >= 1;
  if (cmd === 'order supplies') return !ensureSchedule(s).supplyDeliveryDay && s.player.coin >= 3 && s.time.hour >= 8 && (s.time.hour <= 18 || (s.time.hour <= 21 && s.station.oil <= 6)) && (s.station.supplies <= 7 || s.station.oil <= 7 || s.station.medicine <= 1);
  if (cmd === 'trade jo') return s.time.hour >= 9 && s.time.hour <= 17 && s.player.energy >= 1 && (s.station.supplies <= 7 || s.station.oil <= 5 || s.player.hunger > 45);
  if (cmd === 'work odd jobs') return s.time.hour >= 9 && s.time.hour <= 17 && s.player.energy >= 3 && (s.player.coin < 3 || s.station.oil <= 3 || s.station.supplies <= 3);
  if (cmd === 'write mara' || cmd === 'write jo' || cmd === 'write elska') return s.time.hour >= 7 && s.time.hour <= 21 && s.player.energy >= 1;
  if (cmd === 'fulfill favor') return ensureMail(s).favors.length > 0 && s.player.energy >= 1;
  if (cmd === 'visit town' || cmd === 'talk mara' || cmd === 'ask elska') return s.time.hour >= 9 && s.time.hour <= 18 && s.player.energy >= 2;
  if (cmd === 'host inspector') return ensureVisitors(s).inspectionDueDay <= s.time.day && s.player.energy >= 2;
  if (cmd === 'water garden') return ensureGarden(s).moisture < 55 && s.player.energy >= 1;
  if (cmd === 'compost scraps') return ensureGarden(s).soilHealth < 60 && s.player.energy >= 1;
  if (cmd === 'tend hive') return ensureApiary(s).hives > 0 && (s.apiary.beeHealth < 70 || s.apiary.swarmRisk > 25) && s.player.energy >= 1;
  if (cmd === 'harvest honey') return ensureApiary(s).honey > 0 && s.player.energy >= 1;
  if (cmd === 'mend nets') return ensureCoast(s).netCondition < 60 && (s.coast.kelpFiber || s.station.supplies) && s.player.energy >= 2;
  if (cmd === 'ward door') return ensureMysteryRoom(s).seal < 55 && s.station.supplies >= 1 && s.station.oil >= 1 && s.player.energy >= 2;
  if (cmd === 'study clue') return ensureMysteryRoom(s).clues > 0 && s.player.energy >= 2;
  if (cmd === 'log weather') return s.player.energy >= 1 && s.station.logbook < 100;
  if (cmd === 'accept charter') return !!s.goals.charter && !s.goals.charter.accepted && !s.goals.charter.complete;
  if (cmd === 'accept hinge') return !!s.goals.hinge && !s.goals.hinge.accepted && !s.goals.hinge.complete;
  if (cmd === 'accept sealed room') return !!s.goals.sealedRoom && !s.goals.sealedRoom.accepted && !s.goals.sealedRoom.complete;
  if (cmd === 'repair hinge') return s.goals.hinge && s.goals.hinge.accepted && !s.goals.hinge.complete && s.player.energy >= 3 && s.station.supplies >= s.goals.hinge.progress.suppliesNeeded;
  if (cmd === 'plot harbor route') return ensureCharts(s).reefMarks >= 2 && s.player.energy >= 2;
  if (cmd === 'publish pilot notes') return ensureCharts(s).routeSafety >= 55 && !s.charts.published && s.player.energy >= 2;
  return true;
}

function knownCommandsIn(text) {
  const known = [
    'answer signal','trim lamp','ration oil','clean glass','brew tonic','tend hands','eat','sleep','cook meal','forage tidepools','harvest garden','order supplies','trade jo','work odd jobs','write mara','write jo','write elska','fulfill favor','visit town','talk mara','ask elska','host inspector','water garden','compost scraps','tend hive','harvest honey','mend nets','ward door','study clue','log weather','repair hinge','plot harbor route','publish pilot notes','accept charter','accept hinge','accept sealed room','prepare festival lanterns','attend festival'
  ];
  const lower = String(text || '').toLowerCase();
  const escape = cmd => cmd.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return known.filter(cmd => new RegExp(`(^|[^a-z])${escape(cmd)}([^a-z]|$)`).test(lower));
}

function planPriorityScore(s, cmd, source, base) {
  let score = base;
  const bodyAtRisk = s.player.health < 58 || s.player.strain > 58 || ensureCondition(s).sleepDebt > 1 || s.player.hunger > 58;
  if (['brew tonic', 'tend hands', 'eat', 'cook meal', 'sleep'].includes(cmd)) {
    if (bodyAtRisk) score += 30;
    if (s.player.health < 48 || s.player.strain > 66 || s.player.hunger > 66) score += 18;
  }
  if (cmd === 'sleep' && s.time.hour < 18 && s.player.energy > 4 && ensureCondition(s).sleepDebt < 2) score -= bodyAtRisk ? 4 : 18;
  if (source === 'fun') score += (s.player.morale < 35 || s.player.loneliness > 60 ? 16 : 8);
  if (source === 'milestone') {
    const top = pressureFindings(s)[0]?.score || 0;
    if (top < 85) score += 18;
    if (top < 70) score += 12;
    if (cmd.startsWith('accept ')) score += 10;
  }
  const storesAtRisk = s.station.oil <= 6 || s.station.supplies <= 4;
  if (['ration oil', 'order supplies', 'trade jo', 'work odd jobs'].includes(cmd) && storesAtRisk) {
    score += s.station.oil <= 2 ? 34 : s.station.oil <= 5 ? 24 : 14;
    if (cmd === 'order supplies' && !ensureSchedule(s).supplyDeliveryDay && s.station.oil <= 6) score += s.station.oil <= 3 ? 28 : 16;
    if (cmd === 'trade jo' && s.station.oil <= 4) score += 16;
    if (cmd === 'ration oil' && s.station.oil <= 5) score += s.station.oil <= 2 ? 6 : 12;
    if (s.station.supplies <= 3) score += 12;
  }
  if (['clean glass', 'trim lamp', 'answer signal'].includes(cmd) && s.flags.pendingSignal) score += 35;
  if (cmd === 'clean glass' && (s.station.glass < 35 || s.station.saltDamage > 25)) score += 18;
  if (cmd === 'trim lamp' && (s.flags.pendingSignal || s.station.signalClarity < 45)) score += 14;
  if (cmd === 'answer signal' && s.station.signalClarity >= 45) score += 10;
  if (source === 'route' && bodyAtRisk && !['brew tonic', 'tend hands', 'eat', 'cook meal', 'sleep'].includes(cmd)) score -= 8;
  return score;
}

function buildDailyPlan(s) {
  ensureCalendar(s); ensureCondition(s); ensurePantry(s); ensureGarden(s); ensureApiary(s); ensureCoast(s); ensureSchedule(s);
  const candidates = [];
  const push = (cmd, reason, source, score) => {
    if (!cmd || candidates.some(c => c.cmd === cmd)) return;
    if (commandIsCurrentlyUseful(s, cmd)) candidates.push({ cmd, reason, source, score: planPriorityScore(s, cmd, source, score), baseScore: score });
  };
  const pressures = pressureFindings(s);
  // Prepared food is only useful if the plan eventually tells the keeper to
  // eat it. Pressure advice often recommends `cook meal`, which previously
  // let Focus cook repeatedly while hunger climbed to 100.
  if (s.player.hunger > 35) {
    if (commandIsCurrentlyUseful(s, 'eat')) {
      push('eat', `hunger ${s.player.hunger}; use available food before spending the watch on station work`, 'body', Math.min(100, s.player.hunger + 25));
    } else if (commandIsCurrentlyUseful(s, 'cook meal')) {
      push('cook meal', `hunger ${s.player.hunger}; prepare food before other work`, 'body', Math.min(95, s.player.hunger + 20));
    }
  }
  if ((s.player.morale < 42 || s.player.loneliness > 55 || s.player.strain > 62) && commandIsCurrentlyUseful(s, 'take shore break')) push('take shore break', 'Morale/loneliness strain is high enough that a small shore break prevents the week from feeling like pure triage.', 'fun', 64);
  for (const f of pressures.slice(0, 6)) {
    for (const cmd of knownCommandsIn(f.action)) push(cmd, `${f.label}: ${f.why}`, 'pressure', f.score);
  }
  for (const g of goalMilestoneAdvice(s).slice(0, 4)) {
    for (const cmd of knownCommandsIn(g.next)) push(cmd, `${g.title}: ${g.needs}`, 'milestone', g.score);
  }
  for (const cmd of knownCommandsIn(suggestRoute(s))) push(cmd, 'current route recommendation', 'route', 65);
  if (!candidates.length) push('journal', 'no acute pressure; preserve context before rest', 'fallback', 5);
  const energy = s.player.energy;
  let budget = energy <= 3 ? 1 : energy <= 6 ? 2 : 3;
  if ((s.flags.pendingSignal || s.station.signalClarity < 30) && s.player.energy >= 3) budget = Math.max(budget, 2);
  if (s.flags.pendingSignal && s.player.energy >= 4) budget = Math.max(budget, 3);
  if (s.time.hour >= 19) budget = Math.min(budget, 2);
  const sorted = candidates.sort((a, b) => b.score - a.score);
  let ordered = sorted.slice(0, budget);
  const topPressure = pressures[0]?.score || 0;
  const bestMilestone = sorted.find(c => c.source === 'milestone');
  if (bestMilestone && topPressure < 70 && !ordered.some(c => c.source === 'milestone') && ordered.length >= budget) {
    ordered[ordered.length - 1] = { ...bestMilestone, reason: `${bestMilestone.reason}; promoted by balance patch so stabilized days still advance an arc` };
  }
  if (s.flags.pendingSignal || s.station.signalClarity < 45) {
    // A pending signal can be answered at clarity 30. Do not spend the keeper's
    // whole watch polishing an already-usable beam before the urgent reply.
    // Keep the urgent chain minimal. Once the beam is already answerable,
    // polishing it before or after the reply only burns the energy that the
    // reply needs and leaves Focus pointing at obsolete work.
    let projectedClarity = s.station.signalClarity;
    const neededPrep = [];
    if (s.flags.pendingSignal && projectedClarity < 30) {
      neededPrep.push('clean glass');
      projectedClarity += 14;
      if (projectedClarity < 30) {
        neededPrep.push('trim lamp');
        projectedClarity += 10;
      }
    }
    const signalCommands = s.flags.pendingSignal
      ? neededPrep.concat('answer signal')
      : ['clean glass', 'trim lamp'];
    const signalChain = signalCommands
      .map(cmd => sorted.find(c => c.cmd === cmd) || (cmd === 'answer signal' && projectedClarity >= 30
        ? { cmd, reason: `signal: beam prep projects clarity ${projectedClarity}, enough for the urgent reply`, source: 'pressure', score: 130, baseScore: 95 }
        : null))
      .filter(Boolean);
    if (signalChain.length && ordered.length) {
      const allSignalCommands = new Set(['clean glass', 'trim lamp', 'answer signal']);
      const keep = ordered.filter(c => !allSignalCommands.has(c.cmd));
      ordered = signalChain.slice(0, budget).concat(keep).slice(0, budget);
      ordered = ordered.map((c, i) => signalChain.some(x => x.cmd === c.cmd)
        ? { ...c, reason: `${c.reason}; signal-chain priority ${i + 1}/${signalChain.length} so only necessary beam prep precedes the reply` }
        : c);
    }
  }
  const orderedCommands = new Set(ordered.map(c => c.cmd));
  return { budget, ordered, overflow: sorted.filter(c => !orderedCommands.has(c.cmd)).slice(0, 4) };
}

function dailyPlanText(s) {
  const plan = buildDailyPlan(s);
  const planning = ensurePlanning(s);
  planning.focus = plan.ordered.map(a => a.cmd);
  planning.completed = [];
  planning.lastMade = stamp(s);
  const main = plan.ordered.map((a, i) => `${i + 1}. ${a.cmd} — ${a.reason} [${a.source}]\n   preview: ${previewCommandEffect(s, a.cmd)}`).join('\n') || '1. journal — no safe action found.';
  const later = plan.overflow.length ? `\nIf energy remains: ${plan.overflow.map(a => a.cmd).join(' → ')}` : '';
  return `Daily plan — ${stamp(s)}\nAction budget: ${plan.ordered.length}/${plan.budget} focused moves before re-auditing. Body-care, earlier supply ordering/trade, signal recovery, and one stable-day milestone carry, and morale-preserving shore breaks now receive explicit week-stress weighting; pending-signal days keep beam prep and reply together instead of letting store/admin pressure split the chain.\n${main}${later}\nRule: run focus to execute the first still-useful planned command, then audit again after the chain; do not open a new subsystem until top pressure drops below 70 or a milestone step lands.`;
}

function focusText(s) {
  const planning = ensurePlanning(s);
  if (!planning.focus.length || planning.completed.length >= planning.focus.length) dailyPlanText(s);
  const next = planning.focus.find(cmd => !planning.completed.includes(cmd) && commandIsCurrentlyUseful(s, cmd));
  if (!next) {
    planning.missed += 1;
    return `Focus chain — ${stamp(s)}\nNo planned command is currently safe/useful. Run daily plan or audit again. Missed focus checks: ${planning.missed}.`;
  }
  const before = stamp(s);
  const result = command(s, next);
  planning.completed.push(next);
  planning.lastCompleted = `${next} at ${before}`;
  if (planning.completed.length >= planning.focus.length) {
    s.player.morale += 1;
    s.station.logbook += 1;
    addLog(s, `Completed the focused plan chain through ${next}; next step is a fresh audit.`);
  } else {
    addLog(s, `Followed focused plan step: ${next}.`);
  }
  const remain = planning.focus.filter(cmd => !planning.completed.includes(cmd));
  return `Focus chain ran: ${next}\nRemaining planned steps: ${remain.length ? remain.join(' → ') : 'none; run audit now'}\n\n${result}`;
}

function auditText(s) {
  const findings = pressureFindings(s);
  const top = findings.slice(0, 5);
  const quiet = top.length ? top : [{ score: 0, label: 'steady watch', why: 'no acute cross-system pressure', action: 'choose a long-term goal or social visit' }];
  const chain = quiet.map(f => `- ${f.label} (${f.score}): ${f.why}; next: ${f.action}`).join('\n');
  return `Station balance audit — ${stamp(s)}
Top pressures:
${chain}
One-action recommendation: ${suggestRoute(s)}
Integration note: urgent safety beats expansion; food/body/stores keep every other subsystem playable.`;
}



function stabilizeText(s) {
  const before = pressureFindings(s)[0] || null;
  const lines = [`Stabilization loop — ${stamp(s)}`];
  lines.push(`Starting top pressure: ${before ? `${before.label} ${before.score} — ${before.action}` : 'none'}`);
  dailyPlanText(s);
  const steps = [];
  for (let i = 0; i < 3; i += 1) {
    const top = pressureFindings(s)[0];
    if (!top || top.score < 70) { lines.push('Pressure below 70; stop and spend remaining margin on a milestone/social thread.'); break; }
    if (s.player.energy <= 1) { lines.push('Energy too low for further safe stabilization; stop before turning repair into injury.'); break; }
    const beforeStep = stamp(s);
    const focusResult = focusText(s);
    const ran = (focusResult.match(/^Focus chain ran: ([^\n]+)/) || [])[1] || 'no safe focus step';
    steps.push(ran);
    lines.push(`Step ${i + 1} at ${beforeStep}: ${ran}`);
    if (ran === 'no safe focus step') break;
    dailyPlanText(s);
  }
  const after = pressureFindings(s)[0] || null;
  rememberStabilization(s, before, after, steps);
  const st = ensureStabilization(s);
  lines.push(`After top pressure: ${after ? `${after.label} ${after.score} — ${after.action}` : 'none'}`);
  lines.push(`Delta: ${st.lastDelta >= 0 ? '+' : ''}${st.lastDelta} pressure points.`);
  lines.push('Rule: stabilization is a playable consequence loop, not a new subsystem; if delta is small, rebalance costs or recommendations next.');
  return lines.join('\n');
}


function forecastText(s) {
  const before = pressureFindings(s)[0] || null;
  const plan = buildDailyPlan(s);
  const sim = normalizeLoadedState(JSON.parse(JSON.stringify(s)));
  const simulatedSteps = [];
  let warning = '';
  for (let i = 0; i < Math.min(2, plan.ordered.length); i += 1) {
    const cmd = plan.ordered[i].cmd;
    if (!commandIsCurrentlyUseful(sim, cmd)) { warning = `planned step no longer useful in simulation: ${cmd}`; break; }
    command(sim, cmd);
    simulatedSteps.push(cmd);
  }
  const after = pressureFindings(sim)[0] || null;
  const beforeScore = before ? before.score : 0;
  const afterScore = after ? after.score : 0;
  const delta = beforeScore - afterScore;
  const st = ensureStabilization(s);
  const stabilityMemory = st.runs.length ? st.runs.slice(0, 3).map(r => `- ${r}`).join('\n') : '- no stabilization runs recorded yet';
  const verdict = delta >= 15 ? 'forecast says the current plan meaningfully reduces pressure' :
    delta > 0 ? 'forecast says the current plan helps, but only modestly; re-audit after one step' :
    'forecast says the current plan may not reduce top pressure; tune costs or choose a different route';
  return `Pressure forecast — ${stamp(s)}
Current top pressure: ${before ? `${before.label} ${before.score} — ${before.action}` : 'none'}
Simulated next steps: ${simulatedSteps.length ? simulatedSteps.join(' → ') : 'none'}
Forecast top pressure after steps: ${after ? `${after.label} ${after.score} — ${after.action}` : 'none'}
Forecast delta: ${delta >= 0 ? '+' : ''}${delta} pressure points.
Verdict: ${verdict}.${warning ? `\nWarning: ${warning}.` : ''}
Recent stabilization memory:
${stabilityMemory}
Design use: forecast is a readability/balance tool; if it predicts no relief, the sim should surface why before asking the player to grind.`;
}


function simulatedPressureAfter(s, steps) {
  const sim = normalizeLoadedState(JSON.parse(JSON.stringify(s)));
  const before = pressureFindings(sim)[0] || null;
  const ran = [];
  for (const cmd of steps) {
    if (!commandIsCurrentlyUseful(sim, cmd)) break;
    command(sim, cmd);
    ran.push(cmd);
  }
  const after = pressureFindings(sim)[0] || null;
  const beforeScore = before ? before.score : 0;
  const afterScore = after ? after.score : 0;
  return { before, after, ran, delta: beforeScore - afterScore };
}

function triageCoachText(s) {
  const findings = pressureFindings(s).slice(0, 5);
  const plan = buildDailyPlan(s);
  const planned = simulatedPressureAfter(s, plan.ordered.map(a => a.cmd).slice(0, 2));
  const alternatives = [];
  for (const f of findings) {
    for (const cmd of knownCommandsIn(f.action)) {
      if (alternatives.some(a => a.cmd === cmd) || !commandIsCurrentlyUseful(s, cmd)) continue;
      const sim = simulatedPressureAfter(s, [cmd]);
      alternatives.push({ cmd, label: f.label, reason: f.why, delta: sim.delta, after: sim.after ? `${sim.after.label} ${sim.after.score}` : 'none' });
    }
  }
  alternatives.sort((a, b) => b.delta - a.delta);
  const best = alternatives.slice(0, 4).map((a, i) => `${i + 1}. ${a.cmd}: ${a.delta >= 0 ? '+' : ''}${a.delta} pressure points; answers ${a.label}; next top ${a.after}`).join('\n') || 'No currently useful alternative found; rest or journal, then re-audit.';
  const plannedLine = planned.ran.length ? planned.ran.join(' → ') : 'no safe planned step';
  const call = planned.delta >= 12 ? 'stay with the plan' : alternatives[0] && alternatives[0].delta > planned.delta ? `swap first to ${alternatives[0].cmd}` : 'run one focus step, then audit before extending the chain';
  return `Triage coach — ${stamp(s)}
Current top pressures:
${findings.map(f => `- ${f.label} ${f.score}: ${f.why}`).join('\n') || '- no acute cross-system pressure'}

Planned two-step forecast: ${plannedLine}; delta ${planned.delta >= 0 ? '+' : ''}${planned.delta}; next top ${planned.after ? `${planned.after.label} ${planned.after.score}` : 'none'}.

Best one-step relief tests:
${best}

Coach call: ${call}.
Design rule: this is an integration readout, not another subsystem; it exposes whether existing commands actually relieve the pressures the audit claims are urgent.`;
}


function offDutyText(s) {
  const top = pressureFindings(s)[0];
  const urgent = top && top.score >= 88;
  const options = [];
  const add = (cmd, why, effect) => { if (commandIsCurrentlyUseful(s, cmd)) options.push({ cmd, why, effect }); };
  add('take shore break', 'morale, loneliness, or strain need attention and no crisis is acute', 'morale +6–10, loneliness -9, strain -7, with a small coast/weather consequence');
  add('visit town', 'daylight, energy, and a few coins can buy faces instead of only repairs', 'loneliness -10, town trust +4, costs time/coin');
  add('talk mara', 'Mara is available and station reliability can become social trust', 'Mara bond/patience and town trust rise');
  add('trade jo', 'market talk can solve stores while feeding the keeper', 'supplies/oil rise, hunger/loneliness fall');
  add('ask elska', 'morale is high enough to touch mystery without collapsing the day', 'Elska bond rises, mystery deepens');
  add('share meal', 'food can be converted into relationship texture instead of hoarded forever', 'social bonds and kitchen morale rise');
  add('write mara', 'a low-energy hour can keep the harbor thread warm', 'Mara patience rises and mail consequences arrive later');
  add('write jo', 'a low-energy hour can keep the market thread warm', 'Jo patience rises and mail consequences arrive later');
  add('write elska', 'a low-energy hour can turn dread into a chosen question', 'Elska thread advances at small morale/mystery cost');
  const plan = buildDailyPlan(s).ordered.map(a => a.cmd);
  const rows = options.slice(0, 6).map((o, i) => `${i + 1}. ${o.cmd}${plan.includes(o.cmd) ? ' (already in current plan)' : ''} — ${o.why}; ${o.effect}.`);
  const safety = urgent ? `Safety gate: ${top.label} ${top.score} is too acute; do ${top.action} before off-duty play.` : top ? `Safety gate: top pressure is ${top.label} ${top.score}; off-duty play is allowed if you accept the time cost.` : 'Safety gate: no acute pressure; choose a life command freely.';
  const last = ensureEventMemory(s).lastDelight ? `Recent delight: ${s.eventMemory.lastDelight}` : 'Recent delight: none yet; try shore break, town, mail, or a shared meal when safe.';
  return `Life balance — ${stamp(s)}\n${safety}\n\nPlayable non-duty options:\n${rows.length ? rows.join('\n') : 'No non-duty option is currently safe/useful; rest, eat, or solve the top pressure first.'}\n\n${last}\nDesign rule: this is a readability bridge over existing commands, not a new subsystem. It lets the player see fun/social choices without hiding urgent lighthouse obligations.`;
}


function pressureMapText(s) {
  const findings = pressureFindings(s);
  const categories = {
    safety: ['signal', 'beam quality', 'stores', 'inspection'],
    body: ['keeper body', 'food margin'],
    livelihood: ['garden economy', 'apiary risk', 'harbor knowledge'],
    social: ['relationships'],
    weird: ['weird pressure']
  };
  const lines = [];
  let worst = null;
  for (const [name, labels] of Object.entries(categories)) {
    const rows = findings.filter(f => labels.includes(f.label));
    const score = rows.reduce((sum, f) => sum + f.score, 0);
    if (!worst || score > worst.score) worst = { name, score, rows };
    const rowText = rows.length ? rows.map(f => `${f.label} ${f.score}`).join(', ') : 'quiet';
    lines.push(`- ${name}: ${score} total (${rowText})`);
  }
  const firstCommands = findings.slice(0, 5)
    .flatMap(f => knownCommandsIn(f.action).filter(cmd => commandIsCurrentlyUseful(s, cmd)).map(cmd => ({ cmd, label: f.label })))
    .filter((row, i, arr) => arr.findIndex(other => other.cmd === row.cmd) === i)
    .slice(0, 5);
  const plan = buildDailyPlan(s).ordered.map(a => a.cmd);
  const covered = new Set(plan);
  const uncovered = firstCommands.filter(row => !covered.has(row.cmd));
  const blindSpot = uncovered[0] ? `Blind spot: ${uncovered[0].cmd} answers ${uncovered[0].label} but is not in the current plan.` : 'Blind spot: none among the top currently useful commands.';
  const worstText = worst && worst.score ? `${worst.name} is the heaviest cluster; ${worst.rows[0] ? worst.rows[0].action : 're-audit after one focused action'}` : 'no cluster is currently heavy; pick a milestone or social action';
  return `Pressure map — ${stamp(s)}
Pressure clusters:
${lines.join('\n')}
Current plan coverage: ${plan.length ? plan.join(' → ') : 'no plan yet'}.
${blindSpot}
Cross-system read: ${worstText}.
Design rule: the map groups existing audit rows so the player can see whether the sim is asking for safety recovery, body recovery, livelihood upkeep, social repair, or weird-risk containment before adding more content.`;
}


function reliefLedgerText(s) {
  const categories = {
    safety: ['signal', 'beam quality', 'stores', 'inspection'],
    body: ['keeper body', 'food margin'],
    livelihood: ['garden economy', 'apiary risk', 'harbor knowledge'],
    social: ['relationships'],
    weird: ['weird pressure']
  };
  const findings = pressureFindings(s);
  const plan = buildDailyPlan(s).ordered.map(a => a.cmd);
  const rows = [];
  for (const [cluster, labels] of Object.entries(categories)) {
    const clusterFindings = findings.filter(f => labels.includes(f.label));
    const commands = [];
    for (const f of clusterFindings) {
      for (const cmd of knownCommandsIn(f.action)) {
        if (!commands.includes(cmd) && commandIsCurrentlyUseful(s, cmd)) commands.push(cmd);
      }
    }
    const scored = commands.map(cmd => {
      const sim = simulatedPressureAfter(s, [cmd]);
      return { cmd, delta: sim.delta, after: sim.after ? `${sim.after.label} ${sim.after.score}` : 'none' };
    }).sort((a, b) => b.delta - a.delta);
    const weight = clusterFindings.reduce((sum, f) => sum + f.score, 0);
    const planHits = scored.filter(r => plan.includes(r.cmd)).map(r => r.cmd);
    const best = scored[0];
    const verdict = !weight ? 'quiet' : !scored.length ? 'pressure has no currently useful relief command' : planHits.length ? `covered by plan via ${planHits.join(', ')}` : `uncovered; best first relief is ${best.cmd}`;
    rows.push({ cluster, weight, best, verdict, commands: scored });
  }
  rows.sort((a, b) => b.weight - a.weight);
  const lines = rows.map(r => `- ${r.cluster}: weight ${r.weight}; ${r.verdict}${r.best ? `; best delta ${r.best.delta >= 0 ? '+' : ''}${r.best.delta}, next top ${r.best.after}` : ''}`).join('\n');
  const missing = rows.find(r => r.weight >= 80 && r.commands.length && !r.commands.some(c => plan.includes(c.cmd)));
  const thin = rows.find(r => r.weight >= 60 && !r.commands.length);
  const nextTuning = thin ? `Tune needed: ${thin.cluster} has pressure but no available command, so advice may feel unfair.` : missing ? `Plan gap: ${missing.cluster} is heavy but absent from the current plan; consider ${missing.best.cmd} before extending the chain.` : 'No obvious relief gap; test whether repeated focus chains still feel legible.';
  return `Relief ledger — ${stamp(s)}
Cluster relief coverage:
${lines}
Current plan: ${plan.length ? plan.join(' → ') : 'no plan yet'}.
${nextTuning}
Design rule: the ledger audits existing commands against existing pressure so balance work can prune, tune, or reroute before adding another subsystem.`;
}


function cloneForOutlook(s) {
  return normalizeLoadedState(JSON.parse(JSON.stringify(s)));
}

function topPressureLabel(s) {
  const top = pressureFindings(s)[0];
  return top ? `${top.label} ${top.score}` : 'steady 0';
}

function previewCommandEffect(s, cmd) {
  if (!cmd) return 'no action selected';
  const sim = cloneForOutlook(s);
  const before = pressureFindings(sim)[0] || null;
  const beforeScore = before ? before.score : 0;
  const beforeTrust = sim.town.trust;
  const beforeSafety = sim.town.harborSafety;
  const beforeMorale = sim.player.morale;
  const beforeHealth = sim.player.health;
  const beforeOil = sim.station.oil;
  let ran = false;
  let blocked = '';
  if (commandIsCurrentlyUseful(sim, cmd)) {
    command(sim, cmd);
    ran = true;
  } else {
    blocked = 'not currently useful or safe';
  }
  const after = pressureFindings(sim)[0] || null;
  const afterScore = after ? after.score : 0;
  const deltas = [];
  const addDelta = (label, beforeVal, afterVal) => {
    const d = afterVal - beforeVal;
    if (d) deltas.push(`${label} ${d > 0 ? '+' : ''}${d}`);
  };
  addDelta('trust', beforeTrust, sim.town.trust);
  addDelta('safety', beforeSafety, sim.town.harborSafety);
  addDelta('morale', beforeMorale, sim.player.morale);
  addDelta('health', beforeHealth, sim.player.health);
  addDelta('oil', beforeOil, sim.station.oil);
  const pressureDelta = beforeScore - afterScore;
  const pressureLine = `top pressure ${pressureDelta >= 0 ? '+' : ''}${pressureDelta} relief (${before ? before.label : 'none'} ${beforeScore} → ${after ? after.label : 'none'} ${afterScore})`;
  return ran ? `${pressureLine}; ${deltas.length ? deltas.join(', ') : 'no headline stat moves'}` : `blocked: ${blocked}; current top pressure ${before ? `${before.label} ${before.score}` : 'none'}`;
}

function nextStepText(s) {
  const plan = buildDailyPlan(s);
  const first = plan.ordered[0];
  if (!first) return `Next step — ${stamp(s)}\nNo safe planned action. Run audit, eat, rest, or journal before extending the day.`;
  const overflow = plan.overflow.length ? `\nAfterward: ${plan.overflow.slice(0, 3).map(a => a.cmd).join(' → ')}` : '';
  return `Next step — ${stamp(s)}\nDo: ${first.cmd}\nWhy: ${first.reason} [${first.source}, score ${first.score}]\nPreview: ${previewCommandEffect(s, first.cmd)}${overflow}\nDesign rule: this is a one-move consequence preview for readability; it helps the player choose without adding another domain.`;
}

function ensureWatchCycle(s) {
  if (!s.watchCycle) s.watchCycle = { runs: [], lastAt: '', lastSummary: '', lastDelta: 0 };
  if (!Array.isArray(s.watchCycle.runs)) s.watchCycle.runs = [];
  if (!s.watchCycle.lastAt) s.watchCycle.lastAt = '';
  if (!s.watchCycle.lastSummary) s.watchCycle.lastSummary = '';
  if (typeof s.watchCycle.lastDelta !== 'number') s.watchCycle.lastDelta = 0;
  return s.watchCycle;
}

function advanceToNextMorning(s) {
  const targetDay = s.time.day + 1;
  let guard = 0;
  while (s.time.day < targetDay && guard < 4) {
    ensureCondition(s);
    const recoveryNeeded = s.player.health < 62 || s.player.strain > 58 || s.player.hunger > 58 || s.condition.sleepDebt > 1 || s.player.energy <= 1;
    if (s.player.hunger > 58 && s.time.hour >= 5 && s.time.hour <= 22 && commandIsCurrentlyUseful(s, 'cook meal')) {
      command(s, 'cook meal');
    } else if (recoveryNeeded && s.time.hour < 20) {
      command(s, 'sleep');
    } else {
      if (s.time.hour < 18) advanceTime(s, 18 - s.time.hour);
      command(s, 'sleep');
    }
    guard += 1;
  }
}

function runWatchCycleText(s) {
  const cycle = ensureWatchCycle(s);
  const startTop = pressureFindings(s)[0]?.score || 0;
  const startDay = s.time.day;
  const startTrust = s.town.trust;
  const rows = [];
  for (let day = 0; day < 2; day++) {
    const morning = `${s.time.weekday} day ${s.time.day}`;
    ensureCondition(s);
    if (s.player.energy <= 2 && s.time.hour < 18 && (s.flags.pendingSignal || s.player.health < 60 || s.player.strain > 60 || s.player.hunger > 62)) {
      command(s, 'sleep');
      addLog(s, 'Recovered before drawing the watch plan so emergency signal work is not planned against an exhausted body.');
    }
    dailyPlanText(s);
    const plan = ensurePlanning(s).focus.slice();
    const before = topPressureLabel(s);
    let steps = 0;
    while (steps < 4 && s.time.hour < 22) {
      const next = ensurePlanning(s).focus.find(cmd => !ensurePlanning(s).completed.includes(cmd) && commandIsCurrentlyUseful(s, cmd));
      const lowEnergyAdmin = ['order supplies', 'write jo', 'write mara', 'write elska'].includes(next);
      if (s.player.energy <= 1 && !lowEnergyAdmin) break;
      const result = focusText(s);
      if (/No planned command/.test(result)) break;
      steps += 1;
      if (s.flags.pendingSignal && commandIsCurrentlyUseful(s, 'answer signal') && !ensurePlanning(s).completed.includes('answer signal') && steps < 4 && s.time.hour < 22) {
        command(s, 'answer signal');
        ensurePlanning(s).completed.push('answer signal');
        steps += 1;
        addLog(s, 'Folded the now-legible vessel reply into the same watch cycle instead of waiting for another full plan.');
      }
    }
    if (!s.flags.pendingSignal && commandIsCurrentlyUseful(s, 'order supplies') && s.time.hour <= 21 && (s.station.oil <= 6 || s.station.supplies <= 4)) {
      command(s, 'order supplies');
      ensurePlanning(s).completed.push('order supplies');
      steps += 1;
      addLog(s, 'Placed the supply order immediately after signal recovery so the next dawn restores oil before the watch repeats.');
    }
    reviewText(s);
    const after = topPressureLabel(s);
    rows.push(`${morning}: ${plan.join(' → ') || 'no safe plan'}; ${before} -> ${after}; focus steps ${steps}`);
    if (day < 1) advanceToNextMorning(s);
  }
  const carried = tryMilestoneCarry(s);
  if (carried) rows.push(`arc carry: ${carried}`);
  const endTop = pressureFindings(s)[0]?.score || 0;
  const delta = endTop - startTop;
  const trustDelta = s.town.trust - startTrust;
  const verdict = delta <= -8 ? 'cycle reduced pressure and can continue' : delta <= 6 ? 'cycle held together but needs a chosen follow-up' : 'cycle worsened; use relief ledger/triage before continuing';
  const summary = `${stamp(s)}: ${startDay}->${s.time.day}, top pressure ${delta >= 0 ? '+' : ''}${delta}, trust ${trustDelta >= 0 ? '+' : ''}${trustDelta}`;
  cycle.lastAt = stamp(s);
  cycle.lastSummary = summary;
  cycle.lastDelta = delta;
  cycle.runs.unshift(summary);
  cycle.runs = cycle.runs.slice(0, 5);
  addLog(s, `Completed a two-day keeper watch cycle: ${summary}.`);
  const recent = cycle.runs.map(r => `- ${r}`).join('\n');
  return `Keeper watch cycle — ${stamp(s)}\nThis command mutates the save: it rests before planning when the keeper is exhausted, then runs two days of existing daily-plan, up to four focus steps (including low-energy admin orders, same-cycle signal replies, and immediate post-signal supply orders after beam prep), early meals/rest when the body is critical, one low-pressure milestone carry, and review loops so the player can feel consequences instead of only reading a forecast.\n\nCycle route:\n${rows.join('\n')}\n\nResult: top pressure ${delta >= 0 ? '+' : ''}${delta}; trust ${trustDelta >= 0 ? '+' : ''}${trustDelta}.\nVerdict: ${verdict}.\n\nRecent watch cycles:\n${recent}\n\nDesign rule: this is integration/pruning work. It does not add a new domain; it turns the existing planner/audit/review machinery into a playable multi-day consequence loop.`;
}

function keepWatchPreviewText(s) {
  const preview = cloneForOutlook(s);
  const result = runWatchCycleText(preview);
  return result
    .replace('Keeper watch cycle', 'Keeper watch preview')
    .replace('This command mutates the save: it', 'Nothing has changed yet. If this route looks right, type commit watch. The committed cycle')
    .replace('\n\nRecent watch cycles:', '\n\nPreview only — the current watch-cycle history is unchanged.\n\nSimulated watch cycles:');
}


function ensureStressTest(s) {
  if (!s.stressTest) s.stressTest = { runs: [], lastAt: '', lastSummary: '', warnings: [] };
  if (!Array.isArray(s.stressTest.runs)) s.stressTest.runs = [];
  if (!Array.isArray(s.stressTest.warnings)) s.stressTest.warnings = [];
  if (!s.stressTest.lastAt) s.stressTest.lastAt = '';
  if (!s.stressTest.lastSummary) s.stressTest.lastSummary = '';
  return s.stressTest;
}

function completedGoalCount(s) {
  return Object.values(s.goals || {}).filter(g => g && g.complete).length;
}


function tryMilestoneCarry(s) {
  const top = pressureFindings(s)[0]?.score || 0;
  if (s.player.energy < 1) return '';
  const acceptsOnly = s.time.hour < 7 || s.time.hour > 20;
  const advice = goalMilestoneAdvice(s).filter(g => g.score >= 45);
  for (const g of advice) {
    const cmds = knownCommandsIn(g.next);
    for (const cmd of cmds) {
      if (acceptsOnly && !cmd.startsWith('accept ')) continue;
      if (!cmd.startsWith('accept ') && top >= 82) continue;
      if (['sleep', 'ration oil', 'order supplies', 'trade jo'].includes(cmd) && top >= 60) continue;
      if (commandIsCurrentlyUseful(s, cmd)) {
        const before = `${g.title}: ${g.next}`;
        command(s, cmd);
        ensurePlanning(s).completed.push(cmd);
        addLog(s, `Carried one low-pressure arc step after the watch stabilized: ${cmd}.`);
        return `${cmd} (${before})`;
      }
    }
  }
  return '';
}

function weekStressText(s) {
  const report = ensureStressTest(s);
  const sim = cloneForOutlook(s);
  const rows = [];
  const startDay = sim.time.day;
  const startTop = pressureFindings(sim)[0]?.score || 0;
  const startTrust = sim.town.trust;
  const startSafety = sim.town.harborSafety;
  const startMorale = sim.player.morale;
  const startHealth = sim.player.health;
  const startGoals = completedGoalCount(sim);
  for (let cycle = 0; cycle < 3; cycle++) {
    const before = topPressureLabel(sim);
    runWatchCycleText(sim);
    const after = topPressureLabel(sim);
    rows.push(`cycle ${cycle + 1}: ${before} -> ${after}; day ${sim.time.day}; energy ${sim.player.energy}; oil ${sim.station.oil}; supplies ${sim.station.supplies}; trust ${sim.town.trust}`);
    if (sim.player.health < 35 || sim.station.oil < 1 || sim.station.supplies < 0) break;
    advanceToNextMorning(sim);
  }
  dailyPlanText(sim);
  const endTop = pressureFindings(sim)[0]?.score || 0;
  const warnings = [];
  if (endTop - startTop > 18) warnings.push('pressure climbs too much across repeated cycles; planner may be missing a dominant cluster');
  if (sim.player.health - startHealth < -20 || sim.player.health < 45) warnings.push('keeper health still erodes across the week; body-care recovery may need another tuning pass');
  if (sim.station.oil < 1.5) warnings.push('oil runs near empty; supply/economy loop needs earlier surfacing');
  else if (sim.station.oil < 2.5) warnings.push('oil margin survives but remains thin; verify Jo/order routes stay visible before nightfall');
  if (sim.station.supplies < 2) warnings.push('supplies run near empty; pantry and order-supplies may need clearer prompts');
  if (completedGoalCount(sim) === startGoals && sim.town.trust - startTrust < 3 && !Object.values(sim.goals || {}).some(g => g && g.accepted) && !ensurePlanning(sim).completed.some(cmd => cmd.startsWith('accept') || ['log weather','repair hinge','plot harbor route','publish pilot notes','study clue'].includes(cmd))) warnings.push('week still stabilizes chores without advancing arcs; milestone commands may need clearer rewards or lower gates');
  if (!warnings.length) warnings.push('no severe collapse in six simulated watch days; next pass can tune fun/variety rather than survival balance');
  const deltas = `pressure ${endTop - startTop >= 0 ? '+' : ''}${endTop - startTop}; trust ${sim.town.trust - startTrust >= 0 ? '+' : ''}${sim.town.trust - startTrust}; safety ${sim.town.harborSafety - startSafety >= 0 ? '+' : ''}${sim.town.harborSafety - startSafety}; morale ${sim.player.morale - startMorale >= 0 ? '+' : ''}${sim.player.morale - startMorale}; health ${sim.player.health - startHealth >= 0 ? '+' : ''}${sim.player.health - startHealth}`;
  const route = buildDailyPlan(sim).ordered.map(a => a.cmd).join(' -> ') || 'no safe route';
  const summary = `${stamp(s)}: simulated day ${startDay}->${sim.time.day}; ${deltas}`;
  report.lastAt = stamp(s);
  report.lastSummary = summary;
  report.warnings = warnings.slice(0, 4);
  report.runs.unshift(summary);
  report.runs = report.runs.slice(0, 5);
  return `Week stress test — ${stamp(s)}
This is an integration/balance probe: it clones the save, runs three existing keep-watch cycles, then inspects whether the current planner creates a survivable six-day rhythm without adding a new subsystem.

Simulated route:
${rows.join('\n')}

Deltas after ${sim.time.day - startDay} simulated days: ${deltas}.
Next cloned daily plan: ${route}.

Warnings / tuning notes:
- ${warnings.join('\n- ')}

Design rule: use this report to prune and retune planner priorities before adding more content. If a warning repeats, fix the route weighting or command consequences instead of adding another noun.`;
}

function dayOutlookText(s) {
  const sim = cloneForOutlook(s);
  const rows = [];
  const warnings = [];
  const startTop = pressureFindings(sim)[0]?.score || 0;
  const startTrust = sim.town.trust;
  const startSafety = sim.town.harborSafety;
  const startMorale = sim.player.morale;
  const startDay = sim.time.day;
  for (let day = 0; day < 3; day++) {
    const morning = `${sim.time.weekday} day ${sim.time.day}`;
    dailyPlanText(sim);
    const planned = ensurePlanning(sim).focus.slice();
    const before = topPressureLabel(sim);
    for (let step = 0; step < 2; step++) {
      const result = focusText(sim);
      if (/No planned command/.test(result)) break;
      if (sim.player.energy <= 1 || sim.time.hour >= 20) break;
    }
    const after = topPressureLabel(sim);
    const top = pressureFindings(sim)[0];
    rows.push(`${morning}: ${planned.join(' → ') || 'no safe plan'} | ${before} -> ${after}`);
    if (top && top.score >= 85) warnings.push(`${top.label} still acute after planned work on day ${sim.time.day}`);
    if (sim.player.energy <= 2 || sim.player.hunger >= 65 || sim.player.strain >= 65) warnings.push(`keeper body near limit on day ${sim.time.day}`);
    const targetDay = sim.time.day + 1;
    let guard = 0;
    while (sim.time.day < targetDay && guard < 4) {
      if (sim.time.hour < 18) advanceTime(sim, 18 - sim.time.hour);
      command(sim, 'sleep');
      guard += 1;
    }
  }
  const endTop = pressureFindings(sim)[0]?.score || 0;
  const pressureDelta = endTop - startTop;
  const trustDelta = sim.town.trust - startTrust;
  const safetyDelta = sim.town.harborSafety - startSafety;
  const moraleDelta = sim.player.morale - startMorale;
  const verdict = pressureDelta <= -10 ? 'trajectory improves under the current planner' : pressureDelta <= 5 ? 'trajectory is stable but not yet satisfying' : 'trajectory worsens; tune relief, decay, or plan priority before adding content';
  const goalLine = goalMilestoneAdvice(sim).slice(0, 3).map(g => `${g.title}: ${g.next}`).join('\n- ') || 'All visible goal routes are complete.';
  const warningLine = warnings.length ? warnings.slice(0, 5).map(w => `- ${w}`).join('\n') : '- no acute three-day warnings from the simulated route';
  return `Three-day outlook — ${stamp(s)}\nThis is a read-only balance probe: it clones the current state, runs daily plan + up to two focus steps + sleep for three days, then reports whether existing systems create a playable consequence loop.\n\nProjected route:\n${rows.join('\n')}\n\nDeltas after ${sim.time.day - s.time.day} simulated days: top pressure ${pressureDelta >= 0 ? '+' : ''}${pressureDelta}; trust ${trustDelta >= 0 ? '+' : ''}${trustDelta}; harbor safety ${safetyDelta >= 0 ? '+' : ''}${safetyDelta}; morale ${moraleDelta >= 0 ? '+' : ''}${moraleDelta}.\nVerdict: ${verdict}.\n\nGoal route after simulation:\n- ${goalLine}\n\nWarnings:\n${warningLine}\n\nDesign rule: outlook is not new content; it is a balance/comprehension harness for seeing whether relief-ledger, pressure-map, plan, focus, stabilize, and milestone systems actually cohere across several days.`;
}

function reviewText(s) {
  const findings = pressureFindings(s);
  const top = findings[0];
  const planning = ensurePlanning(s);
  const review = ensureReview(s);
  const completed = planning.completed.length ? planning.completed.join(' → ') : 'no focus steps completed since the last plan';
  const remaining = planning.focus.filter(cmd => !planning.completed.includes(cmd));
  const blockers = [];
  if (s.player.energy <= 2) blockers.push('energy is too low for another work chain');
  if (s.player.hunger >= 60) blockers.push('hunger is now a first-order penalty');
  if (s.station.oil <= 3) blockers.push('oil scarcity can turn routine lightkeeping into crisis');
  if (s.time.hour >= 20) blockers.push('late hour: favor sleep, journal, or one safety action');
  if (top && top.score >= 70) blockers.push(`${top.label} remains above the re-audit threshold`);
  const verdict = top && top.score >= 85 ? 'critical pressure still leads play' : top && top.score >= 70 ? 'pressure reduced enough for one targeted follow-up' : 'stable enough to advance a milestone or social thread';
  rememberReview(s, verdict, top ? `${top.label} ${top.score}` : 'no acute pressure');
  const history = review.notes.map(n => `- ${n}`).join('\n');
  return `After-action review — ${stamp(s)}
Last focus chain: ${completed}
Remaining plan: ${remaining.length ? remaining.join(' → ') : 'none; make a fresh daily plan'}
Current top pressure: ${top ? `${top.label} ${top.score} — ${top.action}` : 'none'}
Verdict: ${verdict}.
Watch-outs:
- ${(blockers.length ? blockers : ['no immediate blocker; choose one milestone action before opening new systems']).join('\n- ')}
Recent reviews:
${history}
Stabilization: ${ensureStabilization(s).lastAt ? `${s.stabilization.lastBefore} → ${s.stabilization.lastAfter} (${s.stabilization.lastDelta} pressure points)` : 'not run yet'}
Design rule: review converts actions into consequences; if it cannot say what changed, the next loop should prune or tune instead of adding a subsystem.`;
}

function boardText(s) {
  ensureSchedule(s);
  const alerts = [];
  if (s.flags.pendingSignal) alerts.push('urgent: unanswered vessel signal');
  if (s.station.oil <= 4) alerts.push('low oil: order or conserve soon');
  if (s.station.saltDamage >= 35) alerts.push('maintenance: salt damage is becoming expensive');
  if (s.player.hunger >= 55) alerts.push('keeper: hunger will erode morale');
  ensureCondition(s);
  if (s.player.health <= 55 || s.player.strain >= 55) alerts.push(`keeper: ${healthRisk(s)}`);
  if (s.station.medicine <= 0) alerts.push('stores: no medicine left for tonics or hand care');
  if (s.relationships.mara.patience < 35) alerts.push('social: Mara is losing patience with station reliability');
  if (ensureMail(s).favors.length) alerts.push(`mail: open favor — ${s.mail.favors[0].label}`);
  if (ensureMysteryRoom(s).seal < 45) alerts.push(`sealed room: seal weakening (${s.mysteryRoom.seal})`);
  if (ensureWorkshop(s).lensRig < 2 && s.station.signalClarity < 55) alerts.push('workshop: lens rig upgrades would stabilize weak signals');
  if (s.workshop.rainBarrel > 0 && s.weather.name.includes('rain')) alerts.push('workshop: rain barrel is collecting usable water from squalls');
  if (!ensureCharts(s).published && s.charts.reefMarks >= 2) alerts.push('charts: enough reef evidence exists to plot or publish safer routes');
  if (s.mysteryRoom.knocks > 0 && s.mysteryRoom.wardedUntilDay < s.time.day) alerts.push('sealed room: knocks recorded and no ward is holding');
  if (s.schedule.supplyDeliveryDay) alerts.push(`order: ${s.schedule.supplyDeliveryAmount} supplies due dawn day ${s.schedule.supplyDeliveryDay}`);
  if (ensureCalendar(s).marketDay === s.time.day) alerts.push('market: Jo pays one extra coin for reliable weather notes today');
  if (s.calendar.nextFestivalDay === s.time.day && s.time.hour >= 18) alerts.push('festival: evening bell gathering can repair or damage relationships');
  if (ensureCommunity(s).festivalPrep > 0 && !s.community.festivalAttended) alerts.push(`community: ${s.community.festivalPrep}/3 festival preparations promised`);
  const topPressure = pressureFindings(s)[0];
  if (topPressure) alerts.push(`balance: ${topPressure.label} (${topPressure.score}) — ${topPressure.action}`);
  const activeGoals = Object.values(s.goals || {}).filter(g => g.accepted && !g.complete).map(g => g.title);
  return `Notice board — ${stamp(s)}\nWeather: ${s.weather.name}; visibility ${s.weather.visibility}; wind ${s.weather.wind}; tide ${ensureCalendar(s).tide}.\nTown notice: ${s.schedule.townNotice}\nAlerts:\n- ${(alerts.length ? alerts : ['no urgent notices']).join('\n- ')}\nActive goals:\n- ${(activeGoals.length ? activeGoals : ['none accepted yet']).join('\n- ')}\nSuggested route: ${suggestRoute(s)}`;
}

function suggestRoute(s) {
  const topPressure = pressureFindings(s)[0];
  if (topPressure && topPressure.score >= 85) return `${topPressure.action} (audit: ${topPressure.label})`;
  if (s.flags.pendingSignal && s.station.signalClarity >= 30 && s.player.energy >= 3) return 'answer signal, then log weather while the harbor is listening';
  if (s.station.signalClarity < 45 && s.station.oil > 0 && s.player.energy >= 4) return 'trim lamp and clean glass before night pressure rises';
  if (ensureCalendar(s).nextFestivalDay === s.time.day && s.time.hour >= 18) return 'attend festival if the station can spare you, or miss it and absorb the social cost';
  if (ensureCalendar(s).marketDay === s.time.day && s.time.hour >= 9 && s.time.hour <= 17) return 'trade Jo or work odd jobs while the market is open';
  if ((s.player.morale < 38 || s.player.loneliness > 58 || s.player.strain > 65) && commandIsCurrentlyUseful(s, 'take shore break')) return 'take shore break before the keeper becomes only a repair machine';
  if (ensureCalendar(s).nextFestivalDay - s.time.day <= 2 && ensureCommunity(s).festivalPrep < 3 && s.time.hour >= 9 && s.time.hour <= 17) return 'prepare festival lanterns to turn station resources into town trust';
  if (ensureMail(s).favors.length && s.player.energy >= 1) return 'fulfill favor to convert letters into concrete town support';
  if (ensureMysteryRoom(s).seal < 40 && s.station.supplies >= 1 && s.station.oil >= 1) return 'ward door before the service-room pressure spreads into sleep and signals';
  if (ensureCalendar(s).tide === 'low reef' && s.time.hour >= 6 && s.time.hour <= 18 && s.player.energy >= 2) return 'forage tidepools while low reef exposes food and route knowledge';
  if (ensureCoast(s).netCondition < 35 && (s.coast.kelpFiber || s.station.supplies)) return 'mend nets before rough weather ruins coast income';
  if (!ensureCharts(s).published && s.charts.reefMarks >= 2) return 'plot harbor route or publish pilot notes before another boat guesses the channel';
  if ((ensureWorkshop(s).lensRig < 2 && s.station.signalClarity < 55) || (s.workshop.bench < 2 && s.station.supplies >= 2 && s.coast.kelpFiber >= 1)) return 'open workshop and convert supplies into durable station upgrades';
  if (s.station.supplies <= 4 && s.player.coin >= 3) return 'order supplies before scarcity starts driving event pressure';
  if (s.time.hour >= 10 && s.time.hour <= 16 && s.player.energy >= 3) return 'visit town or talk Mara to turn station work into trust';
  if (s.player.hunger > 45 && (ensurePantry(s).freshFood || s.pantry.preservedMeals || s.pantry.dryGoods >= 2 || s.station.supplies > 1)) return 'cook meal before work penalties compound';
  return 'sleep or journal; preserve enough energy for the next watch';
}

function goalMilestoneAdvice(s) {
  if (!s.goals) s.goals = freshState().goals;
  const rows = [];
  const charter = s.goals.charter;
  if (!charter.complete) {
    const needs = [];
    if (!charter.accepted) needs.push('accept charter');
    if (charter.progress.signalsAnswered < 2) needs.push(`${2 - charter.progress.signalsAnswered} answered signal${2 - charter.progress.signalsAnswered === 1 ? '' : 's'}`);
    if (charter.progress.clearLogs < 2) needs.push(`${2 - charter.progress.clearLogs} clear log${2 - charter.progress.clearLogs === 1 ? '' : 's'}`);
    if (s.town.trust < charter.progress.trustNeeded) needs.push(`${charter.progress.trustNeeded - s.town.trust} town trust`);
    const next = !charter.accepted ? 'accept charter' : s.flags.pendingSignal && s.station.signalClarity >= 30 ? 'answer signal' : charter.progress.clearLogs < 2 ? 'log weather' : 'visit town / fulfill favor';
    rows.push({ id: 'charter', score: 70 + (charter.accepted ? 8 : 0) + (s.flags.pendingSignal ? 12 : 0) + Math.max(0, 30 - Math.abs(s.town.trust - charter.progress.trustNeeded)), title: charter.title, state: charter.accepted ? 'active' : 'available', needs: needs.join(', ') || 'ready to complete', next });
  }
  const hinge = s.goals.hinge;
  if (!hinge.complete) {
    const needs = [];
    if (!hinge.accepted) needs.push('accept hinge');
    if (hinge.progress.saltScraped < 2) needs.push(`${2 - hinge.progress.saltScraped} salt scrape${2 - hinge.progress.saltScraped === 1 ? '' : 's'}`);
    if (s.station.supplies < hinge.progress.suppliesNeeded) needs.push(`${hinge.progress.suppliesNeeded - s.station.supplies} supplies`);
    const next = !hinge.accepted ? 'accept hinge' : hinge.progress.saltScraped < 2 ? 'clean glass' : s.station.supplies < hinge.progress.suppliesNeeded ? 'order supplies' : 'repair hinge';
    rows.push({ id: 'hinge', score: 60 + (hinge.accepted ? 10 : 0) + Math.max(0, s.station.saltDamage - 20), title: hinge.title, state: hinge.accepted ? 'active' : 'available', needs: needs.join(', ') || 'ready to complete', next });
  }
  const sealed = s.goals.sealedRoom;
  if (!sealed.complete) {
    const needs = [];
    if (!sealed.accepted) needs.push('accept sealed room');
    if (sealed.progress.elskaTalks < 2) needs.push(`${2 - sealed.progress.elskaTalks} Elska thread${2 - sealed.progress.elskaTalks === 1 ? '' : 's'}`);
    if (s.player.grit < sealed.progress.courageNeeded) needs.push(`${sealed.progress.courageNeeded - s.player.grit} grit`);
    const next = !sealed.accepted ? 'accept sealed room' : sealed.progress.elskaTalks < 2 ? 'ask elska / inspect service room' : s.player.grit < sealed.progress.courageNeeded ? 'sleep, eat, then study clue' : 'study clue';
    rows.push({ id: 'sealedRoom', score: 52 + (sealed.accepted ? 10 : 0) + Math.max(0, s.town.mystery - 10) + Math.max(0, 55 - ensureMysteryRoom(s).seal), title: sealed.title, state: sealed.accepted ? 'active' : 'available', needs: needs.join(', ') || 'ready to complete', next });
  }
  return rows.sort((a, b) => b.score - a.score);
}

function milestoneText(s) {
  const goals = goalMilestoneAdvice(s).slice(0, 3);
  const pressures = pressureFindings(s).slice(0, 3).map(f => `${f.label}: ${f.action}`);
  const goalLines = goals.length ? goals.map(g => `- ${g.title} [${g.state}, ${g.score}]: needs ${g.needs}; next: ${g.next}`).join('\n') : '- All current lighthouse goals are complete; add a new long-term arc.';
  const pressureLines = pressures.length ? pressures.map(p => `- ${p}`).join('\n') : '- No acute pressure is overriding milestone play.';
  return `Milestone routing — ${stamp(s)}\nLong-term goal routes:\n${goalLines}\nPressure gates to clear first:\n${pressureLines}\nDesign note: this panel keeps expansion honest by showing whether the next click advances a durable arc or merely opens another subsystem.`;
}

function goalList(s) {
  if (!s.goals) s.goals = freshState().goals;
  const rows = Object.entries(s.goals).map(([id, g]) => {
    const state = g.complete ? 'complete' : g.accepted ? 'active' : 'available';
    const bits = Object.entries(g.progress).map(([k, v]) => `${k}:${v}`).join(', ');
    return `${id} — ${g.title} [${state}] (${bits}) — ${g.notes}`;
  });
  const route = goalMilestoneAdvice(s)[0];
  return rows.join('\n') + `\n\nMilestone route: ${route ? `${route.title} -> ${route.next} (${route.needs})` : 'all current goals complete'}`;
}

function maybeCompleteGoals(s) {
  if (!s.goals) s.goals = freshState().goals;
  const notes = [];
  const charter = s.goals.charter;
  if (charter.accepted && !charter.complete && charter.progress.signalsAnswered >= 2 && charter.progress.clearLogs >= 2 && s.town.trust >= charter.progress.trustNeeded) {
    charter.complete = true; s.player.reputation += 8; s.town.trust += 6; s.relationships.mara.bond += 8;
    notes.push('Goal complete: Mara signs the Harbor Charter. New boats will risk night launches under your signals.');
  }
  const hinge = s.goals.hinge;
  if (hinge.accepted && !hinge.complete && hinge.progress.saltScraped >= 2 && s.station.supplies >= hinge.progress.suppliesNeeded) {
    hinge.complete = true; s.station.supplies -= hinge.progress.suppliesNeeded; s.station.structure += 12; s.station.saltDamage -= 12;
    notes.push('Goal complete: the winch hinge turns cleanly; future salt damage pressure eases.');
  }
  const sealed = s.goals.sealedRoom;
  if (sealed.accepted && !sealed.complete && sealed.progress.elskaTalks >= 2 && s.player.grit >= sealed.progress.courageNeeded) {
    sealed.complete = true; s.town.mystery += 10; s.town.dread += 4; s.relationships.elska.bond += 7;
    notes.push('Goal complete: you draw the first usable map of the sealed service room from Elska\'s fragments.');
  }
  for (const note of notes) addLog(s, note);
  return notes;
}

function stamp(s) { return `Day ${s.time.day} ${String(s.time.hour).padStart(2, '0')}:00`; }
function addLog(s, text) { s.log.push(`${stamp(s)} — ${text}`); if (s.log.length > 14) s.log.shift(); }

function clampState(s) {
  if (!s.relationships) {
    s.relationships = freshState().relationships;
  }
  if (!s.goals) {
    s.goals = freshState().goals;
  }
  ensureCommunity(s);
  ensureCondition(s);
  ensureMail(s);
  ensurePantry(s);
  ensureMysteryRoom(s);
  ensureCoast(s);
  ensureWorkshop(s);
  ensureCharts(s);
  ensureEventMemory(s);
  const wildlife = ensureWildlife(s); wildlife.gullTrust = clamp(wildlife.gullTrust, -20, 100); wildlife.injuredPetrels = clamp(wildlife.injuredPetrels, 0, 20); wildlife.nestMess = clamp(wildlife.nestMess, 0, 100); wildlife.deterrents = clamp(wildlife.deterrents, 0, 2); wildlife.featherWarnings = clamp(wildlife.featherWarnings, 0, 20);
  const visitors = ensureVisitors(s); visitors.inspectorTrust = clamp(visitors.inspectorTrust, -50, 100); visitors.touristGoodwill = clamp(visitors.touristGoodwill, 0, 100); visitors.guestFatigue = clamp(visitors.guestFatigue, 0, 100); visitors.guestNotes = clamp(visitors.guestNotes, 0, 20);
  const pantry = ensurePantry(s);
  const room = ensureMysteryRoom(s);
  room.seal = clamp(room.seal, 0, 100); room.clues = clamp(room.clues, 0, 100); room.knocks = clamp(room.knocks, 0, 100);
  const coast = ensureCoast(s);
  coast.tidepoolFood = clamp(coast.tidepoolFood, 0, 100); coast.kelpFiber = clamp(coast.kelpFiber, 0, 100); coast.netCondition = clamp(coast.netCondition, 0, 100); coast.reefKnowledge = clamp(coast.reefKnowledge, 0, 100);
  const workshop = ensureWorkshop(s);
  const charts = ensureCharts(s); charts.reefMarks = clamp(charts.reefMarks, 0, 6); charts.routeSafety = clamp(charts.routeSafety, 0, 100); charts.pilotNotes = clamp(charts.pilotNotes, 0, 9);
  workshop.bench = clamp(workshop.bench, 0, 2); workshop.lensRig = clamp(workshop.lensRig, 0, 3); workshop.rainBarrel = clamp(workshop.rainBarrel, 0, 2);
  pantry.dryGoods = clamp(pantry.dryGoods, 0, 100); pantry.freshFood = clamp(pantry.freshFood, 0, 100); pantry.preservedMeals = clamp(pantry.preservedMeals, 0, 100); pantry.kitchenMorale = clamp(pantry.kitchenMorale, -50, 100);
  const cond = ensureCondition(s);
  cond.chill = clamp(cond.chill, 0, 100); cond.handPain = clamp(cond.handPain, 0, 100); cond.sleepDebt = clamp(cond.sleepDebt, 0, 14);
  for (const rel of Object.values(s.relationships)) {
    rel.bond = clamp(rel.bond, -50, 100);
    rel.patience = clamp(rel.patience, 0, 100);
  }
  for (const [bag, limits] of [
    ['player', { energy: [0, 10], hunger: [0, 100], morale: [0, 100], grit: [0, 100], loneliness: [0, 100], health: [0, 100], strain: [0, 100], reputation: [-50, 100], coin: [0, 999] }],
    ['station', { lamp: [0, 100], glass: [0, 100], oil: [0, 100], supplies: [0, 100], medicine: [0, 100], structure: [0, 100], logbook: [0, 100], signalClarity: [0, 100], saltDamage: [0, 100] }],
    ['town', { trust: [-50, 100], rumor: [0, 100], market: [0, 100], harborSafety: [0, 100], mystery: [0, 100], dread: [0, 100], mayorPatience: [0, 100], fisherMood: [-50, 100] }]
  ]) {
    for (const [k, [lo, hi]] of Object.entries(limits)) s[bag][k] = clamp(s[bag][k], lo, hi);
  }
}

function updateCalendar(s) {
  const c = ensureCalendar(s);
  const tides = ['falling', 'low reef', 'rising', 'spring high'];
  c.tide = tides[(s.time.day + Math.floor(s.time.hour / 6)) % tides.length];
  if (c.tide === 'spring high' && (s.time.hour >= 18 || s.time.hour < 6)) {
    s.town.harborSafety -= 1;
    s.town.dread += 1;
    if (s.weather && s.weather.visibility < 40) s.flags.pendingSignal = true;
  }
}

function updateWeather(s) {
  const index = (s.time.day + Math.floor(s.time.hour / 6)) % WEATHER.length;
  s.weather = { ...WEATHER[index] };
  if ((s.time.hour === 6 || s.time.hour === 18) && s.weather.visibility < 35) s.flags.pendingSignal = true;
}

function decayAndRecover(s, hours) {
  ensureCondition(s);
  s.player.energy -= hours * 0.9;
  s.player.hunger += hours * 2.2;
  s.player.loneliness += hours * 0.7;
  s.player.strain += hours * (s.player.energy <= 1 ? 1.8 : 0.7);
  s.condition.chill += hours * (s.weather.visibility < 35 ? 1.5 : 0.35);
  if (s.weather.wind > 50) s.condition.handPain += hours * 0.6;
  const room = ensureMysteryRoom(s);
  if (room.seal < 55 && room.wardedUntilDay < s.time.day && (s.time.hour >= 20 || s.time.hour < 5)) { s.player.loneliness += hours * 0.8; s.town.dread += hours * 0.6; }
  const recentCare = s.condition.lastCareDay >= s.time.day - 1;
  if (s.player.hunger > 70 || s.condition.chill > 70 || s.player.strain > 80) s.player.health -= hours * (recentCare ? 0.9 : 1.45);
  else if (s.player.hunger < 45 && s.player.strain < 45 && s.condition.chill < 45) s.player.health += hours * (recentCare ? 0.7 : 0.45);
  if (s.relationships) for (const rel of Object.values(s.relationships)) rel.patience -= hours * 0.15;
  s.station.lamp -= hours * 3.4;
  s.station.glass -= hours * (s.weather.wind > 50 ? 2.5 : 1.2);
  s.station.saltDamage += hours * (s.weather.wind > 50 ? 1.5 : 0.6) * (s.goals && s.goals.hinge && s.goals.hinge.complete ? 0.55 : 1);
  s.station.signalClarity = (s.station.lamp * 0.45) + (s.station.glass * 0.35) + (s.weather.visibility * 0.2) - s.station.saltDamage * 0.2;
  if (ensureCalendar(s).tide === 'spring high') s.station.signalClarity -= 4;
  if (s.calendar.tide === 'low reef') s.station.signalClarity += 2;
  if ((s.time.hour >= 18 || s.time.hour < 6) && s.station.signalClarity < 42) {
    s.town.harborSafety -= 4;
    s.town.dread += 3;
    s.player.reputation -= 1;
  }
  if (s.flags.pendingSignal && s.weather.visibility < 40) {
    s.town.harborSafety -= 3;
    s.town.rumor += 2;
  }
}

function resolveFestivalNight(s) {
  const c = ensureCalendar(s);
  const community = ensureCommunity(s);
  if (s.time.day === c.nextFestivalDay && s.time.hour === 22 && !community.festivalAttended && !community.missedFestival) {
    community.missedFestival = true;
    s.relationships.jo.patience -= 8;
    s.relationships.mara.patience -= 4;
    s.town.trust -= community.festivalPrep > 0 ? 5 : 2;
    s.player.loneliness += 7;
    addLog(s, 'Missed the bell festival; the promised lantern table stayed half-dark.');
  }
}

function advanceTime(s, hours) {
  for (let i = 0; i < hours; i++) {
    s.time.hour += 1;
    if (s.time.hour >= 24) {
      s.time.hour = 0; s.time.day += 1;
      s.time.weekday = ['Moonday', 'Tideday', 'Wickday', 'Marketday', 'Fogday', 'Bellday', 'Restday'][(s.time.day - 1) % 7];
      const schedule = ensureSchedule(s);
      const efficientRig = ensureWorkshop(s).lensRig >= 2 && s.station.lamp > 55;
      const emergencyConserve = s.station.oil <= 3 && !s.flags.pendingSignal && s.station.signalClarity >= 42;
      const rationActive = schedule.oilRationUntilDay >= s.time.day && s.station.signalClarity >= 38;
      const rationSaving = rationActive ? Math.min(0.6, 0.2 + schedule.oilRationQuality * 0.14) : 0;
      const baseBurn = emergencyConserve ? 0.14 : (efficientRig ? 0.34 : 0.68);
      s.station.oil -= Math.max(0.15, baseBurn - rationSaving); s.station.supplies -= 1;
      if (rationActive) addLog(s, 'The rationed wick chart carries the lamp through dawn with less oil burned.');
      const pantry = ensurePantry(s);
      const room = ensureMysteryRoom(s);
      const coast = ensureCoast(s);
      if (room.wardedUntilDay < s.time.day && room.seal < 60) { room.knocks += 1; s.player.morale -= 1; addLog(s, 'At dawn, the service-room door gives one soft knock from the wrong side.'); }
      pantry.freshFood = Math.max(0, pantry.freshFood - 1);
      if (coast.tidepoolFood > 0) { coast.tidepoolFood = Math.max(0, coast.tidepoolFood - 1); pantry.freshFood += 1; }
      if (s.weather.wind > 55) coast.netCondition -= 3;
      const workshop = ensureWorkshop(s);
      if (workshop.rainBarrel > 0 && s.weather.name.includes('rain')) { pantry.freshFood += workshop.rainBarrel; s.station.medicine += workshop.rainBarrel >= 2 ? 1 : 0; }
      if (workshop.bench > 0) s.station.saltDamage -= workshop.bench;
      const charts = ensureCharts(s);
      if (charts.published) { s.town.harborSafety += 1; if (ensureSchedule(s).supplyDeliveryDay === s.time.day) s.schedule.supplyDeliveryAmount += 1; }
      if (charts.routeSafety >= 45 && s.flags.pendingSignal) s.town.dread -= 1;
      const visitors = ensureVisitors(s);
      if (s.time.day > visitors.inspectionDueDay) { s.town.rumor += 1; visitors.inspectorTrust -= 1; }
      visitors.guestFatigue = Math.max(0, visitors.guestFatigue - 2);
      const garden = ensureGarden(s);
      garden.moisture -= s.weather.name.includes('rain') ? 0 : (s.weather.wind > 50 ? 9 : 5);
      if (s.weather.name.includes('rain') || ensureWorkshop(s).rainBarrel > 0) garden.moisture += ensureWorkshop(s).rainBarrel > 0 ? 4 : 8;
      if (garden.seedlings > 0 && garden.moisture > 25 && garden.soilHealth > 20) { const grown = Math.min(garden.seedlings, Math.max(1, Math.floor((garden.soilHealth + garden.moisture) / 55))); garden.seedlings -= grown; garden.harvestReady += grown; garden.soilHealth -= 2; addLog(s, `Kitchen garden matures ${grown} harvest after the dawn check.`); }
      if (garden.moisture < 15 && garden.seedlings > 0) { garden.seedlings -= 1; s.player.morale -= 1; addLog(s, 'Salt wind takes one neglected garden seedling.'); }
      const apiary = ensureApiary(s);
      if (apiary.hives > 0) {
        const forage = Math.max(0, Math.floor((garden.seedlings + garden.harvestReady + garden.soilHealth / 20) * apiary.hives));
        if (s.weather.wind < 55 && garden.moisture > 18) { apiary.nectar += Math.max(1, forage); garden.harvestReady += forage >= 3 ? 1 : 0; }
        apiary.beeHealth += garden.soilHealth > 35 ? 1 : -2;
        apiary.swarmRisk += apiary.lastTendedDay < s.time.day - 1 ? 8 : 2;
        if (apiary.nectar >= 6) { const jars = Math.floor(apiary.nectar / 6); apiary.nectar -= jars * 6; apiary.honey += jars; addLog(s, `Hive caps ${jars} honey jar after a garden-forage dawn.`); }
        if (apiary.swarmRisk > 80) { apiary.hives = Math.max(0, apiary.hives - 1); apiary.swarmRisk = 30; s.player.morale -= 4; addLog(s, 'One untended hive swarms over the cliff path and leaves the station poorer.'); }
      }
      const wildlife = ensureWildlife(s);
      wildlife.nestMess += Math.max(0, 4 - wildlife.deterrents * 2);
      if (wildlife.nestMess > 35) { s.station.glass -= 2; s.station.signalClarity -= 1; }
      if (wildlife.featherWarnings > 0 && s.weather.visibility < 35) { s.flags.pendingSignal = true; wildlife.featherWarnings -= 1; addLog(s, 'Birds crowd the lee rail before the fog; you catch the warning in time.'); }
      if (pantry.lastCookedDay !== s.time.day - 1) { s.player.hunger += 5; s.player.morale -= 1; }
      s.player.energy = Math.min(s.player.maxEnergy, s.player.energy + 5);
      ensureCondition(s); s.condition.sleepDebt += s.player.energy < 4 ? 1 : 0;
      s.player.morale += s.town.harborSafety > 55 ? 2 : -2;
      ensureSchedule(s);
      deliverMail(s);
      if (s.schedule.supplyDeliveryDay && s.time.day >= s.schedule.supplyDeliveryDay) {
        s.station.supplies += s.schedule.supplyDeliveryAmount;
        const oilCrates = Math.max(5, Math.ceil(s.schedule.supplyDeliveryAmount * 1.0));
        s.station.oil += oilCrates;
        ensurePantry(s).freshFood += 1;
        addLog(s, `A town runner leaves ${s.schedule.supplyDeliveryAmount} ordered supplies and ${oilCrates} oil crate${oilCrates === 1 ? '' : 's'} under oilcloth.`);
        s.schedule.supplyDeliveryDay = null; s.schedule.supplyDeliveryAmount = 0;
      }
      addLog(s, 'A new day starts; oil and household supplies are consumed.');
    }
    updateWeather(s);
    updateCalendar(s);
    resolveFestivalNight(s);
    decayAndRecover(s, 1);
  }
  clampState(s);
  return runEventDirector(s);
}

const EVENTS = [
  { tag: 'cozy', weight: s => s.player.morale < 45 ? 4 : 1, text: s => { s.player.morale += 5; return 'A child leaves warm bread on the lower step with a crooked thank-you note.'; } },
  { tag: 'survival', weight: s => s.station.oil <= 4 ? 7 : 0, text: s => { s.town.market += 3; return 'Oil inventory is tight; the next market run now matters.'; } },
  { tag: 'domestic', weight: s => ensurePantry(s).preservedMeals <= 0 && s.player.hunger > 45 ? 5 : 0, text: s => { s.player.morale -= 2; return 'The empty meal shelf makes the next hard job feel twice as large.'; } },
  { tag: 'coast', weight: s => ensureCoast(s).netCondition < 50 || ensureCalendar(s).tide === 'low reef' ? 4 : 1, text: s => { const c = ensureCoast(s); c.reefKnowledge += 1; if (s.weather.wind > 50) c.netCondition -= 2; return 'The uncovered reef shows a safer step and one torn net knot.'; } },
  { tag: 'garden', weight: s => ensureGarden(s).moisture < 25 || ensureGarden(s).harvestReady > 0 ? 5 : 1, text: s => { const g = ensureGarden(s); if (g.harvestReady > 0) { s.player.morale += 1; return 'The cliff garden holds breakfast in plain sight, if you take the hour before the gulls do.'; } g.moisture -= 4; if (g.seedlings > 0 && g.moisture < 20) s.player.morale -= 1; return 'Salt wind combs the bean rows; the garden asks for water as plainly as the lamp asks for oil.'; } },
  { tag: 'apiary', weight: s => ensureApiary(s).hives > 0 ? (ensureApiary(s).swarmRisk > 50 || ensureApiary(s).honey > 0 ? 5 : 2) : 0, text: s => { const a = ensureApiary(s); if (a.honey > 0) { s.relationships.jo.patience += 1; return 'Jo sends word that honey jars would buy more goodwill than another weather excuse.'; } a.swarmRisk += 6; s.visitors.guestFatigue += a.swarmRisk > 60 ? 2 : 0; return 'Bees cloud above the lee wall, measuring whether this station is a home or a mistake.'; } },
  { tag: 'wildlife', weight: s => ensureWildlife(s).nestMess > 25 || ensureWildlife(s).injuredPetrels > 0 ? 5 : 1, text: s => { const w = ensureWildlife(s); if (w.injuredPetrels > 0) { s.town.dread += 1; return 'A storm petrel scratches from the coal scuttle, turning neglect into a sound.'; } w.nestMess += Math.max(1, 4 - w.deterrents); s.station.glass -= 1; return 'Gulls claim the gallery rail and leave the lens with one more problem to solve.'; } },
  { tag: 'visitors', weight: s => ensureVisitors(s).guestFatigue > 15 ? 4 : (s.time.day >= ensureVisitors(s).inspectionDueDay ? 5 : 1), text: s => { const v = ensureVisitors(s); if (s.time.day >= v.inspectionDueDay) { s.town.rumor += 2; return 'A harbor inspector is seen at the foot of the road, asking which logs can be trusted.'; } v.guestNotes += 1; v.guestFatigue += 2; return 'Visitors leave a useful description of shoal color, then ask one question too many.'; } },
  { tag: 'charts', weight: s => ensureCharts(s).published ? 1 : (ensureCharts(s).reefMarks >= 2 ? 4 : 2), text: s => { const ch = ensureCharts(s); if (ch.published) { s.town.harborSafety += 2; return 'A crabber follows your published pilot notes and clears the reef before the fog closes.'; } s.town.dread += 1; return 'A skipper asks whether the blank place on your chart is ignorance or mercy.'; } },
  { tag: 'workshop', weight: s => ensureWorkshop(s).lensRig < 2 && s.station.signalClarity < 60 ? 4 : ensureWorkshop(s).bench < 1 ? 2 : 1, text: s => { const w = ensureWorkshop(s); if (w.bench > 0) { s.station.saltDamage -= 2; return 'A repaired bench keeps scattered screws from becoming another salt-damage morning.'; } s.player.morale -= 1; return 'Loose tools clatter in the service room; the station wants a real workshop plan.'; } },
  { tag: 'social', weight: s => s.town.trust < 25 && s.time.hour >= 10 && s.time.hour <= 16 ? 5 : 1, text: s => { s.town.trust += 2; s.relationships.mara.patience -= 3; return 'Mara asks whether the station will flash a fair-weather signal for tomorrow\'s launch.'; } },
  { tag: 'maintenance', weight: s => s.station.saltDamage > 35 ? 6 : 1, text: s => { s.station.structure -= 2; return 'Salt works into a hinge; a future repair will cost more if ignored.'; } },
  { tag: 'mystery', weight: s => s.weather.name.includes('wrong-colored') ? 8 : s.town.mystery > 20 ? 4 : 1, text: s => { s.town.mystery += 6; s.flags.sawGreenLantern = true; ensureMysteryRoom(s).seal -= 2; return 'A green lantern blinks once from a place where no boat can anchor.'; } },
  { tag: 'sealed-room', weight: s => ensureMysteryRoom(s).seal < 55 && s.time.hour >= 18 ? 6 : 0, text: s => { const room = ensureMysteryRoom(s); room.knocks += 1; room.seal -= 3; s.town.dread += 2; return 'The sealed service-room door taps once, then waits as if counting your breath.'; } },
  { tag: 'light-horror', weight: s => s.town.dread > 20 ? 5 : 0, text: s => { s.player.loneliness += 4; return 'The speaking tube carries one breath from below after you have locked the service room.'; } }
];

function runEventDirector(s) {
  const mem = ensureEventMemory(s);
  const weighted = EVENTS.map(e => {
    const base = e.weight(s);
    const recentPenalty = mem.recentTags.includes(e.tag) ? 0.45 : 1;
    const dutyPenalty = ['maintenance', 'survival', 'domestic'].includes(e.tag) && mem.recentTags.slice(0, 3).filter(t => ['maintenance', 'survival', 'domestic'].includes(t)).length >= 2 ? 0.55 : 1;
    return { ...e, w: Math.max(0, base * recentPenalty * dutyPenalty) };
  }).filter(e => e.w > 0);
  const total = weighted.reduce((a, e) => a + e.w, 0);
  let roll = ((s.time.day * 37 + s.time.hour * 11 + Math.round(s.town.mystery) + mem.recentTags.length * 5) % Math.max(1, Math.ceil(total))) + 1;
  const picked = weighted.find(e => ((roll -= e.w) <= 0)) || weighted[0];
  const text = picked.text(s);
  rememberEventTag(s, picked.tag, text);
  clampState(s); addLog(s, `[${picked.tag}] ${text}`);
  return text;
}

function summary(s) {
  return `${stamp(s)} | ${s.weather.name}\n` +
    `Player: energy ${s.player.energy}/10, health ${s.player.health}, strain ${s.player.strain}, hunger ${s.player.hunger}, morale ${s.player.morale}, loneliness ${s.player.loneliness}, rep ${s.player.reputation}, coin ${s.player.coin}\n` +
    `Pantry: dry ${ensurePantry(s).dryGoods}, fresh ${s.pantry.freshFood}, preserved ${s.pantry.preservedMeals}, kitchen morale ${s.pantry.kitchenMorale}\n` +
    `Coast: food ${ensureCoast(s).tidepoolFood}, fiber ${s.coast.kelpFiber}, nets ${s.coast.netCondition}, reef knowledge ${s.coast.reefKnowledge}\n` +
    `Visitors: inspection day ${ensureVisitors(s).inspectionDueDay}, inspector trust ${s.visitors.inspectorTrust}, goodwill ${s.visitors.touristGoodwill}, guest fatigue ${s.visitors.guestFatigue}\n` +
    `Garden: beds ${ensureGarden(s).beds}, moisture ${s.garden.moisture}, seedlings ${s.garden.seedlings}, harvest ${s.garden.harvestReady}, soil ${s.garden.soilHealth}\n` +
    `Apiary: hives ${ensureApiary(s).hives}, bee health ${s.apiary.beeHealth}, nectar ${s.apiary.nectar}, honey ${s.apiary.honey}, swarm risk ${s.apiary.swarmRisk}\n` +
    `Wildlife: gull trust ${ensureWildlife(s).gullTrust}, petrels ${s.wildlife.injuredPetrels}, nest mess ${s.wildlife.nestMess}, warnings ${s.wildlife.featherWarnings}\n` +
    `Service room: seal ${ensureMysteryRoom(s).seal}, clues ${s.mysteryRoom.clues}, knocks ${s.mysteryRoom.knocks}, ward through day ${s.mysteryRoom.wardedUntilDay}\n` +
    `Station: lamp ${s.station.lamp}, glass ${s.station.glass}, oil ${s.station.oil}, supplies ${s.station.supplies}, medicine ${s.station.medicine}, signal ${s.station.signalClarity}, salt ${s.station.saltDamage}\n` +
    `Town: trust ${s.town.trust}, harbor safety ${s.town.harborSafety}, rumor ${s.town.rumor}, mystery ${s.town.mystery}, dread ${s.town.dread}\n` +
    `Bonds: Mara ${s.relationships.mara.bond}, Jo ${s.relationships.jo.bond}, Elska ${s.relationships.elska.bond}\n` +
    `Signal: ${s.flags.pendingSignal ? 'urgent vessel signal waiting' : 'clear'}
` +
    `Recent events: ${ensureEventMemory(s).recentTags.join(', ') || 'none yet'}; last delight ${s.eventMemory.lastDelight || 'none'}
` +
    `Life balance: ${pressureFindings(s)[0] && pressureFindings(s)[0].score >= 88 ? 'urgent duty gates free time' : (commandIsCurrentlyUseful(s, 'take shore break') ? 'shore break is safe/useful' : 'type life balance for safe non-duty choices')}`;
}

function command(s, input) {
  ensureCalendar(s);
  const cmd = input.trim().toLowerCase();
  if (cmd === 'help') return 'Commands: status, audit, pressure map, relief ledger, week stress, outlook, keep watch, commit watch, next step, daily plan, focus, stabilize, forecast, triage, review, life balance, take shore break, milestones, board, calendar, condition, pantry, garden, apiary, coast, workshop, charts, visitors, wildlife, mystery, mail, check tides, plan day, goals, accept charter, accept hinge, accept sealed room, trim lamp, ration oil, clean glass, answer signal, log weather, repair hinge, order supplies, work odd jobs, prepare festival lanterns, attend festival, brew tonic, tend hands, write mara, write jo, write elska, fulfill favor, cook meal, preserve rations, share meal, garden, water garden, plant beans, compost scraps, harvest garden, apiary, build hive, tend hive, harvest honey, coast, forage tidepools, harvest kelp, mend nets, workshop, build workbench, upgrade lens rig, build rain barrel, mark reef, plot harbor route, publish pilot notes, visitors, host inspector, guide visitors, copy guest notes, close station, wildlife, feed gulls, rescue petrel, clean nests, set humane deterrent, mystery, inspect service room, ward door, study clue, eat, visit town, talk mara, trade jo, ask elska, sleep, journal, take shore break, save, reset';
  if (cmd === 'status') return summary(s);
  if (cmd === 'audit' || cmd === 'balance') return auditText(s);
  if (cmd === 'pressure map' || cmd === 'map pressure' || cmd === 'pressure clusters') return pressureMapText(s);
  if (cmd === 'relief ledger' || cmd === 'relief' || cmd === 'coverage') return reliefLedgerText(s);
  if (cmd === 'outlook' || cmd === 'three day outlook' || cmd === 'balance outlook') return dayOutlookText(s);
  if (cmd === 'week stress' || cmd === 'stress week' || cmd === 'week test' || cmd === 'playtest week') return weekStressText(s);
  if (cmd === 'keep watch' || cmd === 'watch preview' || cmd === 'preview watch') return keepWatchPreviewText(s);
  if (cmd === 'commit watch' || cmd === 'stand watch' || cmd === 'run watch' || cmd === 'watch cycle' || cmd === 'work cycle' || cmd === 'two day watch') return runWatchCycleText(s);
  if (cmd === 'next step' || cmd === 'what next' || cmd === 'next') return nextStepText(s);
  if (cmd === 'daily plan' || cmd === 'plan day' || cmd === 'plan route') return dailyPlanText(s);
  if (cmd === 'focus' || cmd === 'follow plan') return focusText(s);
  if (cmd === 'stabilize' || cmd === 'stabilize watch' || cmd === 'stabilise') return stabilizeText(s);
  if (cmd === 'forecast' || cmd === 'pressure forecast' || cmd === 'next watch') return forecastText(s);
  if (cmd === 'triage' || cmd === 'pressure coach' || cmd === 'coach') return triageCoachText(s);
  if (cmd === 'review' || cmd === 'after action' || cmd === 'after-action') return reviewText(s);
  if (cmd === 'life balance' || cmd === 'off duty' || cmd === 'free time' || cmd === 'fun') return offDutyText(s);
  if (cmd === 'take shore break' || cmd === 'shore break' || cmd === 'walk shore') return takeShoreBreak(s);
  if (cmd === 'milestones' || cmd === 'routes') return milestoneText(s);
  if (cmd === 'journal') return s.log.slice(-8).join('\n');
  if (cmd === 'goals') return goalList(s);
  if (cmd === 'board') return boardText(s);
  if (cmd === 'calendar') return calendarText(s);
  if (cmd === 'condition') return conditionText(s);
  if (cmd === 'mail') return mailText(s);
  if (cmd === 'pantry') return pantryText(s);
  if (cmd === 'garden') return gardenText(s);
  if (cmd === 'apiary') return apiaryText(s);
  if (cmd === 'coast') return coastText(s);
  if (cmd === 'workshop') return workshopText(s);
  if (cmd === 'charts') return chartText(s);
  if (cmd === 'visitors') return visitorsText(s);
  if (cmd === 'wildlife') return wildlifeText(s);
  if (cmd === 'mystery') return mysteryText(s);
  if (cmd === 'check tides') return `${calendarText(s)}\nAdvice: ${tideAdvice(s)}`;
  if (cmd === 'accept charter') { s.goals.charter.accepted = true; addLog(s, "Accepted Mara's harbor charter challenge."); return "Accepted: earn Mara's Harbor Charter by answering signals, logging weather, and raising town trust."; }
  if (cmd === 'accept hinge') { s.goals.hinge.accepted = true; addLog(s, 'Accepted the winch hinge repair as a station goal.'); return 'Accepted: scrape salt and spend supplies to repair the winch hinge.'; }
  if (cmd === 'accept sealed room') { s.goals.sealedRoom.accepted = true; addLog(s, 'Accepted the sealed service room mapping goal.'); return 'Accepted: talk with Elska and keep your grit high enough to map the sealed room.'; }
  if (cmd === 'ration oil') {
    if (s.player.energy < 1) return 'Too tired to mark wick notches and shutter timings.';
    if (s.station.oil > 5) return 'Oil is not tight enough to justify rationing the watch.';
    if (s.station.glass < 35 || s.station.lamp < 35) return 'Clean the beam first; rationing a poor light would trade oil for wreck risk.';
    const schedule = ensureSchedule(s);
    s.player.energy -= 1;
    schedule.oilRationUntilDay = Math.max(schedule.oilRationUntilDay || 0, s.time.day + 2);
    schedule.oilRationQuality = Math.min(3, (schedule.oilRationQuality || 0) + 1 + (ensureWorkshop(s).lensRig >= 2 ? 1 : 0));
    s.station.signalClarity = Math.max(38, s.station.signalClarity - 2);
    s.station.logbook += 2;
    addLog(s, 'Marked a wick-ration chart: shorter night burns, mirror shutters at moonrise, and clear conditions that forbid false economy.');
    return advanceTime(s, 1) + `\nOil ration set through day ${schedule.oilRationUntilDay}; nightly burn will drop while the beam stays serviceable.`;
  }
  if (cmd === 'trim lamp') { const urgentSignalTrim = s.flags.pendingSignal && s.station.signalClarity < 30; const trimEnergy = urgentSignalTrim ? 1 : 2; if (s.player.energy < trimEnergy || s.station.oil < 0.25) return 'Not enough energy or oil.'; s.player.energy -= trimEnergy; const rig = ensureWorkshop(s).lensRig; const carefulBurn = s.station.oil <= 3 ? 0.25 : (rig >= 2 ? 0.5 : 0.75); s.station.oil -= carefulBurn; s.station.lamp += 34 + rig * 2; s.station.signalClarity += 10 + rig * 2; addLog(s, `Trimmed the lamp with a ${carefulBurn}-oil measured pour and set the lens rig for a steadier burn.`); return advanceTime(s, 2) + `\nLamp serviced; measured pours now spend ${carefulBurn} oil, and the cleaned wick gives enough clarity for a same-cycle signal reply.`; }
  if (cmd === 'clean glass') { const urgentSignalClean = s.flags.pendingSignal && s.station.signalClarity < 30; const cleanEnergy = urgentSignalClean ? 1 : 2; if (s.player.energy < cleanEnergy) return 'Too tired to clean the glass safely.'; s.player.energy -= cleanEnergy; s.station.glass += 34; s.station.saltDamage -= 8; s.station.signalClarity += urgentSignalClean ? 14 : 8; if (s.goals.hinge.accepted) s.goals.hinge.progress.saltScraped += 1; addLog(s, 'Cleaned salt from the lantern glass and restored the beam edge enough for the next reply to matter.'); return advanceTime(s, 2) + '\nGlass cleaned; signal clarity improves, not just the cosmetic glass meter.'; }
  if (cmd === 'answer signal') { if (!s.flags.pendingSignal) return 'No unanswered signal.'; if (s.player.energy < 1 || s.station.signalClarity < 30) { s.town.harborSafety -= 9; s.town.dread += 5; addLog(s, 'Failed to answer a vessel signal strongly enough.'); return advanceTime(s, 1) + '\nThe reply was weak; the shoal remains dangerous.'; } s.player.energy -= (s.player.energy <= 1 ? 1 : 2); s.station.lamp -= ensureWorkshop(s).lensRig >= 2 ? 6 : 10; s.player.reputation += 4; const safetyGain = 10 + Math.max(0, Math.floor((s.station.signalClarity - 45) / 10)) + (ensureCharts(s).routeSafety >= 45 ? 2 : 0); s.town.harborSafety += safetyGain; s.flags.pendingSignal = false; if (s.goals.charter.accepted) s.goals.charter.progress.signalsAnswered += 1; addLog(s, 'Answered an urgent vessel signal with three clear pulses.'); const eventText = advanceTime(s, 1); const done = maybeCompleteGoals(s); return eventText + `\nThe vessel turns before the reef; harbor safety rises by ${safetyGain}.` + (done.length ? '\n' + done.join('\n') : ''); }
  if (cmd === 'log weather') { s.player.energy -= 1; s.station.logbook += 6; s.town.trust += 1; if (s.goals.charter.accepted) s.goals.charter.progress.clearLogs += 1; addLog(s, 'Logged pressure, visibility, swell, and wind.'); const eventText = advanceTime(s, 1); const done = maybeCompleteGoals(s); return eventText + '\nWeather logged.' + (done.length ? '\n' + done.join('\n') : ''); }

  if (cmd === 'repair hinge') {
    if (!s.goals.hinge.accepted) return 'Accept the hinge goal first.';
    if (s.player.energy < 3) return 'Too tired to safely tension the winch.';
    if (s.station.supplies < s.goals.hinge.progress.suppliesNeeded) return 'Not enough station supplies for the hinge plates.';
    s.player.energy -= 3; s.goals.hinge.progress.saltScraped += 1;
    addLog(s, 'Worked the winch hinge with oilcloth, scraper, and new plates.');
    const done = maybeCompleteGoals(s);
    return advanceTime(s, 3) + '\nHinge repair work done.' + (done.length ? '\n' + done.join('\n') : '');
  }
  if (cmd === 'order supplies') {
    ensureSchedule(s);
    if (s.schedule.supplyDeliveryDay) return 'A supply order is already scheduled.';
    if (s.player.coin < 3) return 'You need 3 coin to place a town supply order.';
    if (s.time.hour < 8 || (s.time.hour > 18 && !(s.time.hour <= 21 && s.station.oil <= 6))) return 'The order runner only takes requests during town hours, except urgent lamp-oil telegrams before 21:00.';
    s.player.coin -= 3; s.relationships.jo.bond += s.time.hour > 18 ? 2 : 1; s.schedule.supplyDeliveryDay = s.time.day + 1; s.schedule.supplyDeliveryAmount = s.station.oil <= 2 ? 14 : (s.station.oil <= 4 ? 12 : (s.station.oil <= 7 ? 9 : 5));
    addLog(s, s.time.hour > 18 ? 'Sent Jo an urgent lamp-oil telegram before the office shutter dropped.' : 'Ordered lamp oil, rags, oats, and hinge grease from Jo for dawn delivery.');
    return advanceTime(s, 1) + '\nSupply order placed for tomorrow dawn; low-oil and thinning-oil orders now include extra lamp oil before the margin collapses.';
  }
  if (cmd === 'work odd jobs') {
    const c = ensureCalendar(s);
    if (s.time.hour < 9 || s.time.hour > 17) return 'Odd jobs are only available during town hours.';
    if (c.marketDay !== s.time.day) return 'Most paid odd jobs appear on market day.';
    if (s.player.energy < 3) return 'Too tired to stack crates and copy tide marks.';
    s.player.energy -= 3; s.player.coin += 4; s.player.loneliness -= 3; s.town.trust += 2; c.oddJobsDone += 1;
    addLog(s, 'Worked market-day odd jobs: crates, tide marks, and one careful signal explanation.');
    return advanceTime(s, 3) + '\nYou earn 4 coin and a little trust.';
  }

  if (cmd === 'prepare festival lanterns') {
    const c = ensureCalendar(s); const community = ensureCommunity(s);
    if (c.nextFestivalDay < s.time.day || community.festivalAttended) return 'This festival is already over.';
    if (c.nextFestivalDay - s.time.day > 2) return 'The town is not ready to receive festival preparations yet.';
    if (s.time.hour < 9 || s.time.hour > 17) return 'Festival preparations need daylight and town runners.';
    if (s.player.energy < 2 || s.station.supplies < 1 || s.station.oil < 1) return 'You need energy, one supply, and one oil to prepare festival lanterns.';
    s.player.energy -= 2; s.station.supplies -= 1; s.station.oil -= 1;
    community.festivalPrep += 1; community.lanternPledges += 2;
    s.relationships.jo.bond += 2; s.town.trust += 2;
    addLog(s, 'Prepared festival lanterns with Jo: trimmed wicks, safer oil cups, and labels for children.');
    return advanceTime(s, 2) + `
Festival prep rises to ${community.festivalPrep}/3; Jo will remember the help.`;
  }
  if (cmd === 'attend festival') {
    const c = ensureCalendar(s); const community = ensureCommunity(s);
    if (s.time.day !== c.nextFestivalDay || s.time.hour < 18 || s.time.hour > 23) return 'The bell festival happens on festival day after 18:00.';
    if (community.festivalAttended) return 'You already attended this festival.';
    if (s.flags.pendingSignal && s.station.signalClarity < 45) return 'An unanswered signal and weak beam keep you at the station.';
    if (s.player.energy < 2) return 'Too exhausted to walk down and come back safely.';
    s.player.energy -= 2; s.player.loneliness -= 14; community.festivalAttended = true;
    const prepBonus = Math.min(community.festivalPrep, 3);
    s.town.trust += 4 + prepBonus * 2; s.player.morale += 5 + prepBonus;
    s.relationships.jo.bond += 3 + prepBonus; s.relationships.mara.bond += s.town.harborSafety > 55 ? 3 : 1; s.relationships.elska.bond += s.flags.metArchivist ? 3 : 1;
    if (community.festivalPrep < 2) { s.town.rumor += 3; addLog(s, 'Attended the bell festival, but the thin lantern table made your promises visible.'); }
    else addLog(s, 'Attended the bell festival; prepared lanterns made the station feel like part of town.');
    const done = maybeCompleteGoals(s);
    return advanceTime(s, 4) + `\nYou attend the bell festival. Trust, morale, and bonds rise with prep bonus ${prepBonus}.` + (done.length ? '\n' + done.join('\n') : '');
  }

  if (cmd === 'brew tonic') {
    ensureCondition(s);
    if (s.station.medicine < 1 || s.station.supplies < 1) return 'You need one medicine and one supply to brew a useful tonic.';
    if (s.time.hour < 5 || s.time.hour > 22) return 'Too late to boil medicine safely without wasting lamp oil.';
    s.station.medicine -= 1; s.station.supplies -= 1; s.player.energy -= 1;
    s.player.health += 22; s.player.strain -= 6; s.condition.chill -= 28; s.player.morale += 2; s.condition.lastCareDay = s.time.day;
    addLog(s, 'Brewed a bitter tonic and warmed through before the next watch.');
    return advanceTime(s, 1) + '\nTonic brewed. Health rises sharply, strain eases, and chill falls.';
  }
  if (cmd === 'tend hands') {
    ensureCondition(s);
    if (s.station.medicine < 1) return 'No salve or clean bandage remains in the medicine box.';
    if (s.player.energy < 1) return 'Too tired to clean and wrap your hands properly.';
    s.station.medicine -= 1; s.player.energy -= 1; s.player.strain -= 24; s.condition.handPain -= 32; s.player.health += 4; s.player.grit += 2; s.condition.lastCareDay = s.time.day;
    addLog(s, 'Cleaned cuts, wrapped swollen knuckles, and wrote slower for an hour.');
    return advanceTime(s, 1) + '\nHands tended. Strain, hand pain, and infection risk fall.';
  }

  if (cmd === 'write mara') return queueLetter(s, 'Mara', 'station reliability', 1, () => { s.relationships.mara.patience += 2; });
  if (cmd === 'write jo') return queueLetter(s, 'Jo', 'market supplies', 1, () => { s.relationships.jo.patience += 2; });
  if (cmd === 'write elska') return queueLetter(s, 'Elska', 'old keeper questions', 1, () => { s.player.morale -= 1; s.town.mystery += 1; });
  if (cmd === 'fulfill favor') return fulfillFavor(s);
  if (cmd === 'cook meal') return cookMeal(s);
  if (cmd === 'preserve rations') return preserveRations(s);
  if (cmd === 'share meal') return shareMeal(s);
  if (cmd === 'water garden') return waterGarden(s);
  if (cmd === 'plant beans') return plantBeans(s);
  if (cmd === 'compost scraps') return compostScraps(s);
  if (cmd === 'harvest garden') return harvestGarden(s);
  if (cmd === 'build hive') return buildHive(s);
  if (cmd === 'tend hive') return tendHive(s);
  if (cmd === 'harvest honey') return harvestHoney(s);
  if (cmd === 'forage tidepools') return forageTidepools(s);
  if (cmd === 'harvest kelp') return harvestKelp(s);
  if (cmd === 'mend nets') return mendNets(s);
  if (cmd === 'build workbench') return buildWorkbench(s);
  if (cmd === 'upgrade lens rig') return upgradeLensRig(s);
  if (cmd === 'build rain barrel') return buildRainBarrel(s);
  if (cmd === 'mark reef') return markReef(s);
  if (cmd === 'plot harbor route') return plotHarborRoute(s);
  if (cmd === 'publish pilot notes') return publishPilotNotes(s);
  if (cmd === 'host inspector') return hostInspector(s);
  if (cmd === 'guide visitors') return guideVisitors(s);
  if (cmd === 'copy guest notes') return copyGuestNotes(s);
  if (cmd === 'close station') return closeStation(s);
  if (cmd === 'feed gulls') return feedGulls(s);
  if (cmd === 'rescue petrel') return rescuePetrel(s);
  if (cmd === 'clean nests') return cleanNests(s);
  if (cmd === 'set humane deterrent') return setHumaneDeterrent(s);
  if (cmd === 'inspect service room') return inspectServiceRoom(s);
  if (cmd === 'ward door') return wardDoor(s);
  if (cmd === 'study clue') return studyClue(s);

  if (cmd === 'eat') {
    const p = ensurePantry(s);
    if (p.preservedMeals >= 1) p.preservedMeals -= 1;
    else if (p.freshFood >= 1) p.freshFood -= 1;
    else if (s.station.supplies >= 1) s.station.supplies -= 1;
    else if (p.dryGoods >= 1) p.dryGoods -= 1;
    else return 'No spare food supplies.';
    const hungerBefore = s.player.hunger;
    s.player.hunger -= 30; s.player.morale += 2;
    if (hungerBefore > 60) { s.player.health += 3; s.player.strain -= 2; }
    addLog(s, 'Ate a plain station meal before hunger became another hazard.');
    return advanceTime(s, 1) + '\nYou eat. Hunger falls, and the body stops sliding for now.';
  }
  if (cmd === 'visit town') { if (s.time.hour < 8 || s.time.hour > 18) return 'The town road is not safe at this hour.'; if (s.player.energy < 3) return 'Too tired for the town road.'; s.player.energy -= 3; s.player.loneliness -= 10; s.town.trust += 4; s.player.coin = Math.max(0, s.player.coin - 2); addLog(s, 'Visited town, bought gossip and a little goodwill.'); return advanceTime(s, 3) + '\nYou return with faces in mind instead of only waves.'; }

  if (cmd === 'talk mara') {
    if (s.time.hour < 8 || s.time.hour > 18) return 'Mara is off the harbor office clock.';
    if (s.player.energy < 2) return 'Too tired to hold a useful harbor conversation.';
    s.player.energy -= 2; s.player.loneliness -= 6; s.relationships.mara.bond += s.station.signalClarity > 55 ? 5 : 2;
    s.relationships.mara.patience += 4; s.town.trust += 2;
    addLog(s, 'Talked with Mara about safe launch signals and harbor risk.');
    const eventText = advanceTime(s, 2); const done = maybeCompleteGoals(s); return eventText + '\nMara marks your reliability beside the tide table.' + (done.length ? '\n' + done.join('\n') : '');
  }
  if (cmd === 'trade jo') {
    if (s.time.hour < 9 || s.time.hour > 17) return 'Jo has closed the market stall.';
    if (s.player.coin < 2 && s.station.logbook < 8) return 'Jo wants coin or useful weather notes.';
    if (s.player.coin >= 2) s.player.coin -= 2; else s.station.logbook -= 8;
    s.station.supplies += 3; const oilBoost = s.station.oil <= 5 ? 2 : 1; s.station.oil += oilBoost; s.player.hunger -= 10; s.relationships.jo.bond += 4; s.player.loneliness -= 4;
    addLog(s, `Traded with Jo for stew, lamp rags, ${oilBoost} oil tin${oilBoost === 1 ? '' : 's'}, and market talk.`);
    return advanceTime(s, 2) + `\nJo wraps the parcel tight, including ${oilBoost} oil tin${oilBoost === 1 ? '' : 's'}, and tells you who is angry at the sea today.`;
  }
  if (cmd === 'ask elska') {
    if (s.time.hour < 12 || s.time.hour > 20) return 'Elska answers only in the long afternoon.';
    if (s.player.morale < 30) return 'You cannot make yourself ask about the sealed room today.';
    s.player.energy -= 1; s.player.morale -= 2; s.town.mystery += 5; s.relationships.elska.bond += 3; s.flags.metArchivist = true; if (s.goals.sealedRoom.accepted) s.goals.sealedRoom.progress.elskaTalks += 1;
    addLog(s, 'Asked Elska about prior keepers and the sealed service room.');
    const eventText = advanceTime(s, 2); const done = maybeCompleteGoals(s); return eventText + '\nElska says every station trains its keeper, and some train back.' + (done.length ? '\n' + done.join('\n') : '');
  }
  if (cmd === 'sleep') {
    ensureCondition(s);
    const lowHealth = s.player.health < 60 || s.player.strain > 55 || s.condition.sleepDebt > 1;
    s.player.energy = Math.min(s.player.maxEnergy, s.player.energy + 6);
    s.player.strain -= lowHealth ? 20 : 14;
    s.player.health += lowHealth ? 14 : 5;
    s.condition.chill -= 12;
    s.condition.handPain -= lowHealth ? 6 : 2;
    s.condition.sleepDebt = Math.max(0, s.condition.sleepDebt - (lowHealth ? 2 : 1));
    addLog(s, lowHealth ? 'Took a full recovery sleep instead of treating rest as a token pause.' : 'Slept between checks and let the aches settle.');
    return advanceTime(s, 6) + (lowHealth ? '\nYou wake after a real recovery sleep: health, strain, and sleep debt have real room again.' : '\nYou wake with the station still needing you, but your body has a little margin.');
  }
  if (cmd === 'reset') { Object.assign(s, freshState()); return 'State reset.'; }
  if (cmd === 'save') { saveBrowser(s); return 'Saved to browser localStorage.'; }
  return 'Unknown command. Type help.';
}


function saveBrowser(s) { if (typeof localStorage !== 'undefined') localStorage.setItem(SAVE_KEY, JSON.stringify(s)); }
function normalizeLoadedState(s) {
  const base = freshState();
  s.meta = { ...base.meta, ...(s.meta || {}), version: 'public-edition', footer: LOOP_FOOTER };
  ensurePlanning(s);
  ensureReview(s);
  ensureStabilization(s);
  ensureWatchCycle(s);
  ensureStressTest(s);
  if (!s.goals) s.goals = base.goals;
  if (!s.relationships) s.relationships = base.relationships;
  if (!s.log) s.log = base.log;
  ensureSchedule(s);
  ensureCalendar(s);
  ensureCommunity(s);
  ensureCondition(s);
  ensureMail(s);
  ensurePantry(s);
  ensureMysteryRoom(s);
  ensureCoast(s);
  ensureWorkshop(s);
  ensureCharts(s);
  ensureVisitors(s);
  ensureWildlife(s);
  ensureGarden(s);
  ensureApiary(s);
  updateCalendar(s);
  clampState(s);
  return s;
}
function loadBrowser() {
  if (typeof localStorage === 'undefined') return freshState();
  const raw = localStorage.getItem(SAVE_KEY) || LEGACY_SAVE_KEYS.map(k => localStorage.getItem(k)).find(Boolean);
  return raw ? normalizeLoadedState(JSON.parse(raw)) : freshState();
}

const QUICK_ACTIONS = [
  ['status', 'Status'], ['audit', 'Audit'], ['pressure map', 'Pressure map'], ['relief ledger', 'Relief ledger'], ['week stress', 'Week stress'], ['outlook', 'Outlook'], ['keep watch', 'Preview watch'], ['commit watch', 'Commit watch'], ['next step', 'Next step'], ['daily plan', 'Daily plan'], ['focus', 'Focus'], ['stabilize', 'Stabilize'], ['forecast', 'Forecast'], ['triage', 'Triage'], ['review', 'Review'], ['life balance', 'Life balance'], ['take shore break', 'Shore break'], ['milestones', 'Milestones'], ['board', 'Board'], ['calendar', 'Calendar'], ['condition', 'Condition'], ['pantry', 'Pantry'], ['garden', 'Garden'], ['water garden', 'Water'], ['plant beans', 'Plant'], ['compost scraps', 'Compost'], ['harvest garden', 'Harvest'], ['apiary', 'Apiary'], ['build hive', 'Build hive'], ['tend hive', 'Tend hive'], ['harvest honey', 'Honey'], ['coast', 'Coast'], ['workshop', 'Workshop'], ['charts', 'Charts'], ['visitors', 'Visitors'], ['wildlife', 'Wildlife'], ['mystery', 'Mystery'], ['mail', 'Mail'], ['check tides', 'Tides'], ['plan day', 'Plan'], ['goals', 'Goals'], ['trim lamp', 'Trim lamp'], ['ration oil', 'Ration oil'], ['clean glass', 'Clean glass'], ['forage tidepools', 'Forage'], ['harvest kelp', 'Kelp'], ['mend nets', 'Nets'],
  ['build workbench', 'Workbench'], ['upgrade lens rig', 'Lens rig'], ['build rain barrel', 'Rain barrel'],
  ['mark reef', 'Mark reef'], ['plot harbor route', 'Plot route'], ['publish pilot notes', 'Publish notes'],
  ['host inspector', 'Inspect'], ['guide visitors', 'Guide visitors'], ['copy guest notes', 'Copy notes'], ['close station', 'Close station'],
  ['wildlife', 'Wildlife'], ['feed gulls', 'Feed gulls'], ['rescue petrel', 'Rescue petrel'], ['clean nests', 'Clean nests'], ['set humane deterrent', 'Deterrent'],
  ['answer signal', 'Answer signal'], ['log weather', 'Log weather'], ['order supplies', 'Order supplies'], ['work odd jobs', 'Odd jobs'], ['prepare festival lanterns', 'Prep festival'], ['attend festival', 'Attend festival'], ['brew tonic', 'Brew tonic'], ['tend hands', 'Tend hands'], ['write mara', 'Write Mara'], ['write jo', 'Write Jo'], ['write elska', 'Write Elska'], ['fulfill favor', 'Fulfill favor'], ['cook meal', 'Cook meal'], ['preserve rations', 'Preserve'], ['share meal', 'Share meal'], ['inspect service room', 'Inspect room'], ['ward door', 'Ward door'], ['study clue', 'Study clue'], ['visit town', 'Visit town'],
  ['talk mara', 'Talk Mara'], ['trade jo', 'Trade Jo'], ['ask elska', 'Ask Elska'], ['eat', 'Eat'], ['sleep', 'Sleep']
];
function meter(label, value, max = 100) {
  const pct = clamp((Number(value) / max) * 100, 0, 100);
  return `<label>${label}<meter min="0" max="100" value="${pct}"></meter><span>${Math.round(Number(value))}</span></label>`;
}
function renderDashboard(s) {
  const panel = document.getElementById('dashboard');
  if (!panel) return;
  panel.innerHTML = `
    <section><h2>Keeper</h2>${meter('Energy', s.player.energy, s.player.maxEnergy)}${meter('Health', s.player.health)}${meter('Strain', s.player.strain)}${meter('Hunger', s.player.hunger)}${meter('Morale', s.player.morale)}${meter('Loneliness', s.player.loneliness)}</section>
    <section><h2>Station</h2>${meter('Lamp', s.station.lamp)}${meter('Glass', s.station.glass)}${meter('Oil', s.station.oil, 20)}${meter('Medicine', s.station.medicine, 10)}${meter('Signal', s.station.signalClarity)}${meter('Salt', s.station.saltDamage)}</section>
    <section><h2>Town</h2>${meter('Trust', s.town.trust)}${meter('Safety', s.town.harborSafety)}${meter('Mystery', s.town.mystery)}${meter('Dread', s.town.dread)}</section>
    <section><h2>Pressure Map</h2><p>${pressureFindings(s).slice(0, 3).map(f => `${f.label} ${f.score}: ${f.action}`).join('<br>') || 'No acute cross-system pressure.'}</p><p>${pressureFindings(s).length ? `Cluster command: pressure map; coverage: relief ledger; stress: week stress; forecast: outlook; preview: keep watch; commit: commit watch` : 'No cluster pressure.'}</p></section>
    <section><h2>Milestones</h2><p>${goalMilestoneAdvice(s).slice(0, 3).map(g => `${g.title}: ${g.next}`).join('<br>') || 'All current arcs complete.'}</p></section>
    <section><h2>Plan</h2><p>${buildDailyPlan(s).ordered.map((a, i) => `${i + 1}. ${a.cmd}`).join('<br>') || suggestRoute(s)}</p><p>Focus: ${ensurePlanning(s).completed.length}/${ensurePlanning(s).focus.length}${s.planning.lastCompleted ? `; last ${s.planning.lastCompleted}` : ''}</p><p>Review: ${ensureReview(s).lastVerdict}${s.review.lastAt ? ` (${s.review.lastAt})` : ''}</p><p>Stabilize: ${ensureStabilization(s).lastAt ? `${s.stabilization.lastBefore} → ${s.stabilization.lastAfter}` : 'not run'}</p><p>Watch cycle: ${ensureWatchCycle(s).lastAt ? s.watchCycle.lastSummary : 'not run'}</p><p>Week stress: ${ensureStressTest(s).lastAt ? s.stressTest.lastSummary : 'not run'}</p><p>Triage: ${pressureFindings(s)[0] ? `${pressureFindings(s)[0].label} ${pressureFindings(s)[0].score}` : 'steady'}; try ${buildDailyPlan(s).ordered[0] ? buildDailyPlan(s).ordered[0].cmd : 'journal'}</p><p>Next preview: ${buildDailyPlan(s).ordered[0] ? previewCommandEffect(s, buildDailyPlan(s).ordered[0].cmd) : 'none'}</p><p>Life balance: ${pressureFindings(s)[0] && pressureFindings(s)[0].score >= 88 ? 'urgent duty first' : (commandIsCurrentlyUseful(s, 'take shore break') ? 'shore break currently useful' : 'type life balance for non-duty choices')}</p><p>${ensureSchedule(s).supplyDeliveryDay ? `Delivery day ${s.schedule.supplyDeliveryDay}: ${s.schedule.supplyDeliveryAmount} supplies` : 'No delivery pending.'}</p><p>Oil ration: ${s.schedule.oilRationUntilDay >= s.time.day ? `through day ${s.schedule.oilRationUntilDay} (quality ${s.schedule.oilRationQuality})` : 'not active'}</p></section>
    <section><h2>Condition</h2><p>${healthRisk(s)}</p><p>${healthAdvice(s)}</p></section>
    <section><h2>Calendar</h2><p>${s.time.weekday}; tide ${ensureCalendar(s).tide}</p><p>Market day ${s.calendar.marketDay}; bell festival day ${s.calendar.nextFestivalDay}</p><p>Festival prep ${ensureCommunity(s).festivalPrep}/3; attended ${s.community.festivalAttended ? 'yes' : 'no'}</p></section>
    <section><h2>Mail</h2><p>${ensureMail(s).inbox.length} inbox; ${s.mail.outgoing.length} outgoing; ${s.mail.favors.length} favors</p><p>${s.mail.favors[0] ? s.mail.favors[0].label : 'No open favor.'}</p></section>
    <section><h2>Pantry</h2><p>Dry ${ensurePantry(s).dryGoods}; fresh ${s.pantry.freshFood}; preserved ${s.pantry.preservedMeals}</p><p>${pantryAdvice(s)}</p></section>
    <section><h2>Garden</h2><p>Beds ${ensureGarden(s).beds}; moisture ${s.garden.moisture}; seedlings ${s.garden.seedlings}; harvest ${s.garden.harvestReady}; soil ${s.garden.soilHealth}</p><p>${gardenAdvice(s)}</p></section>
    <section><h2>Apiary</h2><p>Hives ${ensureApiary(s).hives}; health ${s.apiary.beeHealth}; nectar ${s.apiary.nectar}; honey ${s.apiary.honey}; swarm ${s.apiary.swarmRisk}</p><p>${apiaryAdvice(s)}</p></section>
    <section><h2>Coast</h2><p>Food ${ensureCoast(s).tidepoolFood}; fiber ${s.coast.kelpFiber}; nets ${s.coast.netCondition}; reef ${s.coast.reefKnowledge}</p><p>${coastAdvice(s)}</p></section>
    <section><h2>Workshop</h2><p>Bench ${ensureWorkshop(s).bench}/2; lens ${s.workshop.lensRig}/3; barrel ${s.workshop.rainBarrel}/2</p><p>${workshopAdvice(s)}</p></section>
    <section><h2>Charts</h2><p>Reefs ${ensureCharts(s).reefMarks}; route ${s.charts.routeSafety}; notes ${s.charts.pilotNotes}; published ${s.charts.published ? 'yes' : 'no'}</p><p>${chartAdvice(s)}</p></section>
    <section><h2>Visitors</h2><p>Inspect day ${ensureVisitors(s).inspectionDueDay}; trust ${s.visitors.inspectorTrust}; goodwill ${s.visitors.touristGoodwill}; fatigue ${s.visitors.guestFatigue}</p><p>${visitorsAdvice(s)}</p></section>
    <section><h2>Wildlife</h2><p>Gulls ${ensureWildlife(s).gullTrust}; petrels ${s.wildlife.injuredPetrels}; mess ${s.wildlife.nestMess}; warnings ${s.wildlife.featherWarnings}</p><p>${wildlifeAdvice(s)}</p></section>
    <section><h2>Mystery</h2><p>Seal ${ensureMysteryRoom(s).seal}; clues ${s.mysteryRoom.clues}; knocks ${s.mysteryRoom.knocks}</p><p>${mysteryAdvice(s)}</p></section>
  `;
}
function renderActionButtons(runCommand) {
  const actions = document.getElementById('actions');
  if (!actions) return;
  actions.innerHTML = '';
  for (const [cmd, label] of QUICK_ACTIONS) {
    const button = document.createElement('button');
    button.type = 'button'; button.textContent = label; button.dataset.command = cmd;
    button.addEventListener('click', () => runCommand(cmd));
    actions.appendChild(button);
  }
}
function wireBrowser() {
  const state = loadBrowser();
  const out = document.getElementById('output');
  const input = document.getElementById('command');
  function print(label, text) { out.textContent += `\n> ${label}\n${text}\n`; out.scrollTop = out.scrollHeight; renderDashboard(state); }
  function runCommand(raw) { const cmdText = (raw || input.value || 'status').trim(); const text = command(state, cmdText); saveBrowser(state); print(cmdText, text); input.value = ''; input.focus(); }
  out.textContent = 'Lighthouse Keeper Life Sim\nClick an action or type help for all commands. Your watch saves in this browser.\n\n' + summary(state) + '\n';
  renderDashboard(state); renderActionButtons(runCommand);
  document.getElementById('run').onclick = () => runCommand(input.value);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') runCommand(input.value); });
}

function testTranscript() {
  const s = freshState();
  const steps = ['status', 'audit', 'pressure map', 'relief ledger', 'week stress', 'outlook', 'keep watch', 'next step', 'daily plan', 'focus', 'stabilize', 'forecast', 'triage', 'review', 'life balance', 'take shore break', 'milestones', 'board', 'calendar', 'condition', 'pantry', 'garden', 'apiary', 'coast', 'workshop', 'charts', 'visitors', 'wildlife', 'mystery', 'mail', 'check tides', 'plan day', 'goals', 'accept charter', 'accept hinge', 'clean glass', 'trim lamp', 'ration oil', 'answer signal', 'log weather'];
  const lines = steps.map(step => `> ${step}\n${command(s, step)}`);
  s.time.day = 3; s.time.hour = 10; s.time.weekday = 'Marketday'; s.player.energy = 8; updateWeather(s); updateCalendar(s);
  lines.push('# Scenario jump for festival prep: Day 3 10:00, two days before the bell festival.');
  for (const step of ['prepare festival lanterns', 'prepare festival lanterns', 'condition', 'brew tonic']) lines.push(`> ${step}\n${command(s, step)}`);
  s.player.energy = 3; s.condition.handPain = 38; s.player.strain = 57;
  lines.push('# Scenario nudge for hand care: energy restored to prove the tend-hands command path.');
  for (const step of ['tend hands', 'write mara', 'sleep', 'sleep', 'mail', 'fulfill favor']) lines.push(`> ${step}\n${command(s, step)}`);
  s.time.hour = 10; s.player.energy = 6; s.station.supplies = Math.max(s.station.supplies, 3);
  lines.push('# Scenario nudge for daytime correspondence: Day 4 10:00 with paper and energy restored.');
  for (const step of ['write jo', 'write elska', 'mail']) lines.push(`> ${step}\n${command(s, step)}`);
  s.time.day = 4; s.time.hour = 7; s.time.weekday = 'Fogday'; s.player.energy = 8; updateWeather(s); updateCalendar(s); s.weather.wind = 18; s.weather.visibility = 72;
  lines.push('# Scenario jump for coast work: Day 4 07:00, low reef exposed and wind safe.');
  s.player.morale = 32; s.player.loneliness = 62; s.player.strain = 50; s.flags.pendingSignal = false; s.station.signalClarity = 70;
  lines.push('# Scenario nudge for shore-break consequence: low morale/loneliness with no acute signal crisis.');
  lines.push(`> take shore break\n${command(s, 'take shore break')}`);
  for (const step of ['coast', 'forage tidepools', 'harvest kelp', 'workshop', 'charts']) lines.push(`> ${step}\n${command(s, step)}`);
  s.player.energy = 9; s.station.supplies = 8; ensureCoast(s).kelpFiber = 6;
  lines.push('# Scenario nudge for net repair and workshop upgrades: energy, supplies, and kelp fiber restored.');
  for (const step of ['mend nets', 'build workbench']) lines.push(`> ${step}\n${command(s, step)}`);
  s.player.energy = 6; s.station.supplies = Math.max(s.station.supplies, 5);
  s.station.logbook = Math.max(s.station.logbook, 18); ensureCoast(s).reefKnowledge = Math.max(ensureCoast(s).reefKnowledge, 8); s.relationships.mara.bond = Math.max(s.relationships.mara.bond, 10);
  lines.push('# Scenario nudge for harbor charts: logbook, reef knowledge, and Mara bond restored.');
  for (const step of ['mark reef', 'mark reef', 'plot harbor route', 'publish pilot notes', 'charts']) lines.push(`> ${step}\n${command(s, step)}`);
  s.player.energy = 9; s.station.supplies = Math.max(s.station.supplies, 5); s.station.logbook = Math.max(s.station.logbook, 12); s.station.signalClarity = Math.max(s.station.signalClarity, 70); s.town.harborSafety = Math.max(s.town.harborSafety, 60); ensurePantry(s).preservedMeals = Math.max(ensurePantry(s).preservedMeals, 2); s.time.day = Math.max(s.time.day, ensureVisitors(s).inspectionDueDay); s.time.hour = 10;
  lines.push('# Scenario nudge for visitor inspection: day, evidence, food, and beam quality prepared.');
  for (const step of ['visitors', 'host inspector', 'guide visitors']) lines.push(`> ${step}\n${command(s, step)}`);
  s.player.energy = 5; ensurePantry(s).preservedMeals = Math.max(ensurePantry(s).preservedMeals, 1);
  for (const step of ['guide visitors', 'copy guest notes', 'close station', 'visitors']) lines.push(`> ${step}\n${command(s, step)}`);
  s.player.energy = 6; s.station.supplies = Math.max(s.station.supplies, 5);
  s.player.energy = 8; s.station.medicine = Math.max(s.station.medicine, 2); ensurePantry(s).freshFood = Math.max(ensurePantry(s).freshFood, 1); ensureCoast(s).kelpFiber = Math.max(ensureCoast(s).kelpFiber, 2); s.station.supplies = Math.max(s.station.supplies, 4); ensureWildlife(s).nestMess = Math.max(ensureWildlife(s).nestMess, 34); s.time.hour = 11;
  lines.push('# Scenario nudge for wildlife care: daylight, medicine, food, fiber, supplies, and gallery mess prepared.');
  for (const step of ['wildlife', 'rescue petrel', 'feed gulls', 'set humane deterrent']) lines.push(`> ${step}\n${command(s, step)}`);
  s.player.energy = Math.max(s.player.energy, 3);
  for (const step of ['clean nests', 'wildlife']) lines.push(`> ${step}\n${command(s, step)}`);
  s.player.energy = 8; s.station.supplies = Math.max(s.station.supplies, 5); ensureGarden(s).moisture = 18; ensureGarden(s).seedlings = 1; ensureGarden(s).harvestReady = 1; ensureGarden(s).soilHealth = 44; s.time.hour = 15;
  lines.push('# Scenario nudge for kitchen garden: dry bed, spare supplies, one ready harvest, and daylight prepared.');
  for (const step of ['garden', 'water garden', 'plant beans', 'compost scraps']) lines.push(`> ${step}\n${command(s, step)}`);
  s.player.energy = Math.max(s.player.energy, 2);
  for (const step of ['harvest garden', 'garden']) lines.push(`> ${step}\n${command(s, step)}`);
  s.player.energy = 9; s.station.supplies = Math.max(s.station.supplies, 6); ensureCoast(s).kelpFiber = Math.max(ensureCoast(s).kelpFiber, 4); ensureWorkshop(s).bench = Math.max(ensureWorkshop(s).bench, 1); ensureGarden(s).moisture = 48; ensureGarden(s).seedlings = 3; ensureGarden(s).soilHealth = 48; s.weather.wind = 18; s.time.hour = 10;
  lines.push('# Scenario nudge for apiary: workbench, kelp fiber, supplies, flowers, and calm daylight prepared.');
  for (const step of ['apiary', 'build hive', 'tend hive']) lines.push(`> ${step}\n${command(s, step)}`);
  ensureApiary(s).nectar = 7; s.time.hour = 8; s.player.energy = 5;
  lines.push('# Scenario nudge for honey harvest: nectar matured to prove jar and pantry path.');
  command(s, 'sleep');
  s.player.energy = 5; s.time.hour = 9; ensureApiary(s).honey = Math.max(ensureApiary(s).honey, 1);
  for (const step of ['harvest honey', 'apiary']) lines.push(`> ${step}\n${command(s, step)}`);
  s.flags.pendingSignal = true; s.station.signalClarity = 22; s.station.oil = 2; s.player.hunger = 64; s.player.health = 49; s.player.strain = 66; ensureApiary(s).swarmRisk = 72; ensureGarden(s).moisture = 14; s.time.hour = 16;
  lines.push('# Scenario nudge for after-action review: beam, keeper body, garden, apiary, and stores all under pressure.');
  for (const step of ['audit', 'pressure map', 'relief ledger', 'life balance', 'take shore break', 'week stress', 'outlook', 'keep watch', 'daily plan', 'focus', 'ration oil', 'stabilize', 'forecast', 'triage', 'review', 'board']) lines.push(`> ${step}\n${command(s, step)}`);
  s.player.energy = 6; s.station.supplies = Math.max(s.station.supplies, 5);
  lines.push('# Scenario nudge for lens rig: energy and supplies restored after chart publication.');
  lines.push(`> upgrade lens rig\n${command(s, 'upgrade lens rig')}`);
  s.player.energy = 5; s.station.supplies = Math.max(s.station.supplies, 2); ensureCoast(s).kelpFiber = Math.max(ensureCoast(s).kelpFiber, 2);
  lines.push('# Scenario nudge for rain barrel: energy and kelp fiber restored after lens alignment.');
  for (const step of ['build rain barrel', 'workshop', 'pantry']) lines.push(`> ${step}\n${command(s, step)}`);
  s.time.day = 5; s.time.hour = 18; s.time.weekday = 'Bellday'; s.player.energy = 8; updateWeather(s); updateCalendar(s); deliverMail(s); s.flags.pendingSignal = false;
  lines.push('# Scenario jump for festival attendance: Day 5 18:00, station signal clear.');
  for (const step of ['mail', 'pantry', 'cook meal', 'preserve rations', 'share meal', 'coast', 'mystery', 'inspect service room', 'ward door', 'study clue', 'attend festival', 'board', 'journal']) lines.push(`> ${step}\n${command(s, step)}`);
  return lines.join('\n\n') + `\n\n# Footer: ${LOOP_FOOTER}`;
}

if (typeof module !== 'undefined') module.exports = { freshState, command, summary, testTranscript, advanceTime, normalizeLoadedState };
if (typeof window !== 'undefined') window.addEventListener('DOMContentLoaded', wireBrowser);
if (typeof process !== 'undefined' && process.argv.includes('--test')) console.log(testTranscript());
