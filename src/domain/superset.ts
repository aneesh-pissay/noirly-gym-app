/**
 * Decides what happens after a set is ticked in a live session.
 * Supersets alternate between their exercises and only rest after the last one.
 */
export type SlotState = {
  id: string;
  supersetGroup: string | null;
  /** Sets still to do in this slot, counted after the set that was just completed. */
  remaining: number;
};

export type NextStep = {
  startRest: boolean;
  /** The slot the user should do next, if any is left. */
  nextSlotId: string | null;
};

function firstWithRemaining(slots: SlotState[], from = 0): SlotState | undefined {
  return slots.slice(from).find(s => s.remaining > 0);
}

export function afterSetCompleted(slots: SlotState[], completedSlotId: string): NextStep {
  const idx = slots.findIndex(s => s.id === completedSlotId);
  if (idx < 0) {
    return { startRest: false, nextSlotId: null };
  }
  const slot = slots[idx];
  const anyLeft = slots.some(s => s.remaining > 0);

  if (!slot.supersetGroup) {
    const next =
      slot.remaining > 0 ? slot : firstWithRemaining(slots, idx + 1) ?? firstWithRemaining(slots);
    return { startRest: anyLeft, nextSlotId: next?.id ?? null };
  }

  const group = slots.filter(s => s.supersetGroup === slot.supersetGroup);
  const posInGroup = group.findIndex(s => s.id === slot.id);
  const laterInRound = group.slice(posInGroup + 1).find(s => s.remaining > 0);
  if (laterInRound) {
    return { startRest: false, nextSlotId: laterInRound.id };
  }
  const nextRound = group.find(s => s.remaining > 0);
  if (nextRound) {
    return { startRest: true, nextSlotId: nextRound.id };
  }
  const lastGroupIdx = slots.indexOf(group[group.length - 1]);
  const after = firstWithRemaining(slots, lastGroupIdx + 1) ?? firstWithRemaining(slots);
  return { startRest: anyLeft, nextSlotId: after?.id ?? null };
}
