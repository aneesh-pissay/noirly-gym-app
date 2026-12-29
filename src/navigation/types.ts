import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { DateKey } from '@/data/dates';
import type { Answers } from '@/data/schedule';

export type Routes = {
  Level: undefined;
  Home: undefined;
  Exercises: undefined;
  /** One question of the plan. `alone` changes one answer of a plan that is there already. */
  Question: { step: number; answers: Answers; alone?: boolean };
  PlanSettings: undefined;
  Calendar: undefined;
  Day: { date: DateKey };
  /** `fitted` makes it as long and as heavy as the plan says. */
  Workout: { id: string; fitted?: boolean };
  Exercise: { id: string };
  Player: { id: string; fitted?: boolean };
};

export type ScreenProps<R extends keyof Routes> = NativeStackScreenProps<Routes, R>;
