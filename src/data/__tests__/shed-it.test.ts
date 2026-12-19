import { SHED_IT_DAYS, shedItDay, shedItPlaylist } from '../shed-it';

describe('Shed It program', () => {
  it('has seven days in each of weeks 1 and 2, with day 7 as rest', () => {
    for (const week of [1, 2]) {
      const days = SHED_IT_DAYS.filter(d => d.week === week).map(d => d.day);
      expect(days).toEqual([1, 2, 3, 4, 5, 6, 7]);
      expect(shedItDay(week, 7)?.focus).toBe('rest');
    }
  });

  it('gives every session two blocks and every video a valid YouTube id', () => {
    for (const d of SHED_IT_DAYS.filter(x => x.focus !== 'rest')) {
      expect(d.minutes).toBe(30);
      expect(d.blocks).toHaveLength(2);
      for (const b of d.blocks) {
        expect(b.exercises.length).toBeGreaterThan(0);
        for (const e of b.exercises) {
          if (e.video) {
            expect(e.video.youtubeId).toMatch(/^[A-Za-z0-9_-]{11}$/);
            expect(['cult', 'youtube']).toContain(e.video.source);
          }
        }
      }
    }
  });

  it('lists only exercises with videos in the playlist', () => {
    const day = shedItDay(1, 3)!;
    const playlist = shedItPlaylist(day);
    expect(playlist.every(p => p.exercise.video !== null)).toBe(true);
    expect(playlist.map(p => p.exercise.name)).not.toContain('Step Froggers');
  });
});
