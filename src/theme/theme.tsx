import React, { createContext, useContext, useEffect } from 'react';
import { Appearance, StatusBar, useColorScheme } from 'react-native';
import { useSettings } from '@/storage/settings';
import { dark, light, type Colors } from './tokens';

export type Theme = { dark: boolean; colors: Colors };

const DARK: Theme = { dark: true, colors: dark };
const LIGHT: Theme = { dark: false, colors: light };

const ThemeContext = createContext<Theme>(DARK);

/** Follows the phone's light or dark setting, unless one is picked in Settings. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const look = useSettings(s => s.look);
  const phone = useColorScheme();
  const theme = (look === 'system' ? phone : look) === 'light' ? LIGHT : DARK;
  // Android's own parts, like the clock and the questions it asks, follow too.
  useEffect(() => Appearance.setColorScheme(look === 'system' ? 'unspecified' : look), [look]);
  return (
    <ThemeContext.Provider value={theme}>
      <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
