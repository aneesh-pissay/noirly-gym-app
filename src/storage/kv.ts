import { createMMKV } from 'react-native-mmkv';

/** Key-value store for settings and small flags. Persistent data lives in SQLite. */
export const kv = createMMKV({ id: 'noirly-gym' });

export function getJson<T>(key: string, fallback: T): T {
  const raw = kv.getString(key);
  if (raw === undefined) {
    return fallback;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function setJson(key: string, value: unknown): void {
  kv.set(key, JSON.stringify(value));
}
