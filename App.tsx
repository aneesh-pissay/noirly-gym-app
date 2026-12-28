import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Navigator } from '@/navigation/Navigator';
import { ThemeProvider } from '@/theme/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Navigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
