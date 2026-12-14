import { create } from 'zustand';
import { DEFAULT_MY_GYM, LEGACY_DEFAULT_MY_GYM, sameMyGym, type MyGymPreset } from '@/domain/myGym';
import type { WeightUnit } from '@/domain/units';
import { getJson, kv, setJson } from './kv';

export type ThemePreference = 'system' | 'dark' | 'light';

export type Settings = {
  unit: WeightUnit;
  /** Default rest between sets, in seconds. */
  restDefaultSec: number;
  /** Sets given to an exercise when it's added to a routine or workout. */
  defaultSets: number;
  /** Reps per set given to an exercise when it's added to a routine or workout. */
  defaultReps: number;
  theme: ThemePreference;
  /** 'system' follows the device language. */
  language: string;
  myGym: MyGymPreset;
  /** Used by the plate loader (Phase 5). */
  barWeightKg: number;
  /** Plates available per side, in kg (Phase 5). */
  plateInventoryKg: number[];
};

export const DEFAULT_SETTINGS: Settings = {
  unit: 'kg',
  restDefaultSec: 90,
  defaultSets: 3,
  defaultReps: 10,
  theme: 'dark',
  language: 'system',
  myGym: DEFAULT_MY_GYM,
  barWeightKg: 20,
  plateInventoryKg: [25, 20, 15, 10, 5, 2.5, 1.25],
};

const KEY = 'settings.v1';
const DEFAULTS_CLEARED = 'settings.oldDefaultsCleared';

function load(): Settings {
  const stored = getJson<Partial<Settings>>(KEY, {});
  // Earlier builds turned My gym on by default (dumbbell and bench, no floor work). Drop that
  // preset once if it was never changed, so existing installs show every exercise too.
  if (!kv.getBoolean(DEFAULTS_CLEARED)) {
    if (
      stored.myGym &&
      sameMyGym({ ...LEGACY_DEFAULT_MY_GYM, ...stored.myGym }, LEGACY_DEFAULT_MY_GYM)
    ) {
      delete stored.myGym;
      setJson(KEY, stored);
    }
    kv.set(DEFAULTS_CLEARED, true);
  }
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    myGym: { ...DEFAULT_SETTINGS.myGym, ...(stored.myGym ?? {}) },
  };
}

type SettingsStore = Settings & {
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
};

export const useSettings = create<SettingsStore>(set => ({
  ...load(),
  update: patch =>
    set(state => {
      const next = { ...state, ...patch };
      const { update: _u, reset: _r, ...persisted } = next;
      setJson(KEY, persisted);
      return next;
    }),
  reset: () => {
    setJson(KEY, DEFAULT_SETTINGS);
    set({ ...DEFAULT_SETTINGS });
  },
}));

/** Non-hook access for repositories and services. */
export const getSettings = (): Settings => useSettings.getState();
