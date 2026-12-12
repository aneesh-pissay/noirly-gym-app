import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n';
import { BodyMap, toIntensity } from '../bodymap/BodyMap';

async function renderMap(props: React.ComponentProps<typeof BodyMap>) {
  return await render(
    <I18nextProvider i18n={i18n}>
      <BodyMap {...props} />
    </I18nextProvider>,
  );
}

describe('BodyMap', () => {
  it('toggles a region when tapped', async () => {
    const onToggle = jest.fn();
    await renderMap({ selected: [], onToggle, testID: 'map' });
    await fireEvent.press(screen.getAllByLabelText('Chest')[0]);
    expect(onToggle).toHaveBeenCalledWith('chest');
  });

  it('labels every region for screen readers when it is interactive', async () => {
    await renderMap({ selected: ['quads'], onToggle: () => {} });
    expect(screen.getAllByLabelText('Quads').length).toBeGreaterThan(0);
  });
});

describe('toIntensity', () => {
  it('scales values to 0–1 and caps them', () => {
    expect(toIntensity({ chest: 10, lats: 5 })).toEqual({ chest: 1, lats: 0.5 });
    expect(toIntensity({ chest: 40 }, 20)).toEqual({ chest: 1 });
  });
});
