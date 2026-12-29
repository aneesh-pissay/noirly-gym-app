import { useMemo } from 'react';
import { planWorkout } from '@/data/schedule';
import { workoutById, type Workout } from '@/data/workouts';
import type { Routes } from '@/navigation/types';
import { useSchedule } from '@/storage/schedule';

/** The workout, fitted to the plan's time and goal when it was opened from the plan. */
export function useWorkout({ id, fitted }: Routes['Workout']): Workout {
  const answers = useSchedule(s => s.plan?.answers);
  return useMemo(
    () => (fitted && answers ? planWorkout(id, answers) : workoutById(id)),
    [id, fitted, answers],
  );
}
