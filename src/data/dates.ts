/** Days as 'YYYY-MM-DD' in the phone's own time zone, so they sort and compare as text. */
export type DateKey = string;

/** Monday is 0. */
export const WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const two = (n: number) => String(n).padStart(2, '0');

export const keyOf = (d: Date): DateKey =>
  `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;

const parts = (key: DateKey) => key.split('-').map(Number);

export function addDays(key: DateKey, days: number): DateKey {
  const [y, m, d] = parts(key);
  // Noon, so a clock change cannot move it to another day.
  return keyOf(new Date(y, m - 1, d + days, 12));
}

/** 0 is Monday. */
export function weekdayOf(key: DateKey): number {
  const [y, m, d] = parts(key);
  return (new Date(y, m - 1, d, 12).getDay() + 6) % 7;
}

export const dayNumber = (key: DateKey): number => parts(key)[2];

export const daysBetween = (from: DateKey, to: DateKey): DateKey[] => {
  const all: DateKey[] = [];
  for (let day = from; day <= to; day = addDays(day, 1)) {
    all.push(day);
  }
  return all;
};

export const weekOf = (key: DateKey): DateKey[] => {
  const monday = addDays(key, -weekdayOf(key));
  return daysBetween(monday, addDays(monday, 6));
};

/** 'YYYY-MM', moved by a number of months. */
export function addMonths(month: string, by: number): string {
  const [y, m] = parts(month);
  return keyOf(new Date(y, m - 1 + by, 1, 12)).slice(0, 7);
}

/** Every day of a month in whole weeks; null outside the month. */
export function monthWeeks(month: string): (DateKey | null)[][] {
  const first = `${month}-01`;
  const last = addDays(`${addMonths(month, 1)}-01`, -1);
  const cells: (DateKey | null)[] = [
    ...Array<null>(weekdayOf(first)).fill(null),
    ...daysBetween(first, last),
  ];
  while (cells.length % 7 > 0) {
    cells.push(null);
  }
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

export function monthName(month: string): string {
  const [y, m] = parts(month);
  return `${MONTHS[m - 1]} ${y}`;
}

/** "Wednesday 30 December". */
export function longDate(key: DateKey): string {
  const [, m, d] = parts(key);
  return `${WEEKDAYS[weekdayOf(key)]} ${d} ${MONTHS[m - 1]}`;
}

/** "Today", "Tomorrow", a weekday within the next six days, or the long date. */
export function dayName(key: DateKey, today: DateKey): string {
  if (key === today) {
    return 'Today';
  }
  if (key === addDays(today, 1)) {
    return 'Tomorrow';
  }
  return key > today && key < addDays(today, 7) ? WEEKDAYS[weekdayOf(key)] : longDate(key);
}

/** "Mon, Wed and Fri", or "every day". */
export function listDays(days: number[]): string {
  if (days.length === 7) {
    return 'Every day';
  }
  const names = [...days].sort((a, b) => a - b).map(d => WEEKDAYS[d].slice(0, 3));
  return names.length < 2
    ? names.join('')
    : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** Minutes after midnight as the phone writes times: "6:00 PM" or "18:00". */
export const timeText = (minutes: number): string =>
  new Date(2026, 0, 1, Math.floor(minutes / 60), minutes % 60).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
