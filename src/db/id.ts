/** Short unique ids (time-ordered prefix + random suffix). Hermes has no crypto.randomUUID. */
let counter = 0;
export function newId(): string {
  counter = (counter + 1) % 1296;
  const time = Date.now().toString(36);
  const count = counter.toString(36).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 10).padEnd(8, '0');
  return `${time}${count}${rand}`;
}
