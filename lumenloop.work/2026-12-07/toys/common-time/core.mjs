export function gcd(a, b) {
  a = Math.abs(Math.trunc(a)); b = Math.abs(Math.trunc(b));
  while (b) [a, b] = [b, a % b];
  return a;
}

export function lcm(values) {
  return values.reduce((n, value) => n === 0 || value === 0 ? 0 : Math.abs(n * value) / gcd(n, value), 1);
}

export function snapshot(periods, tick) {
  const cycle = lcm(periods);
  const phases = periods.map(period => ((tick % period) + period) % period);
  const position = ((tick % cycle) + cycle) % cycle;
  return {
    tick,
    phases,
    home: phases.map(phase => phase === 0),
    allHome: phases.every(phase => phase === 0),
    nextAllHome: position === 0 ? (tick === 0 ? cycle : tick) : tick + cycle - position,
  };
}

export function meetingTicks(periods, horizon = lcm(periods)) {
  const result = [];
  for (let tick = 1; tick <= horizon; tick += 1) {
    const home = periods.map(period => tick % period === 0);
    if (home.filter(Boolean).length >= 2) result.push({ tick, home });
  }
  return result;
}

export function nextMeeting(periods, afterTick) {
  const horizon = afterTick + lcm(periods);
  for (let tick = afterTick + 1; tick <= horizon; tick += 1) {
    const home = periods.map(period => tick % period === 0);
    if (home.filter(Boolean).length >= 2) return { tick, home };
  }
  return null;
}
