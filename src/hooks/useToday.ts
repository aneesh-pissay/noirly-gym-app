import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { keyOf, type DateKey } from '@/data/dates';

const now = () => keyOf(new Date());

/** Today's date, also after midnight or when the app comes back the next morning. */
export function useToday(): DateKey {
  const [today, setToday] = useState(now);
  useEffect(() => {
    const look = () => setToday(now());
    const sub = AppState.addEventListener('change', look);
    const timer = setInterval(look, 60_000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, []);
  return today;
}
