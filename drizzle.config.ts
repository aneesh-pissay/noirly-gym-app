import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'sqlite',
  // The "expo" driver makes drizzle-kit emit migrations.js, which bundles the
  // SQL files so they ship inside the app. op-sqlite uses the same format.
  driver: 'expo',
  schema: './src/db/schema.ts',
  out: './src/db/migrations',
});
