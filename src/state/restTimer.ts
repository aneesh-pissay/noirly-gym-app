/**
 * Rest timer state. The end time is persisted so the timer survives the app
 * being killed; the scheduled notification covers background/locked phones.
 */
import { create } from 'zustand';
import i18n from '@/i18n';
import { cancelRestDone, scheduleRestDone } from '@/services/notifications';
import { getJson, setJson } from '@/storage/kv';

type Persisted = { endsAt: number | null; totalSec: number; sessionId: string | null };

const KEY = 'restTimer.v1';

type RestTimerState = Persisted & {
  start: (seconds: number, sessionId: string, nextLabel?: string) => void;
  adjust: (deltaSec: number) => void;
  skip: () => void;
  /** Called by the UI when the countdown reaches zero. */
  finish: () => void;
};

function persist(p: Persisted) {
  setJson(KEY, p);
}

function schedule(endsAt: number, nextLabel?: string) {
  scheduleRestDone(endsAt, {
    channelName: i18n.t('rest.channelName'),
    title: i18n.t('rest.doneTitle'),
    body: nextLabel ? i18n.t('rest.doneBodyNext', { name: nextLabel }) : i18n.t('rest.doneBody'),
  });
}

const initial = getJson<Persisted>(KEY, { endsAt: null, totalSec: 0, sessionId: null });
let lastNextLabel: string | undefined;

export const useRestTimer = create<RestTimerState>((set, get) => ({
  ...(initial.endsAt && initial.endsAt > Date.now()
    ? initial
    : { endsAt: null, totalSec: 0, sessionId: null }),
  start: (seconds, sessionId, nextLabel) => {
    const endsAt = Date.now() + seconds * 1000;
    lastNextLabel = nextLabel;
    const next = { endsAt, totalSec: seconds, sessionId };
    persist(next);
    set(next);
    schedule(endsAt, nextLabel);
  },
  adjust: deltaSec => {
    const { endsAt, totalSec, sessionId } = get();
    if (!endsAt) {
      return;
    }
    const newEnds = Math.max(Date.now() + 1000, endsAt + deltaSec * 1000);
    const next = { endsAt: newEnds, totalSec: Math.max(1, totalSec + deltaSec), sessionId };
    persist(next);
    set(next);
    schedule(newEnds, lastNextLabel);
  },
  skip: () => {
    cancelRestDone();
    const next = { endsAt: null, totalSec: 0, sessionId: null };
    persist(next);
    set(next);
  },
  finish: () => {
    const next = { endsAt: null, totalSec: 0, sessionId: null };
    persist(next);
    set(next);
  },
}));
