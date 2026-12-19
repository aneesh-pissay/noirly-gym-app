import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { AppText, Card, Chip, Eyebrow, Icon, Screen } from '@/components/ui';
import { SHED_IT_COACH, SHED_IT_DAYS, SHED_IT_WEEKS } from '@/data/shed-it';

export function ShedItProgramScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { colors, spacing } = useTheme();
  const [week, setWeek] = useState<number>(1);
  const days = SHED_IT_DAYS.filter(d => d.week === week);

  return (
    <Screen>
      <View style={{ gap: spacing.xs }}>
        <Eyebrow>{t('shedIt.eyebrow', { coach: SHED_IT_COACH })}</Eyebrow>
        <AppText variant="title">{t('shedIt.title')}</AppText>
        <AppText tone="muted">{t('shedIt.intro')}</AppText>
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {SHED_IT_WEEKS.map(w => (
          <Chip
            key={w}
            label={t('shedIt.week', { week: w })}
            selected={week === w}
            onPress={() => setWeek(w)}
            testID={`shedit-week-${w}`}
          />
        ))}
      </View>

      {days.map(d => {
        const title = t('shedIt.dayTitle', { day: d.day, focus: t(`shedIt.focus.${d.focus}`) });
        if (d.focus === 'rest') {
          return (
            <Card key={d.day} testID={`shedit-day-${d.week}-${d.day}`}>
              <AppText variant="heading" tone="muted">
                {title}
              </AppText>
              <AppText variant="caption" tone="faint">
                {t('shedIt.restBody')}
              </AppText>
            </Card>
          );
        }
        const count = d.blocks.reduce((n, b) => n + b.exercises.length, 0);
        return (
          <Card
            key={d.day}
            onPress={() => navigation.navigate('ShedItDay', { week: d.week, day: d.day })}
            accessibilityLabel={title}
            testID={`shedit-day-${d.week}-${d.day}`}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <View style={{ flex: 1, gap: spacing.xxs }}>
                <AppText variant="heading">{title}</AppText>
                <AppText variant="meta" tone="faint">
                  {t('shedIt.dayMeta', {
                    minutes: d.minutes,
                    blocks: d.blocks.length,
                    count,
                  })}
                </AppText>
              </View>
              <Icon name="chevronRight" color={colors.textFaint} size={18} />
            </View>
          </Card>
        );
      })}

      <AppText variant="caption" tone="faint">
        {t('shedIt.source')}
      </AppText>
    </Screen>
  );
}
