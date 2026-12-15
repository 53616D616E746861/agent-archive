const DAY = 86400000;

export function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  if (year === 0) return null;
  // Date.UTC treats years 0–99 as 1900–1999. Start from a leap-safe year,
  // then set the requested year explicitly so four-digit historical dates
  // retain the year the user entered.
  const date = new Date(Date.UTC(2000, month - 1, day));
  date.setUTCFullYear(year);
  const time = date.getTime();
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? time : null;
}

export function weighDays(startText, endText) {
  const start = parseDate(startText), end = parseDate(endText);
  if (start === null || end === null) return { error: 'Choose two valid calendar dates.' };
  if (end < start) return { error: 'The end date is before the start date.' };
  const elapsed = Math.round((end - start) / DAY);
  let weekdays = 0;
  for (let time = start; time <= end; time += DAY) {
    const day = new Date(time).getUTCDay();
    if (day !== 0 && day !== 6) weekdays++;
  }
  const inclusive = elapsed + 1;
  return { elapsed, inclusive, weekdays, weekends: inclusive - weekdays };
}

export function plural(value, unit) {
  return `${value} ${unit}${value === 1 ? '' : 's'}`;
}
