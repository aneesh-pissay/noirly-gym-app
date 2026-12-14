import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n';
import { ExerciseArt } from '../ExerciseArt';

jest.mock('react-native-video', () => 'Video');

const base = { customMediaUri: null, customMediaType: null };

async function show(slug: string, name: string) {
  await render(
    <I18nextProvider i18n={i18n}>
      <ExerciseArt exercise={{ ...base, slug, name }} />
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
});
