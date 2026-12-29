import { useEffect, useState } from 'react';

/** Seconds left until `endsAt`. Reads the clock, so it stays right after the app was away. */
export function useSecondsLeft(endsAt: number | null, onEnd: () => void): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (endsAt === null) {
      return;
    }
    setNow(Date.now());
    const id = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= endsAt) {
        clearInterval(id);
        onEnd();
      }
    }, 250);
    return () => clearInterval(id);
  }, [endsAt, onEnd]);
  return endsAt === null ? 0 : (endsAt - now) / 1000;
}
