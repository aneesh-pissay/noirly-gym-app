/**
 * In-memory copy of the exercise table for fast filtering in the library and picker.
 * Call refreshCatalog() after creating, editing or archiving an exercise.
 */
import { create } from 'zustand';
import { listExercises } from '@/db/repos/exercises';
import type { ExerciseRow } from '@/db/schema';

type CatalogState = {
  exercises: ExerciseRow[];
  byId: Record<string, ExerciseRow>;
  loaded: boolean;
  refresh: () => Promise<void>;
};

export const useCatalog = create<CatalogState>(set => ({
  exercises: [],
  byId: {},
  loaded: false,
  refresh: async () => {
    const rows = await listExercises({ includeArchived: true });
    set({
      exercises: rows.filter(r => !r.archived),
      byId: Object.fromEntries(rows.map(r => [r.id, r])),
      loaded: true,
    });
  },
}));

export const refreshCatalog = () => useCatalog.getState().refresh();
