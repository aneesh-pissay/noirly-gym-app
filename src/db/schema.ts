/**
 * Noirly Gym database schema (Drizzle, SQLite).
 *
 * Conventions:
 * - ids are text (see src/db/id.ts)
 * - instants are integer milliseconds since epoch
 * - calendar days are 'YYYY-MM-DD' text in the user's local time
 * - weights are always kilograms
 * - JSON columns hold string arrays
 */
import { sql } from 'drizzle-orm';
import { index, integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const exercises = sqliteTable(
  'exercises',
  {
    id: text('id').primaryKey(),
    source: text('source', { enum: ['wg', 'custom'] }).notNull(),
    wgId: text('wg_id'),
    slug: text('slug'),
    name: text('name').notNull(),
    exerciseType: text('exercise_type', {
      enum: [
        'weight_reps',
        'bodyweight_reps',
        'duration',
        'distance_duration',
        'assisted_bodyweight',
      ],
    })
      .notNull()
      .default('weight_reps'),
    equipment: text('equipment', { mode: 'json' }).$type<string[]>().notNull(),
    primaryMuscles: text('primary_muscles', { mode: 'json' }).$type<string[]>().notNull(),
    secondaryMuscles: text('secondary_muscles', { mode: 'json' }).$type<string[]>().notNull(),
    mechanic: text('mechanic'),
    isUnilateral: integer('is_unilateral', { mode: 'boolean' }).notNull().default(false),
    isFloor: integer('is_floor', { mode: 'boolean' }).notNull().default(false),
    isStretch: integer('is_stretch', { mode: 'boolean' }).notNull().default(false),
    benchType: text('bench_type', { enum: ['none', 'flat', 'incline', 'decline', 'upright'] })
      .notNull()
      .default('none'),
    instructions: text('instructions', { mode: 'json' }).$type<string[]>(),
    customMediaUri: text('custom_media_uri'),
    customMediaType: text('custom_media_type', { enum: ['image', 'gif', 'video'] }),
    archived: integer('archived', { mode: 'boolean' }).notNull().default(false),
  },
  t => [index('exercises_wg_id_idx').on(t.wgId)],
);

export const routines = sqliteTable('routines', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  notes: text('notes'),
  isStarter: integer('is_starter', { mode: 'boolean' }).notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export const routineItems = sqliteTable(
  'routine_items',
  {
    id: text('id').primaryKey(),
    routineId: text('routine_id')
      .notNull()
      .references(() => routines.id, { onDelete: 'cascade' }),
    exerciseId: text('exercise_id')
      .notNull()
      .references(() => exercises.id),
    sortOrder: integer('sort_order').notNull(),
    targetSets: integer('target_sets').notNull().default(3),
    repMin: integer('rep_min').notNull().default(8),
    repMax: integer('rep_max').notNull().default(12),
    restSec: integer('rest_sec').notNull().default(90),
    supersetGroup: text('superset_group'),
  },
  t => [index('routine_items_routine_idx').on(t.routineId)],
);

export const sessions = sqliteTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    routineId: text('routine_id').references(() => routines.id, { onDelete: 'set null' }),
    name: text('name').notNull(),
    startedAt: integer('started_at').notNull(),
    endedAt: integer('ended_at'),
    notes: text('notes'),
    bodyWeightKg: real('body_weight_kg'),
  },
  t => [index('sessions_started_idx').on(t.startedAt)],
);

/** Ordered exercise slots inside a session (app addition, see docs/decisions.md). */
export const sessionExercises = sqliteTable(
  'session_exercises',
  {
    id: text('id').primaryKey(),
    sessionId: text('session_id')
      .notNull()
      .references(() => sessions.id, { onDelete: 'cascade' }),
    exerciseId: text('exercise_id')
      .notNull()
      .references(() => exercises.id),
    sortOrder: integer('sort_order').notNull(),
    restSec: integer('rest_sec').notNull().default(90),
    repMin: integer('rep_min'),
    repMax: integer('rep_max'),
    supersetGroup: text('superset_group'),
  },
  t => [index('session_exercises_session_idx').on(t.sessionId)],
);

export const setLogs = sqliteTable(
  'set_logs',
  {
    id: text('id').primaryKey(),
    sessionId: text('session_id')
      .notNull()
      .references(() => sessions.id, { onDelete: 'cascade' }),
    sessionExerciseId: text('session_exercise_id').references(() => sessionExercises.id, {
      onDelete: 'cascade',
    }),
    exerciseId: text('exercise_id')
      .notNull()
      .references(() => exercises.id),
    setIndex: integer('set_index').notNull(),
    type: text('type', { enum: ['warmup', 'normal', 'drop', 'failure'] })
      .notNull()
      .default('normal'),
    weightKg: real('weight_kg').notNull().default(0),
    reps: integer('reps').notNull().default(0),
    rpe: real('rpe'),
    /** Null while the set is planned but not yet ticked. */
    completedAt: integer('completed_at'),
    isPr: integer('is_pr', { mode: 'boolean' }).notNull().default(false),
  },
  t => [
    index('set_logs_session_idx').on(t.sessionId),
    index('set_logs_exercise_idx').on(t.exerciseId, t.completedAt),
  ],
);

export const bodyWeight = sqliteTable('body_weight', {
  id: text('id').primaryKey(),
  date: text('date').notNull(),
  weightKg: real('weight_kg').notNull(),
});

export const journalEntries = sqliteTable('journal_entries', {
  id: text('id').primaryKey(),
  date: text('date').notNull(),
  title: text('title'),
  body: text('body').notNull(),
  mood: integer('mood'),
  sessionId: text('session_id').references(() => sessions.id, { onDelete: 'set null' }),
  createdAt: integer('created_at')
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const foods = sqliteTable('foods', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  kcalPer100g: real('kcal_per_100g').notNull(),
  proteinPer100g: real('protein_per_100g').notNull(),
  carbsPer100g: real('carbs_per_100g').notNull(),
  fatPer100g: real('fat_per_100g').notNull(),
  source: text('source', { enum: ['user', 'usda'] }).notNull(),
  servingG: real('serving_g'),
});

export const foodLogs = sqliteTable('food_logs', {
  id: text('id').primaryKey(),
  date: text('date').notNull(),
  foodId: text('food_id')
    .notNull()
    .references(() => foods.id),
  grams: real('grams').notNull(),
  meal: text('meal', { enum: ['breakfast', 'lunch', 'dinner', 'snack'] }).notNull(),
});

export type ExerciseRow = typeof exercises.$inferSelect;
export type NewExerciseRow = typeof exercises.$inferInsert;
export type RoutineRow = typeof routines.$inferSelect;
export type RoutineItemRow = typeof routineItems.$inferSelect;
export type SessionRow = typeof sessions.$inferSelect;
export type SessionExerciseRow = typeof sessionExercises.$inferSelect;
export type SetLogRow = typeof setLogs.$inferSelect;
export type BodyWeightRow = typeof bodyWeight.$inferSelect;
export type JournalEntryRow = typeof journalEntries.$inferSelect;
