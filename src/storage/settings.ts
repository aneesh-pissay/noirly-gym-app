import { create } from 'zustand';
import { getJson, setJson } from './kv';

const KEY = 'settings';

export type Look = 'system' | 'light' | 'dark';
type Values = { look: Look; vibration: boolean; warmUp: boolean };
type Settings = Values & { change: (some: Partial<Values>) => void };

export const useSettings = create<Settings>((set, get) => ({
  look: 'system',
  vibration: true,
  warmUp: true,
  ...getJson<Partial<Values>>(KEY, {}),
  change: some => {
    set(some);
    const { look, vibration, warmUp } = get();
    setJson(KEY, { look, vibration, warmUp });
  },
}));
