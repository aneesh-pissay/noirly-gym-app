import React from 'react';
import { Alert } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import App from '../../../App';
import { usePlan } from '@/storage/plan';
import { useSettings } from '@/storage/settings';

beforeEach(() => {
  jest.useFakeTimers();
  usePlan.setState({ level: null, next: {} });
});
afterEach(async () => {
  await act(async () => useSettings.getState().change({ look: 'system', warmUp: true }));
  jest.useRealTimers();
});

const press = async (el: Parameters<typeof fireEvent.press>[0]) => {
  await fireEvent.press(el);
  await act(async () => {
    jest.advanceTimersByTime(600);
  });
};

test('first run asks for a level, then opens its next workout', async () => {
  await render(<App />);
  expect(screen.getByText('Choose your level')).toBeTruthy();
  await press(screen.getByTestId('level-intermediate'));
  expect(usePlan.getState().level).toBe('intermediate');
  await press(screen.getByTestId('open-next'));
  expect(screen.getByText('Lying extension')).toBeTruthy();
});

test('a type can be picked, and doing it leaves the plan where it was', async () => {
  usePlan.setState({ level: 'beginner' });
  await render(<App />);
  await press(screen.getByTestId('tab-Workouts'));
  await press(screen.getByTestId('only-arms'));
  expect(screen.queryByText('Legs A')).toBeNull();
  await press(screen.getByText('Arms A'));
  expect(screen.getByText('Seated curl')).toBeTruthy();
  usePlan.getState().finish('beginner', 'beginner-arms');
  expect(usePlan.getState().next.beginner).toBeUndefined();
});

test('looking at another level under Workouts leaves yours alone', async () => {
  usePlan.setState({ level: 'beginner' });
  await render(<App />);
  await press(screen.getByTestId('tab-Workouts'));
  await press(screen.getByTestId('choose-advanced'));
  expect(usePlan.getState().level).toBe('beginner');
});

test('exercises can be narrowed down to one part of the body', async () => {
  usePlan.setState({ level: 'beginner' });
  await render(<App />);
  await press(screen.getByTestId('tab-Exercises'));
  await press(screen.getByTestId('only-Chest'));
  expect(screen.getByText('Bench press')).toBeTruthy();
  expect(screen.queryByText('Jumping jack')).toBeNull();
});

test('settings: level, look and no warm-up', async () => {
  usePlan.setState({ level: 'beginner' });
  await render(<App />);
  await press(screen.getByTestId('tab-Settings'));
  await press(screen.getByTestId('choose-intermediate'));
  expect(usePlan.getState().level).toBe('intermediate');
  await press(screen.getByTestId('choose-light'));
  expect(useSettings.getState().look).toBe('light');
  await press(screen.getByTestId('toggle-warm-up'));
  await press(screen.getByTestId('tab-Today'));
  await press(screen.getByTestId('open-next'));
  expect(screen.queryByText('Warm-up')).toBeNull();
  await press(screen.getByTestId('start'));
  expect(screen.getByText(/^Set 1 of/)).toBeTruthy();
});

test('a workout without weights does not ask for one', async () => {
  usePlan.setState({ level: 'beginner' });
  await render(<App />);
  await press(screen.getByTestId('tab-Workouts'));
  await press(screen.getByText('Full body E, no weights'));
  expect(screen.getByText(/only need the floor/)).toBeTruthy();
  expect(screen.queryByText(/Pick a weight/)).toBeNull();
});

test('player: rest runs out by itself, leaving asks first, finishing moves the plan on', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  usePlan.setState({ level: 'beginner' });
  await render(<App />);
  await press(screen.getByTestId('open-next'));
  await press(screen.getByTestId('start'));
  expect(screen.getByText('Warm-up 1 of 5')).toBeTruthy();
  await act(async () => {
    jest.advanceTimersByTime(35_000);
  });
  expect(screen.getByText('Warm-up 2 of 5')).toBeTruthy();
  await press(screen.getByTestId('skip-warm-up'));
  expect(screen.getByText('Set 1 of 3')).toBeTruthy();

  await press(screen.getByTestId('set-done'));
  expect(screen.getByText('Rest')).toBeTruthy();
  await act(async () => {
    jest.advanceTimersByTime(91_000);
  });
  expect(screen.getByText('Set 2 of 3')).toBeTruthy();

  await press(screen.getByLabelText('End workout'));
  expect(alert).toHaveBeenCalledTimes(1);

  for (let i = 0; i < 6; i++) {
    await press(screen.getByTestId('skip'));
  }
  expect(screen.getByText('Workout ended')).toBeTruthy();
  expect(usePlan.getState().next.beginner).toBe(1);
  await press(screen.getByTestId('finish'));
  expect(screen.getByText('Full body B')).toBeTruthy();
});
