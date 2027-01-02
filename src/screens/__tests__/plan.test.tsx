import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import App from '../../../App';
import { usePlan } from '@/storage/plan';
import { useSchedule } from '@/storage/schedule';

// A Monday.
beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 28, 9) });
  usePlan.setState({ level: 'beginner', next: {} });
  useSchedule.setState({ plan: null, history: {} });
});
afterEach(() => jest.useRealTimers());

const press = async (id: string) => {
  const found = screen.getAllByTestId(id);
  await fireEvent.press(found[found.length - 1]);
  await act(async () => {
    jest.advanceTimersByTime(600);
  });
};

test('the questions make a plan, and its workouts fit the answers', async () => {
  await render(<App />);
  await press('make-plan');
  await press('answer-intermediate');
  await press('next');
  await press('answer-day-2'); // Wednesday off, Tuesday on
  await press('answer-day-1');
  await press('next');
  await press('answer-20');
  await press('next');
  await press('answer-strength');
  await press('next');
  await press('answer-arms');
  await press('answer-core');
  await press('answer-legs');
  await press('next');
  expect(useSchedule.getState().plan?.answers).toEqual({
    level: 'intermediate',
    days: [0, 1, 4],
    minutes: 20,
    goal: 'strength',
    focus: ['core', 'legs'],
    remindAt: null,
  });
  expect(screen.getByText('Monday 28 December')).toBeTruthy();
  expect(screen.getByText(/exercises, about 20 min/)).toBeTruthy();
  await press('open-next');
  expect(screen.getByLabelText('120 seconds rest')).toBeTruthy();
});

test('a day can be made a rest day, and a finished workout is checked off', async () => {
  useSchedule.getState().save({
    level: 'beginner',
    days: [0, 2, 4],
    minutes: 45,
    goal: 'muscle',
    focus: [],
    remindAt: null,
  });
  await render(<App />);
  expect(screen.getAllByText('Full body A').length).toBeGreaterThan(0);
  await press('change-day');
  await press('day-rest');
  expect(screen.getByText('Rest day')).toBeTruthy();
  expect(screen.getByText('Next: Full body A, on Wednesday.')).toBeTruthy();
  await press('change-day');
  await press('day-train');

  await press('open-next');
  await press('start');
  await press('skip-warm-up');
  await press('set-done');
  await press('skip-rest');
  for (let i = 0; i < 12 && !screen.queryByTestId('finish'); i++) {
    await press('skip');
  }
  await press('finish');
  expect(useSchedule.getState().history).toEqual({ '2026-12-28': ['beginner-a'] });
  expect(useSchedule.getState().plan?.position).toBe(1);
  expect(screen.getByLabelText('Today, Monday 28 December, done, Full body A')).toBeTruthy();

  await press('tab-Calendar');
  await fireEvent.press(screen.getByLabelText('Next month'));
  expect(screen.getByText('January 2027')).toBeTruthy();

  // Without the plan, the calendar still shows what was done.
  await act(async () => useSchedule.getState().remove());
  await fireEvent.press(screen.getByLabelText('Previous month'));
  expect(screen.getAllByLabelText('Today, Monday 28 December, done, Full body A').length).toBe(1);
});

test('one answer can be changed from Settings', async () => {
  useSchedule.getState().save({
    level: 'beginner',
    days: [0, 2, 4],
    minutes: 45,
    goal: 'muscle',
    focus: [],
    remindAt: null,
  });
  await render(<App />);
  await press('tab-Settings');
  await press('setting-minutes');
  await press('answer-20');
  await press('next');
  expect(screen.getByLabelText('Time, 20 minutes')).toBeTruthy();
});
