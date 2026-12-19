import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n';
import { ExerciseFilters, type FilterState } from '../ExerciseFilters';

function Harness({ onState }: { onState: (s: FilterState) => void }) {
  const [state, setState] = React.useState<FilterState>({
    query: '',
    regions: [],
    equipment: [],
    myGymOn: false,
  });
  onState(state);
  return (
    <ExerciseFilters
      state={state}
      setState={setState}
      equipmentOptions={['Barbell', 'Bench', 'Dumbbell']}
      resultCount={3}
    />
  );
}

describe('ExerciseFilters', () => {
  it('selects several muscle groups and pieces of equipment, then clears them', async () => {
    let latest: FilterState | undefined;
    await render(
      <I18nextProvider i18n={i18n}>
        <Harness onState={s => (latest = s)} />
      </I18nextProvider>,
    );
    await fireEvent.press(screen.getByTestId('toggle-filters'));
    await fireEvent.press(screen.getByTestId('filter-muscle-chest'));
    await fireEvent.press(screen.getByTestId('filter-muscle-back'));
    await fireEvent.press(screen.getByTestId('filter-equipment-Barbell'));
    await fireEvent.press(screen.getByTestId('filter-equipment-Bench'));
    expect(latest!.regions).toEqual(expect.arrayContaining(['chest', 'lats', 'upperBack']));
    expect(latest!.equipment).toEqual(['Barbell', 'Bench']);
    expect(screen.getByLabelText('Filters (4)')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('filter-muscle-chest'));
    expect(latest!.regions).not.toContain('chest');

    await fireEvent.press(screen.getByTestId('clear-filters'));
    expect(latest!.regions).toEqual([]);
    expect(latest!.equipment).toEqual([]);
  });
});
