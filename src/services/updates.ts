import { create } from 'zustand';
import Updater from '@/specs/NativeUpdater';

const REPO = 'aneesh-pissay/noirly-gym-app';
const RELEASES = `https://api.github.com/repos/${REPO}/releases?per_page=10`;
const DOWNLOADS = `https://github.com/${REPO}/releases/download/`;
/** Coming back to the app checks again, but not more often than this. */
const CHECK_EVERY_MS = 10 * 60 * 1000;

export type Update = { build: number; url: string; sha256: string; megabytes: number };

type Asset = { name: string; size: number; digest?: string | null; browser_download_url: string };
export type Release = { tag_name: string; draft: boolean; assets: Asset[] };

/** The newest release above `current` with an APK whose fingerprint GitHub lists. */
export function newestUpdate(releases: Release[], current: number): Update | null {
  let best: Update | null = null;
  for (const release of releases) {
    const build = Number(/-build\.(\d+)$/.exec(release.tag_name)?.[1] ?? 0);
    const apk = release.assets.find(a => a.name.endsWith('.apk'));
    const sha256 = /^sha256:([0-9a-f]{64})$/.exec(apk?.digest ?? '')?.[1];
    if (release.draft || !apk || !sha256 || !apk.browser_download_url.startsWith(DOWNLOADS)) {
      continue;
    }
    if (build > (best?.build ?? current)) {
      const megabytes = Math.round(apk.size / 1e6);
      best = { build, url: apk.browser_download_url, sha256, megabytes };
    }
  }
  return best;
}

type Updates = {
  /** null where the app cannot update itself (iOS, and debug builds). */
  build: number | null;
  update: Update | null;
  checking: 'idle' | 'busy' | 'current' | 'failed';
  step: 'available' | 'downloading' | 'ready' | 'failed';
  progress: number;
  /** `byHand` checks now, however recent the last check was. */
  check: (byHand?: boolean) => Promise<void>;
  start: () => Promise<void>;
};

const native = __DEV__ && process.env.NODE_ENV !== 'test' ? null : Updater;
let lastCheck = 0;

export const useUpdates = create<Updates>((set, get) => ({
  build: native?.getConstants().build ?? null,
  update: null,
  checking: 'idle',
  step: 'available',
  progress: 0,

  check: async byHand => {
    const { build, checking, step } = get();
    const recent = Date.now() - lastCheck < CHECK_EVERY_MS;
    if (build === null || checking === 'busy' || step === 'downloading' || (recent && !byHand)) {
      return;
    }
    set({ checking: 'busy' });
    try {
      // The app's only network call. It sends nothing about the user. The time in the address keeps
      // GitHub's servers from answering with an older copy of the list.
      // eslint-disable-next-line no-restricted-globals
      const response = await fetch(`${RELEASES}&at=${Date.now()}`, {
        headers: { Accept: 'application/vnd.github+json', 'Cache-Control': 'no-cache' },
      });
      if (!response.ok) {
        throw new Error(`GitHub answered ${response.status}`);
      }
      const update = newestUpdate((await response.json()) as Release[], build);
      lastCheck = Date.now();
      if (!update) {
        native?.clear();
      }
      const same = update?.build === get().update?.build;
      set({ update, checking: 'current', step: same ? get().step : 'available' });
    } catch {
      // Offline is normal here: the app works without it, so only a check by hand says so.
      set({ checking: 'failed' });
    }
  },

  start: async () => {
    const { update, step } = get();
    if (!native || !update || step === 'downloading') {
      return;
    }
    try {
      if (step !== 'ready') {
        set({ step: 'downloading', progress: 0 });
        await native.download(update.url, update.sha256);
        set({ step: 'ready' });
      }
      await native.install();
    } catch {
      set({ step: 'failed' });
    }
  },
}));

native?.onProgress(progress => useUpdates.setState({ progress }));
