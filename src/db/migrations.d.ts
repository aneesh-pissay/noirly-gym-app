declare module '*/migrations/migrations' {
  import type { MigrationBundle } from '@/db/migrator';
  const bundle: MigrationBundle;
  export default bundle;
}
