/** Homepage edition line and the two dates drawn on the route map. */

const MONTHS = [
  'stycznia',
  'lutego',
  'marca',
  'kwietnia',
  'maja',
  'czerwca',
  'lipca',
  'sierpnia',
  'września',
  'października',
  'listopada',
  'grudnia',
];

function parts(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  if (!match) return null;
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  return { year: match[1], month, day: match[3] };
}

/** `2027-01-04` → `04.01`. The string is used as written, so the build timezone cannot shift the day. */
export function formatRouteDay(iso) {
  const part = parts(iso);
  if (!part) return '';
  return `${part.day}.${String(part.month).padStart(2, '0')}`;
}

/** `04-10 stycznia 2027`, or both months when the run crosses a month boundary. */
export function formatEditionRange(start, finish) {
  const from = parts(start);
  const to = parts(finish);
  if (!from || !to) return '';
  if (from.year === to.year && from.month === to.month) {
    return `${from.day}-${to.day} ${MONTHS[from.month - 1]} ${from.year}`;
  }
  return `${from.day} ${MONTHS[from.month - 1]} ${from.year}-${to.day} ${MONTHS[to.month - 1]} ${to.year}`;
}

export function editionLine(slogan, start, finish) {
  const range = formatEditionRange(start, finish);
  return [slogan?.trim() ?? '', range].filter(Boolean).join(', ');
}
