import React from 'react';
import { Alert, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { useSettings, type ThemePreference } from '@/storage/settings';
import { RESOURCES } from '@/i18n';
import { PICKABLE_EQUIPMENT } from '@/domain/equipment';
import {
  canScheduleExact,
  openExactAlarmSettings,
  requestNotificationPermission,
} from '@/services/notifications';
import { AppText, Button, Card, Chip, Screen, SectionHeader, Stepper } from '@/components/ui';
import type { WeightUnit } from '@/domain/units';

export function SettingsScreen() {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const settings = useSettings();
  const row = { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: spacing.sm };

  const toggleGymEquipment = (eq: string) => {
    const list = settings.myGym.equipment.includes(eq)
      ? settings.myGym.equipment.filter(x => x !== eq)
      : [...settings.myGym.equipment, eq];
    settings.update({ myGym: { ...settings.myGym, equipment: list } });
  };

  const checkReminders = async () => {
    const allowed = await requestNotificationPermission();
    const exact = await canScheduleExact();
    if (!allowed) {
      Alert.alert(t('settings.notificationsOff'), t('settings.notificationsOffBody'));
    } else if (!exact) {
      Alert.alert(t('settings.exactOff'), t('settings.exactOffBody'), [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('settings.openSettings'), onPress: openExactAlarmSettings },
      ]);
    } else {
      Alert.alert(t('settings.remindersOk'));
    }
  };

  return (
    <Screen>
      <Card>
        <SectionHeader title={t('settings.units')} />
        <View style={row}>
          {(['kg', 'lb'] as WeightUnit[]).map(u => (
            <Chip
              key={u}
              label={t(`units.${u}`)}
              selected={settings.unit === u}
              onPress={() => settings.update({ unit: u })}
              testID={`unit-${u}`}
            />
          ))}
        </View>
      </Card>

      <Card>
        <SectionHeader title={t('settings.theme')} />
        <View style={row}>
          {(['dark', 'light', 'system'] as ThemePreference[]).map(th => (
            <Chip
              key={th}
              label={t(`settings.themes.${th}`)}
              selected={settings.theme === th}
              onPress={() => settings.update({ theme: th })}
            />
          ))}
        </View>
      </Card>

      <Card>
        <SectionHeader title={t('settings.exerciseDefaults')} />
        <AppText variant="caption" tone="muted">
          {t('settings.exerciseDefaultsHint')}
        </AppText>
        <View style={[row, { justifyContent: 'space-between', marginTop: spacing.sm }]}>
          <Stepper
            label={t('routine.sets')}
            value={settings.defaultSets}
            min={1}
            max={20}
            onChange={v => settings.update({ defaultSets: v })}
            testID="settings-default-sets"
          />
          <Stepper
            label={t('routine.reps')}
            value={settings.defaultReps}
            min={1}
            max={100}
            onChange={v => settings.update({ defaultReps: v })}
            testID="settings-default-reps"
          />
          <Stepper
            label={t('routine.rest')}
            value={settings.restDefaultSec}
            step={15}
            min={15}
            max={600}
            format={v => t('routine.seconds', { count: v })}
            onChange={v => settings.update({ restDefaultSec: v })}
            testID="settings-default-rest"
          />
        </View>
        <Button
          kind="ghost"
          compact
          label={t('settings.checkReminders')}
          onPress={checkReminders}
        />
      </Card>

      <Card>
        <SectionHeader title={t('library.myGym')} />
        <AppText variant="caption" tone="muted">
          {t('settings.myGymHint')}
        </AppText>
        <View style={[row, { marginTop: spacing.sm }]}>
          <Chip
            label={t('settings.myGymOnByDefault')}
            selected={settings.myGym.enabled}
            onPress={() =>
              settings.update({ myGym: { ...settings.myGym, enabled: !settings.myGym.enabled } })
            }
          />
          <Chip
            label={t('settings.hideFloor')}
            selected={settings.myGym.hideFloor}
            onPress={() =>
              settings.update({
                myGym: { ...settings.myGym, hideFloor: !settings.myGym.hideFloor },
              })
            }
          />
        </View>
        <AppText variant="label" tone="muted" style={{ marginTop: spacing.md }}>
          {t('custom.equipment').toUpperCase()}
        </AppText>
        <View style={[row, { marginTop: spacing.sm }]}>
          {PICKABLE_EQUIPMENT.map(eq => (
            <Chip
              key={eq}
              label={t(`equipment.${eq}`, { defaultValue: eq })}
              selected={settings.myGym.equipment.includes(eq)}
              onPress={() => toggleGymEquipment(eq)}
            />
          ))}
        </View>
      </Card>

      <Card>
        <SectionHeader title={t('settings.language')} />
        <View style={row}>
          <Chip
            label={t('settings.systemLanguage')}
            selected={settings.language === 'system'}
            onPress={() => settings.update({ language: 'system' })}
          />
          {Object.keys(RESOURCES).map(lng => (
            <Chip
              key={lng}
              label={t(`languages.${lng}`)}
              selected={settings.language === lng}
              onPress={() => settings.update({ language: lng })}
            />
          ))}
        </View>
      </Card>
    </Screen>
  );
}
