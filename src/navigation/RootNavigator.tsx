import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme as NavTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { AppText, Icon, type IconName } from '@/components/ui';
import { fonts } from '@/theme/tokens';
import type { RootStackParamList, TabParamList } from './types';
import { WorkoutHomeScreen } from '@/screens/workout/WorkoutHomeScreen';
import { RoutineEditScreen } from '@/screens/workout/RoutineEditScreen';
import { LiveSessionScreen } from '@/screens/workout/LiveSessionScreen';
import { SessionSummaryScreen } from '@/screens/workout/SessionSummaryScreen';
import { ExercisePickerScreen } from '@/screens/workout/ExercisePickerScreen';
import { LibraryScreen } from '@/screens/exercises/LibraryScreen';
import { ExerciseDetailScreen } from '@/screens/exercises/ExerciseDetailScreen';
import { CustomExerciseScreen } from '@/screens/exercises/CustomExerciseScreen';
import { ProgressHomeScreen } from '@/screens/progress/ProgressHomeScreen';
import { HistoryScreen } from '@/screens/progress/HistoryScreen';
import { SessionDetailScreen } from '@/screens/progress/SessionDetailScreen';
import { ExerciseProgressScreen } from '@/screens/progress/ExerciseProgressScreen';
import { PrBoardScreen } from '@/screens/progress/PrBoardScreen';
import { MuscleVolumeScreen } from '@/screens/progress/MuscleVolumeScreen';
import { BodyWeightScreen } from '@/screens/progress/BodyWeightScreen';
import { MoreScreen } from '@/screens/more/MoreScreen';
import { SettingsScreen } from '@/screens/more/SettingsScreen';
import { JournalScreen } from '@/screens/more/JournalScreen';
import { JournalEditScreen } from '@/screens/more/JournalEditScreen';
import { AboutScreen } from '@/screens/more/AboutScreen';
import { CreditsScreen } from '@/screens/more/CreditsScreen';
import { ShedItProgramScreen } from '@/screens/shedit/ShedItProgramScreen';
import { ShedItDayScreen } from '@/screens/shedit/ShedItDayScreen';
import { ShedItVideoScreen } from '@/screens/shedit/ShedItVideoScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TAB_ICONS: Record<keyof TabParamList, IconName> = {
  Workout: 'dumbbell',
  Exercises: 'list',
  Progress: 'chart',
  More: 'more',
};

/** Tab label with the Noirly "chalk mark": a short gold underline under the active tab. */
function TabLabel({ label, focused, color }: { label: string; focused: boolean; color: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.tabLabel}>
      <AppText variant="meta" style={{ color }} numberOfLines={1}>
        {label}
      </AppText>
      <View style={[styles.chalk, { backgroundColor: focused ? colors.accent : 'transparent' }]} />
    </View>
  );
}

/** Height of the tab bar's own content, above the phone's gesture or button area. */
const TAB_BAR_CONTENT = 62;

