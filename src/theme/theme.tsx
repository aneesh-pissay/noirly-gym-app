import React, { createContext, useContext } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { dark, light, type Colors } from './tokens';

export type Theme = { dark: boolean; colors: Colors };

const DARK: Theme = { dark: true, colors: dark };
const LIGHT: Theme = { dark: false, colors: light };

const ThemeContext = createContext<Theme>(DARK);

/** Follows the phone's light or dark setting. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useColorScheme() === 'light' ? LIGHT : DARK;
  return (
    <ThemeContext.Provider value={theme}>
      <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />
      {children}
    </ThemeContext.Provider>
  );
}

/** For full-screen moments that are dark in both modes because he fills the screen. */
export function DarkScreen({ children }: { children: React.ReactNode }) {
  return (
    <ThemeContext.Provider value={DARK}>
      <StatusBar barStyle="light-content" />
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
