/** Hands the exercise picker's selection back to the routine editor. */
import { create } from 'zustand';

type PickerState = {
  result: string[] | null;
  setResult: (ids: string[]) => void;
  take: () => string[] | null;
};

export const usePicker = create<PickerState>((set, get) => ({
  result: null,
  setResult: ids => set({ result: ids }),
  take: () => {
    const r = get().result;
    set({ result: null });
    return r;
  },
}));
