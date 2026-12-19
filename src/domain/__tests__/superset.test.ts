import { afterSetCompleted, type SlotState } from '../superset';

const slots = (...s: Array<[string, string | null, number]>): SlotState[] =>
  s.map(([id, supersetGroup, remaining]) => ({ id, supersetGroup, remaining }));

describe('afterSetCompleted', () => {
  it('rests and stays on a normal exercise with sets left', () => {
    expect(afterSetCompleted(slots(['a', null, 2], ['b', null, 3]), 'a')).toEqual({
      startRest: true,
      nextSlotId: 'a',
    });
  });

  it('moves to the next exercise when one is finished', () => {
    expect(afterSetCompleted(slots(['a', null, 0], ['b', null, 3]), 'a')).toEqual({
      startRest: true,
      nextSlotId: 'b',
    });
  });

  it('alternates inside a superset without resting', () => {
    expect(afterSetCompleted(slots(['a', 'X', 2], ['b', 'X', 3]), 'a')).toEqual({
      startRest: false,
      nextSlotId: 'b',
    });
  });

  it('rests after the last exercise of the superset round', () => {
    expect(afterSetCompleted(slots(['a', 'X', 2], ['b', 'X', 2]), 'b')).toEqual({
      startRest: true,
      nextSlotId: 'a',
    });
  });

  it('handles uneven supersets', () => {
    expect(afterSetCompleted(slots(['a', 'X', 1], ['b', 'X', 0]), 'a')).toEqual({
      startRest: true,
      nextSlotId: 'a',
    });
  });

  it('leaves the superset when it is done', () => {
    expect(afterSetCompleted(slots(['a', 'X', 0], ['b', 'X', 0], ['c', null, 3]), 'b')).toEqual({
      startRest: true,
      nextSlotId: 'c',
    });
  });

  it('does not rest after the very last set', () => {
    expect(afterSetCompleted(slots(['a', null, 0]), 'a')).toEqual({
      startRest: false,
      nextSlotId: null,
    });
  });
});
