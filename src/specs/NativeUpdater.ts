import { TurboModuleRegistry, type CodegenTypes, type TurboModule } from 'react-native';

/** Android only: see android/app/src/main/java/com/noirly/gym/UpdaterModule.kt. */
export interface Spec extends TurboModule {
  readonly getConstants: () => { build: number };
  /** Saves the APK and checks its SHA-256. Rejects if the file is not the one that was published. */
  download(url: string, sha256: string): Promise<void>;
  /** Opens Android's own installer on the saved APK. */
  install(): Promise<void>;
  /** Deletes a saved APK that is no longer needed. */
  clear(): void;
  /** From 0 to 1. */
  readonly onProgress: CodegenTypes.EventEmitter<number>;
}

export default TurboModuleRegistry.get<Spec>('Updater');