function Tabs() {
  const { t } = useTranslation();
  const { colors, typography } = useTheme();
  // The app draws edge to edge, so the bar has to grow by the system navigation area itself;
  // a fixed height let the labels slide under the gesture bar.
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        headerTitleAlign: 'left',
        headerTitleStyle: {
          fontFamily: typography.title.fontFamily,
          fontSize: typography.title.fontSize,
        },
        tabBarStyle: {
          backgroundColor: colors.backgroundDeep,
          borderTopColor: colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: TAB_BAR_CONTENT + insets.bottom,
          paddingTop: 6,
          paddingBottom: insets.bottom + 4,
        },
        tabBarItemStyle: { height: TAB_BAR_CONTENT - 10 },
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarIcon: ({ color }) => <Icon name={TAB_ICONS[route.name]} color={color} />,
        tabBarLabel: ({ focused, color }) => (
          <TabLabel label={t(`tabs.${route.name.toLowerCase()}`)} focused={focused} color={color} />
        ),
        tabBarAccessibilityLabel: t(`tabs.${route.name.toLowerCase()}`),
        tabBarButtonTestID: `tab-${route.name.toLowerCase()}`,
        title: t(`tabs.${route.name.toLowerCase()}`),
      })}
    >
      <Tab.Screen name="Workout" component={WorkoutHomeScreen} />
      <Tab.Screen name="Exercises" component={LibraryScreen} />
      <Tab.Screen name="Progress" component={ProgressHomeScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const theme = useTheme();
  const { t } = useTranslation();
  const base = theme.dark ? DarkTheme : DefaultTheme;
  const navTheme: NavTheme = {
    ...base,
    fonts: {
      regular: { fontFamily: fonts.sans, fontWeight: 'normal' },
      medium: { fontFamily: fonts.sansMedium, fontWeight: 'normal' },
      bold: { fontFamily: fonts.sansMedium, fontWeight: 'normal' },
      heavy: { fontFamily: fonts.displayMedium, fontWeight: 'normal' },
    },
    colors: {
      ...base.colors,
      primary: theme.colors.accentText,
      background: theme.colors.background,
      card: theme.colors.background,
      notification: theme.colors.accent,
      text: theme.colors.text,
      border: theme.colors.border,
    },
  };
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.background },
          headerTintColor: theme.colors.text,
          headerShadowVisible: false,
          headerTitleStyle: {
            fontFamily: theme.typography.heading.fontFamily,
            fontSize: theme.typography.heading.fontSize,
          },
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="ExerciseDetail"
          component={ExerciseDetailScreen}
          options={{ title: '' }}
        />
        <Stack.Screen
          name="CustomExercise"
          component={CustomExerciseScreen}
          options={{ title: t('custom.title') }}
        />
        <Stack.Screen
          name="ExercisePicker"
          component={ExercisePickerScreen}
          options={{ title: t('picker.title'), presentation: 'modal' }}
        />
        <Stack.Screen
          name="RoutineEdit"
          component={RoutineEditScreen}
          options={{ title: t('routine.editTitle') }}
        />
        <Stack.Screen
          name="LiveSession"
          component={LiveSessionScreen}
          options={{ title: t('session.title') }}
        />
        <Stack.Screen
          name="SessionSummary"
          component={SessionSummaryScreen}
          options={{ title: t('summary.title'), headerBackVisible: false, gestureEnabled: false }}
        />
        <Stack.Screen
          name="History"
          component={HistoryScreen}
          options={{ title: t('history.title') }}
        />
        <Stack.Screen
          name="SessionDetail"
          component={SessionDetailScreen}
          options={{ title: t('sessionDetail.title') }}
        />
        <Stack.Screen
          name="ExerciseProgress"
          component={ExerciseProgressScreen}
          options={{ title: '' }}
        />
        <Stack.Screen
          name="PrBoard"
          component={PrBoardScreen}
          options={{ title: t('prBoard.title') }}
        />
        <Stack.Screen
          name="MuscleVolume"
          component={MuscleVolumeScreen}
          options={{ title: t('muscleVolume.title') }}
        />
        <Stack.Screen
          name="BodyWeight"
          component={BodyWeightScreen}
          options={{ title: t('bodyWeight.title') }}
        />
        <Stack.Screen
          name="Journal"
          component={JournalScreen}
          options={{ title: t('journal.title') }}
        />
        <Stack.Screen
          name="JournalEdit"
          component={JournalEditScreen}
          options={{ title: t('journal.entry') }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: t('settings.title') }}
        />
        <Stack.Screen name="About" component={AboutScreen} options={{ title: t('about.title') }} />
        <Stack.Screen
          name="Credits"
          component={CreditsScreen}
          options={{ title: t('credits.title') }}
        />
        <Stack.Screen
          name="ShedIt"
          component={ShedItProgramScreen}
          options={{ title: t('shedIt.title') }}
        />
        <Stack.Screen name="ShedItDay" component={ShedItDayScreen} options={{ title: '' }} />
        <Stack.Screen name="ShedItVideo" component={ShedItVideoScreen} options={{ title: '' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabLabel: { alignItems: 'center', gap: 4, marginTop: 2 },
  chalk: { width: 16, height: 2, borderRadius: 1 },
});
