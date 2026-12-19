import React from 'react';
import { useTranslation } from 'react-i18next';
import { APP_CONFIG } from '@/config/app';
import type { RootScreenProps } from '@/navigation/types';
import { AppText, Card, ListRow, Screen } from '@/components/ui';
import pkg from '../../../package.json';

export function AboutScreen({ navigation }: RootScreenProps<'About'>) {
  const { t } = useTranslation();
  return (
    <Screen>
      <Card>
        <AppText variant="title">{APP_CONFIG.name}</AppText>
        <AppText tone="muted">{t('about.version', { version: pkg.version })}</AppText>
        <AppText style={{ marginTop: 8 }}>{t('about.tagline', { name: APP_CONFIG.name })}</AppText>
      </Card>
      <Card>
        <AppText variant="heading">{t('about.privacyTitle')}</AppText>
        <AppText tone="muted">{t('about.privacyBody', { name: APP_CONFIG.name })}</AppText>
      </Card>
      <Card>
        <ListRow
          icon="info"
          title={t('credits.title')}
          onPress={() => navigation.navigate('Credits')}
          testID="open-credits"
        />
      </Card>
    </Screen>
  );
}
