import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { DateKey } from '@/data/dates';
import type { Answers } from '@/data/schedule';

export type TabRoutes = {
  Today: undefined;
  Calendar: undefined;
  Workouts: undefined;
  Exercises: undefined;
  Settings: undefined;
};

/** These open over the tabs. */
export type Routes = {
  Level: undefined;
  Tabs: NavigatorScreenParams<TabRoutes> | undefined;
  /** One question of the plan. `alone` changes one answer of a plan that is there already. */
  Question: { step: number; answers: Answers; alone?: boolean };
  Day: { date: DateKey };
  /** `fitted` makes it as long and as heavy as the plan says. */
  Workout: { id: string; fitted?: boolean };
  Exercise: { id: string };
  Player: { id: string; fitted?: boolean };
};

export type ScreenProps<R extends keyof Routes> = NativeStackScreenProps<Routes, R>;
export type TabProps<R extends keyof TabRoutes> = CompositeScreenProps<
  BottomTabScreenProps<TabRoutes, R>,
  NativeStackScreenProps<Routes>
>;
