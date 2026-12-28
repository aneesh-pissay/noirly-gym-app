import React from 'react';
import { act, render, screen } from '@testing-library/react-native';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n';
import { AccessibilityInfo } from 'react-native';
import { ExerciseArt } from '../ExerciseArt';

jest.mock('react-native-video', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: (props: object) => <View {...props} testID="video-player" />,
    ViewType: { TEXTURE: 0 },
  };
});

const base = { customMediaUri: null, customMediaType: null };

async function show(slug: string, name: string, active = true) {
  await render(
    <I18nextProvider i18n={i18n}>
      <ExerciseArt exercise={{ ...base, slug, name }} active={active} />
    </I18nextProvider>,
  );
}

describe('ExerciseArt', () => {
  it('draws the Noirly Gym figure for a list exercise with no picture', async () => {
    await show('dumbbell-tate-press', 'Dumbbell Tate Press');
    expect(screen.getByTestId('figure-art')).toBeTruthy();
  });

  it('keeps the plain placeholder for an exercise outside the list', async () => {
    await show('my-cable-move', 'My Cable Move');
    expect(screen.queryByTestId('figure-art')).toBeNull();
    expect(screen.getByLabelText(i18n.t('art.none'))).toBeTruthy();
  });

  it('plays the 3D video for an exercise that has one', async () => {
    await show('dumbbell-squat', 'Dumbbell Squat');
    expect(screen.getByTestId('video-art')).toBeTruthy();
    expect(screen.getByTestId('video-player')).toBeTruthy();
  });

  it('shows only the still in lists, so no video player is created per row', async () => {
    await show('dumbbell-squat', 'Dumbbell Squat', false);
    expect(screen.getByTestId('video-art')).toBeTruthy();
    expect(screen.queryByTestId('video-player')).toBeNull();
  });

  it('falls back to the still when the video cannot play', async () => {
    await show('dumbbell-squat', 'Dumbbell Squat');
    await act(async () => screen.getByTestId('video-player').props.onError());
    expect(screen.queryByTestId('video-player')).toBeNull();
    expect(screen.getByTestId('video-art')).toBeTruthy();
  });

  it('shows only the still when the phone asks for reduced motion', async () => {
    const spy = jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    await show('dumbbell-squat', 'Dumbbell Squat');
    expect(screen.queryByTestId('video-player')).toBeNull();
    spy.mockRestore();
  });
});
