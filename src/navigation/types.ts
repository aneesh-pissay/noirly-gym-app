import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type TabParamList = {
  Workout: undefined;
  Exercises: undefined;
  Progress: undefined;
  More: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  ExerciseDetail: { exerciseId: string };
  CustomExercise: { exerciseId?: string } | undefined;
  ExercisePicker: { mode: 'session'; sessionId: string } | { mode: 'routine' };
  RoutineEdit: { routineId?: string } | undefined;
  LiveSession: { sessionId: string };
  SessionSummary: { sessionId: string };
  History: undefined;
  SessionDetail: { sessionId: string };
  ExerciseProgress: { exerciseId: string };
  PrBoard: undefined;
  MuscleVolume: undefined;
  BodyWeight: undefined;
  Journal: undefined;
  JournalEdit: { entryId?: string; sessionId?: string } | undefined;
  Settings: undefined;
  About: undefined;
  Credits: undefined;
  ShedIt: undefined;
  ShedItDay: { week: number; day: number };
  ShedItVideo: { week: number; day: number; block: number; index: number };
};

export type RootScreenProps<K extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  K
>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
