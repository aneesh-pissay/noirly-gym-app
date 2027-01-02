import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@/components/Icon';
import { Text } from '@/components/Text';
import { CalendarScreen } from '@/screens/CalendarScreen';
import { ExercisesScreen } from '@/screens/ExercisesScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';
import { TodayScreen } from '@/screens/TodayScreen';
import { WorkoutsScreen } from '@/screens/WorkoutsScreen';
import { useTheme } from '@/theme/theme';
import { GUTTER, SANS_MEDIUM } from '@/theme/tokens';
import type { TabRoutes } from './types';

const Tab = createBottomTabNavigator<TabRoutes>();

const BAR = 66;

const ICONS: Record<keyof TabRoutes, IconName> = {
  Today: 'today',
  Calendar: 'calendar',
  Workouts: 'dumbbell',
  Exercises: 'lifter',
  Settings: 'sliders',
};

/** The five top-level places. Everything else opens over them. */
export function Tabs() {
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShadowVisible: false,
        headerTitleAlign: 'left',
        headerTitleContainerStyle: styles.titleBox,
        headerTitleStyle: styles.title,
        headerTitleAllowFontScaling: false,
        tabBarStyle: [styles.bar, { height: BAR + bottom, backgroundColor: colors.surface }],
        tabBarItemStyle: styles.item,
        tabBarIconStyle: styles.icon,
        tabBarButtonTestID: `tab-${route.name}`,
        tabBarIcon: ({ focused }) => (
          <View style={[styles.icon, focused && { backgroundColor: colors.raised }]}>
            <Icon
              name={ICONS[route.name]}
              color={focused ? colors.text : colors.muted}
              filledOn={focused ? colors.raised : undefined}
            />
          </View>
        ),
        tabBarLabel: ({ focused, children }) => (
          <Text
            tone={focused ? 'text' : 'muted'}
            numberOfLines={1}
            maxFontSizeMultiplier={1.1}
            style={styles.label}
          >
            {children}
          </Text>
        ),
      })}
    >
      <Tab.Screen name="Today" component={TodayScreen} />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
      <Tab.Screen name="Workouts" component={WorkoutsScreen} />
      <Tab.Screen name="Exercises" component={ExercisesScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  titleBox: { marginHorizontal: GUTTER },
  title: { fontFamily: SANS_MEDIUM, fontSize: 24, letterSpacing: -0.4 },
  bar: { borderTopWidth: 0, elevation: 0 },
  item: { paddingTop: 6 },
  icon: {
    width: 56,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: SANS_MEDIUM, fontSize: 12, lineHeight: 16, marginTop: 2 },
});
