import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Card, Divider, ListRow, Screen } from '@/components/ui';

export function MoreScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const rows = [
    {
      icon: 'book',
      title: t('journal.title'),
      go: () => navigation.navigate('Journal'),
      testID: 'more-journal',
    },
    {
      icon: 'scale',
      title: t('bodyWeight.title'),
      go: () => navigation.navigate('BodyWeight'),
      testID: 'more-bodyweight',
    },
    {
      icon: 'settings',
      title: t('settings.title'),
      go: () => navigation.navigate('Settings'),
      testID: 'more-settings',
    },
    {
      icon: 'info',
      title: t('about.title'),
      go: () => navigation.navigate('About'),
      testID: 'more-about',
    },
  ] as const;
  return (
    <Screen>
      <Card>
        {rows.map((r, i) => (
          <View key={r.testID}>
            {i > 0 ? <Divider /> : null}
            <ListRow icon={r.icon} title={r.title} onPress={r.go} testID={r.testID} />
          </View>
        ))}
      </Card>
    </Screen>
  );
}
