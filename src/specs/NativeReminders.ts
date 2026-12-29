import { TurboModuleRegistry, type TurboModule } from 'react-native';

/** Android only: see android/app/src/main/java/com/noirly/gym/RemindersModule.kt. */
export interface Spec extends TurboModule {
  /** Replaces all reminders with this JSON list of { at: 'YYYY-MM-DDTHH:MM', title, text }. */
  set(reminders: string): void;
  /** Whether the person lets the app show notifications. */
  allowed(): Promise<boolean>;
  /** Android's own clock, in minutes after midnight; -1 if it is closed without a choice. */
  pickTime(minutes: number): Promise<number>;
}

export default TurboModuleRegistry.get<Spec>('Reminders');
