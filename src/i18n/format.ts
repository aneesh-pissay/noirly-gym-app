/**
 * Locale-aware formatting for numbers, dates, durations and weights.
 */
import * as RNLocalize from 'react-native-localize';
import i18n from './index';
import { fromKg, type WeightUnit } from '@/domain/units';

/** BCP-47 tag combining the UI language with the device region, e.g. "en-IN". */
export function currentLocale(): string {
  const device = RNLocalize.getLocales()[0];
  const lang = i18n.language || 'en';
  return device?.countryCode ? `${lang}-${device.countryCode}` : lang;
}

export function formatNumber(value: number, maxDecimals = 1): string {
  return new Intl.NumberFormat(currentLocale(), { maximumFractionDigits: maxDecimals }).format(
    value,
  );
}

export function formatWeight(kg: number, unit: WeightUnit, maxDecimals = 1): string {
  return i18n.t(`units.${unit}Value`, { value: formatNumber(fromKg(kg, unit), maxDecimals) });
}

export function formatDate(ms: number, style: 'short' | 'medium' | 'long' = 'medium'): string {
  const opts: Intl.DateTimeFormatOptions =
    style === 'short'
      ? { day: 'numeric', month: 'short' }
      : style === 'medium'
      ? { day: 'numeric', month: 'short', year: 'numeric' }
      : { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  return new Intl.DateTimeFormat(currentLocale(), opts).format(new Date(ms));
}

export function formatTime(ms: number): string {
  return new Intl.DateTimeFormat(currentLocale(), { hour: 'numeric', minute: '2-digit' }).format(
    new Date(ms),
  );
}

export function formatMonth(year: number, monthIndex: number): string {
  return new Intl.DateTimeFormat(currentLocale(), { month: 'long', year: 'numeric' }).format(
    new Date(year, monthIndex, 1),
  );
}

/** Short weekday labels starting on Monday. */
export function weekdayLabels(): string[] {
  const fmt = new Intl.DateTimeFormat(currentLocale(), { weekday: 'narrow' });
  // 2024-01-01 was a Monday.
  return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2024, 0, 1 + i)));
}

/** "1:05:09" or "5:09" */
export function formatClock(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`;
}

export function formatDuration(ms: number): string {
  const totalMin = Math.round(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h > 0 ? i18n.t('time.hoursMinutes', { h, m }) : i18n.t('time.minutes', { m });
}
