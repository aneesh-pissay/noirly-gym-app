/** Calendar-day helpers in local time. Days are stored as 'YYYY-MM-DD'. */
export function toDayKey(ms: number): string {
  const d = new Date(ms);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function dayKeyToMs(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
}

export function todayKey(): string {
  return toDayKey(Date.now());
}

export function startOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getTime();
}

/**
 * Weeks for a month calendar starting Monday. Each cell is a day key or null for
 * padding before the 1st and after the last day.
 */
export function monthGrid(year: number, month: number): Array<Array<string | null>> {
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // Monday = 0
  const cells: Array<string | null> = Array(lead).fill(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(toDayKey(new Date(year, month, d).getTime()));
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

export const DAY_MS = 24 * 60 * 60 * 1000;
