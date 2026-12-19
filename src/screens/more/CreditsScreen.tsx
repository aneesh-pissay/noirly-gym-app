import React, { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { WORKOUT_GUIDE_CREDIT } from '@/data/credits';
import licenses from '@/data/licenses.generated.json';
import { AppText, Card, SectionHeader } from '@/components/ui';

type LicenseEntry = {
  name: string;
  version: string;
  license: string;
  author: string | null;
  url: string | null;
  text: string | null;
};

function LicenseRow({ item }: { item: LicenseEntry }) {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <Pressable
      onPress={() => setOpen(o => !o)}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      accessibilityLabel={t('credits.packageLabel', {
        name: item.name,
        version: item.version,
        license: item.license,
      })}
      style={{
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        minHeight: 48,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <AppText variant="bodyStrong">
        {item.name} {item.version}
      </AppText>
      <AppText variant="caption" tone="muted">
        {[item.license, item.author].filter(Boolean).join(' · ')}
      </AppText>
      {open ? (
        <View style={{ marginTop: spacing.sm, gap: spacing.xs }}>
          {item.url ? (
            <AppText variant="caption" tone="accent">
              {item.url}
            </AppText>
          ) : null}
          <AppText variant="caption" selectable>
            {item.text ?? t('credits.noText', { license: item.license })}
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
}

export function CreditsScreen() {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  const header = (
    <View style={{ padding: spacing.lg, gap: spacing.lg }}>
      <Card testID="credits-workout-guide">
        <AppText variant="heading">{WORKOUT_GUIDE_CREDIT.title}</AppText>
        {WORKOUT_GUIDE_CREDIT.lines.map(line => (
          <AppText key={line} style={{ marginTop: spacing.sm }} selectable>
            {line}
          </AppText>
        ))}
        {WORKOUT_GUIDE_CREDIT.links.map(link => (
          <Pressable
            key={link.url}
            onPress={() => Linking.openURL(link.url)}
            accessibilityRole="link"
            accessibilityLabel={`${link.label}: ${link.url}`}
            style={{ minHeight: 48, justifyContent: 'center' }}
          >
            <AppText tone="accent">{link.label}</AppText>
          </Pressable>
        ))}
      </Card>
      <SectionHeader title={t('credits.openSource', { count: licenses.length })} />
      <AppText variant="caption" tone="muted">
        {t('credits.openSourceHint')}
      </AppText>
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlashList
        data={licenses as LicenseEntry[]}
        keyExtractor={l => `${l.name}@${l.version}`}
        ListHeaderComponent={header}
        renderItem={({ item }) => <LicenseRow item={item} />}
      />
    </View>
  );
}
