/**
 * Noirly Gym — offline gym log.
 */
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { I18nextProvider } from 'react-i18next';
import i18n, { resolveLanguage } from '@/i18n';
import { initDatabase } from '@/db/init';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';
import { useSettings } from '@/storage/settings';
import { RootNavigator } from '@/navigation/RootNavigator';
import { AppText } from '@/components/ui';

function Boot() {
  const theme = useTheme();
  const language = useSettings(s => s.language);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    i18n.changeLanguage(resolveLanguage(language));
  }, [language]);

  useEffect(() => {
    initDatabase()
      .then(() => setReady(true))
      .catch(e => setError(String(e?.message ?? e)));
  }, []);

  return (
    <>
      <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />
      {ready ? (
        <RootNavigator />
      ) : (
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.background,
            padding: 24,
          }}
        >
          {error ? (
            <AppText tone="danger" center>
              {i18n.t('boot.error', { error })}
            </AppText>
          ) : (
            <ActivityIndicator color={theme.colors.accent} />
          )}
        </View>
      )}
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <I18nextProvider i18n={i18n}>
        <ThemeProvider>
          <Boot />
        </ThemeProvider>
      </I18nextProvider>
    </SafeAreaProvider>
  );
}
