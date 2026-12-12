import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useSettings } from '@/storage/settings';
import { darkTheme, lightTheme, type Theme } from './tokens';

const ThemeContext = createContext<Theme>(darkTheme);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const pref = useSettings(s => s.theme);
  const system = useColorScheme();
  const theme = useMemo(() => {
    const dark = pref === 'system' ? system !== 'light' : pref === 'dark';
    return dark ? darkTheme : lightTheme;
  }, [pref, system]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
