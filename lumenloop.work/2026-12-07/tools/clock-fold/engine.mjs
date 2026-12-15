const fields = ['year', 'month', 'day', 'hour', 'minute'];

function formatter(zone) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit',
    day: '2-digit', hour: '2-digit', minute: '2-digit'
  });
}

function partsAt(ms, zone) {
  const parts = Object.fromEntries(formatter(zone).formatToParts(ms)
    .filter(part => fields.includes(part.type)).map(part => [part.type, Number(part.value)]));
  return parts;
}

export function parseLocal(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) throw new Error('Use a complete local date and time.');
  const [, y, m, d, h, min] = match.map(Number);
  const probe = new Date(Date.UTC(y, m - 1, d, h, min));
  if (probe.getUTCFullYear() !== y || probe.getUTCMonth() !== m - 1 ||
      probe.getUTCDate() !== d || h > 23 || min > 59) throw new Error('That local date or time does not exist on the calendar.');
  return { year: y, month: m, day: d, hour: h, minute: min };
}

export function findInstants(value, zone) {
  const wanted = parseLocal(value);
  formatter(zone).format(0); // force an explicit invalid-zone error
  const naive = Date.UTC(wanted.year, wanted.month - 1, wanted.day, wanted.hour, wanted.minute);
  const matches = [];
  for (let ms = naive - 18 * 3600000; ms <= naive + 18 * 3600000; ms += 60000) {
    const got = partsAt(ms, zone);
    if (fields.every(field => got[field] === wanted[field])) matches.push(new Date(ms));
  }
  return matches;
}

export function offsetAt(date, zone) {
  const part = new Intl.DateTimeFormat('en', {timeZone: zone, timeZoneName: 'longOffset'})
    .formatToParts(date).find(item => item.type === 'timeZoneName');
  return part?.value || 'offset unavailable';
}
