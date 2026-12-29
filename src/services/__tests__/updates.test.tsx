import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { BuildLine, UpdateNotice } from '@/components/UpdateNotice';
import Updater from '@/specs/NativeUpdater';
import { newestUpdate, useUpdates, type Release } from '../updates';

jest.mock('@/specs/NativeUpdater', () => ({
  __esModule: true,
  default: {
    getConstants: () => ({ build: 18 }),
    download: jest.fn(),
    install: jest.fn(),
    clear: jest.fn(),
    onProgress: jest.fn(),
  },
}));

const HASH = 'a'.repeat(64);
const release = (build: number, over: Partial<Release['assets'][0]> = {}): Release => ({
  tag_name: `v0.0.1-build.${build}`,
  draft: false,
  assets: [
    {
      name: `noirly-gym-0.0.1-build${build}.apk`,
      size: 88_000_000,
      digest: `sha256:${HASH}`,
      browser_download_url: `https://github.com/aneesh-pissay/noirly-gym-app/releases/download/v0.0.1-build.${build}/noirly-gym-0.0.1-build${build}.apk`,
      ...over,
    },
  ],
});
const answer = (releases: Release[]) => {
  globalThis.fetch = jest.fn(async () => ({ ok: true, json: async () => releases })) as never;
};

test('takes the highest build above this one, whatever the order', () => {
  expect(newestUpdate([release(9), release(20), release(19)], 18)?.build).toBe(20);
  expect(newestUpdate([release(18), release(17)], 18)).toBeNull();
});

test('leaves out anything it could not verify', () => {
  const bad = [
    release(21, { digest: null }),
    release(22, { browser_download_url: 'https://example.com/noirly-gym.apk' }),
    release(23, { name: 'notes.txt' }),
    { ...release(24), draft: true },
  ];
  expect(newestUpdate(bad, 18)).toBeNull();
});

test('offers a new build, downloads it once, and can install again', async () => {
  answer([release(19)]);
  await render(
    <>
      <UpdateNotice />
      <BuildLine />
    </>,
  );
  expect(screen.getByText('Build 19, 88 MB')).toBeTruthy();
  expect(jest.mocked(globalThis.fetch).mock.calls[0][0]).toMatch(/releases\?per_page=10&at=\d+$/);

  jest.mocked(Updater!.download).mockRejectedValueOnce(new Error('offline'));
  await act(async () => fireEvent.press(screen.getByTestId('update')));
  expect(screen.getByText('Try again')).toBeTruthy();
  expect(Updater!.install).not.toHaveBeenCalled();

  // The button stays while it downloads, shows how far it is, and cannot be pressed twice.
  let finish = () => {};
  jest.mocked(Updater!.download).mockReturnValueOnce(new Promise(done => (finish = done)));
  // Not waited for: pressing only ends when the download does.
  await act(async () => {
    fireEvent.press(screen.getByTestId('update'));
  });
  await act(async () => useUpdates.setState({ progress: 0.476 }));
  expect(screen.getByText('47%')).toBeTruthy();
  await act(async () => fireEvent.press(screen.getByTestId('update')));
  expect(Updater!.download).toHaveBeenCalledTimes(2);
  await act(async () => finish());
  expect(Updater!.install).toHaveBeenCalledTimes(1);
  await act(async () => fireEvent.press(screen.getByText('Install')));
  expect(Updater!.download).toHaveBeenCalledTimes(2);
  expect(Updater!.install).toHaveBeenCalledTimes(2);

  answer([release(18)]);
  await act(async () => fireEvent.press(screen.getByTestId('check-updates')));
  expect(screen.queryByText('Update available')).toBeNull();
  expect(screen.getByText('Build 18')).toBeTruthy();
  expect(screen.getByText('Up to date')).toBeTruthy();
  expect(useUpdates.getState().update).toBeNull();
});
