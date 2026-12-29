import React from 'react';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { exerciseById } from '@/data/exercises';
import { workoutById } from '@/data/workouts';
import { longDate } from '@/data/dates';
import { CalendarScreen } from '@/screens/CalendarScreen';
import { DayScreen } from '@/screens/DayScreen';
import { ExerciseScreen } from '@/screens/ExerciseScreen';
import { ExercisesScreen } from '@/screens/ExercisesScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { LevelScreen } from '@/screens/LevelScreen';
import { PlanSettingsScreen } from '@/screens/PlanSettingsScreen';
import { PlayerScreen } from '@/screens/PlayerScreen';
import { QuestionScreen, STEPS } from '@/screens/QuestionScreen';
import { WorkoutScreen } from '@/screens/WorkoutScreen';
import { usePlan } from '@/storage/plan';
import { useTheme } from '@/theme/theme';
import { SANS_MEDIUM } from '@/theme/tokens';
import type { Routes } from './types';

const Stack = createNativeStackNavigator<Routes>();

export function Navigator() {
  const { dark, colors } = useTheme();
  const hasLevel = usePlan(s => s.level !== null);
  const base = dark ? DarkTheme : DefaultTheme;

  return (
    <NavigationContainer
      theme={{
        ...base,
        colors: {
          ...base.colors,
          primary: colors.text,
          background: colors.background,
          card: colors.background,
          text: colors.text,
          border: colors.line,
        },
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          headerTitleStyle: { fontFamily: SANS_MEDIUM, fontSize: 18 },
        }}
      >
        {hasLevel ? (
          <>
            <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Noirly Gym' }} />
            <Stack.Screen
              name="Exercises"
              component={ExercisesScreen}
              options={{ title: 'All exercises' }}
            />
            <Stack.Screen name="Calendar" component={CalendarScreen} />
            <Stack.Screen
              name="PlanSettings"
              component={PlanSettingsScreen}
              options={{ title: 'Edit plan' }}
            />
            <Stack.Screen
              name="Question"
              component={QuestionScreen}
              options={({ route: { params } }) => ({
                title: params.alone ? '' : `Question ${params.step + 1} of ${STEPS.length}`,
              })}
            />
            <Stack.Screen
              name="Day"
              component={DayScreen}
              options={({ route }) => ({ title: longDate(route.params.date) })}
            />
            <Stack.Screen
              name="Workout"
              component={WorkoutScreen}
              options={({ route }) => ({ title: workoutById(route.params.id).name })}
            />
            <Stack.Screen
              name="Exercise"
              component={ExerciseScreen}
              options={({ route }) => ({ title: exerciseById(route.params.id).name })}
            />
            <Stack.Screen
              name="Player"
              component={PlayerScreen}
              options={{
                headerShown: false,
                presentation: 'fullScreenModal',
                animation: 'slide_from_bottom',
              }}
            />
          </>
        ) : (
          <Stack.Screen name="Level" component={LevelScreen} options={{ headerShown: false }} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
