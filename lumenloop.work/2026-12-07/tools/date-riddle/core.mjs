const MONTHS = new Map([
  ['jan',1],['january',1],['feb',2],['february',2],['mar',3],['march',3],
  ['apr',4],['april',4],['may',5],['jun',6],['june',6],['jul',7],['july',7],
  ['aug',8],['august',8],['sep',9],['sept',9],['september',9],['oct',10],
  ['october',10],['nov',11],['november',11],['dec',12],['december',12]
]);

export function inspectDate(input) {
  const source = String(input ?? '').trim();
  if (!source) return { source, readings: [], warnings: ['Enter a calendar date to inspect.'] };
  const warnings = [], candidates = [];
  const numeric = source.match(/^(\d{1,4})([/.\-])(\d{1,2})\2(\d{1,4})$/);
  if (numeric) {
    const a=+numeric[1], b=+numeric[3], c=+numeric[4];
    if (numeric[1].length === 4) add(candidates, a, b, c, 'year-month-day');
    else {
      const year = expandYear(c, numeric[4].length, warnings);
      add(candidates, year, b, a, 'day-month-year');
      add(candidates, year, a, b, 'month-day-year');
    }
  } else {
    const timestamp = source.match(/^\d{4}-\d{2}-\d{2}(?:[Tt]|\s+)\d{2}:\d{2}/);
    if (timestamp) {
      warnings.push('This looks like a timestamp, not just a calendar date. Date Riddle will not discard the time or offset because changing time zones can change the date; inspect the date portion separately only if that is what you mean.');
      return { source, readings: [], warnings };
    }
    const named = source.match(/^(?:(\d{1,2})\s+([A-Za-z]+)|([A-Za-z]+)\s+(\d{1,2})),?\s+(\d{2}|\d{4})$/);
    if (named) {
      const monthWord=(named[2]||named[3]).toLowerCase(), month=MONTHS.get(monthWord);
      const day=+(named[1]||named[4]), year=expandYear(+named[5],named[5].length,warnings);
      if (!month) warnings.push(`“${monthWord}” is not a recognised English month name.`);
      else add(candidates,year,month,day,'named month');
    } else warnings.push('Shape not recognised. Try 04/05/2026, 2026-05-04, or 4 May 2026.');
  }
  const readings = unique(candidates).map(x => ({...x, iso: `${pad(x.year,4)}-${pad(x.month)}-${pad(x.day)}`}));
  if (candidates.length && !readings.length) warnings.push('The numbers fit a date shape, but no reading is a real calendar date.');
  if (readings.length > 1) warnings.push('This date is genuinely ambiguous: day-first and month-first readers can disagree.');
  if (readings.length === 1 && candidates.length > 1) warnings.push('Only one ordering is calendar-valid; software may still reject or reinterpret the original notation.');
  return { source, readings, warnings: [...new Set(warnings)] };
}

function add(out,year,month,day,convention){ out.push({year,month,day,convention,valid: valid(year,month,day)}); }
function valid(y,m,d){
  if(!Number.isInteger(y)||y<1||y>9999||m<1||m>12||d<1)return false;
  const leap=y%4===0&&(y%100!==0||y%400===0);
  return d <= [31,leap?29:28,31,30,31,30,31,31,30,31,30,31][m-1];
}
function unique(xs){ const seen=new Set(); return xs.filter(x=>x.valid&&!seen.has(`${x.year}-${x.month}-${x.day}`)&&seen.add(`${x.year}-${x.month}-${x.day}`)); }
function expandYear(y,len,warnings){ if(len===2){ warnings.push('A two-digit year needs a century policy; this preview uses 2000–2099 only as an explicit demonstration.'); return 2000+y; } return y; }
function pad(n,width=2){ return String(n).padStart(width,'0'); }
