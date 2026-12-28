import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type Routes = {
  Level: undefined;
  Home: undefined;
  Exercises: undefined;
  Workout: { id: string };
  Exercise: { id: string };
  Player: { id: string };
};

export type ScreenProps<R extends keyof Routes> = NativeStackScreenProps<Routes, R>;
