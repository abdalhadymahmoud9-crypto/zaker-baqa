import { describe, it, expect } from 'vitest';
import { INTERVALS, ymd, addDays, streakOf, nextDue, dueIds, planStats, searchLessons, botMatch, shuffleOptions, exportProgress, importProgress, parseHash, hashOf, norm, toks } from './logic';
import { LESSONS } from './data';
import { QUESTIONS } from './questions';

describe('dates and streaks', () => {
  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2026-01-31', 30)).toBe('2026-03-02');
  });

  it('counts a streak back from today', () => {
    const log = { '2026-12-07': 1, '2026-12-08': 2, '2026-12-09': 1 };
    expect(streakOf(log, '2026-12-09')).toBe(3);
  });

  it('counts from yesterday when today is still empty', () => {
    const log = { '2026-12-07': 1, '2026-12-08': 1 };
    expect(streakOf(log, '2026-12-09')).toBe(2);
    expect(streakOf({}, '2026-12-09')).toBe(0);
  });

  it('breaks the streak on a missed day', () => {
    const log = { '2026-12-05': 1, '2026-12-07': 1, '2026-12-08': 1, '2026-12-09': 1 };
    expect(streakOf(log, '2026-12-09')).toBe(3);
  });
});

describe('spaced repetition', () => {
  it('moves 1, 3, 7, 14, 30 days and then graduates', () => {
    expect(nextDue(0, '2026-12-09')).toEqual({ step: 1, next: addDays('2026-12-09', 3) });
    expect(nextDue(1, '2026-12-09')).toEqual({ step: 2, next: addDays('2026-12-09', 7) });
    expect(nextDue(2, '2026-12-09')).toEqual({ step: 3, next: addDays('2026-12-09', 14) });
    expect(nextDue(3, '2026-12-09')).toEqual({ step: 4, next: addDays('2026-12-09', 30) });
    expect(nextDue(4, '2026-12-09')).toBeNull();
    expect(INTERVALS).toEqual([1, 3, 7, 14, 30]);
  });

  it('lists only the lessons due today or earlier', () => {
    const due = { a: { step: 0, next: '2026-12-01' }, b: { step: 1, next: '2026-12-09' }, c: { step: 2, next: '2026-12-20' } };
    expect(dueIds(due, '2026-12-09').sort()).toEqual(['a', 'b']);
  });
});

describe('study plan', () => {
  const now = new Date('2026-12-09T08:00:00').getTime();
  it('turns an exam date into lessons per day', () => {
    const st = planStats({ date: '2026-12-19', hours: 4 }, 100, 20, now);
    expect(st.days).toBe(10);
    expect(st.left).toBe(80);
    expect(st.per).toBe(8);
    expect(st.minutesPerLesson).toBe(30);
  });
  it('never asks for more lessons than are left', () => {
    const st = planStats({ date: '2026-12-10', hours: 2 }, 10, 10, now);
    expect(st.left).toBe(0);
    expect(st.per).toBe(0);
    expect(st.minutesPerLesson).toBe(0);
  });
  it('returns no plan without a date or after it', () => {
    expect(planStats({ date: '', hours: 3 }, 10, 0, now).days).toBe(0);
    expect(planStats({ date: '2026-12-01', hours: 3 }, 10, 0, now).per).toBe(0);
  });
});

describe('search and the bot', () => {
  it('normalises Arabic letters before matching', () => {
    expect(norm('إجابة')).toBe('اجابه');
    expect(toks('شرح درس المتجهات')).toEqual(['متجهات']);
  });

  it('finds a lesson by its title', () => {
    const hit = searchLessons('متجهات السرعة', LESSONS);
    expect(hit.length).toBeGreaterThan(0);
    expect(hit[0].title).toContain('متجهات');
  });

  it('ignores a one-letter query and caps the list', () => {
    expect(searchLessons('م', LESSONS)).toEqual([]);
    expect(searchLessons('ال', LESSONS, 3).length).toBeLessThanOrEqual(3);
  });

  it('the bot answers inside the chosen subject only', () => {
    const phys = botMatch('متجهات السرعة', LESSONS, 'physics', QUESTIONS);
    expect(phys.lessons.length).toBeGreaterThan(0);
    for (const l of phys.lessons) expect(l.subject).toBe('physics');
    const other = botMatch('متجهات السرعة', LESSONS, 'history', QUESTIONS);
    expect(other.lessons).toEqual([]);
  });

  it('the bot offers the questions of the lessons it found', () => {
    const hit = botMatch('متجهات السرعة', LESSONS, 'physics', QUESTIONS);
    const ids = new Set(hit.lessons.map((l) => l.id));
    for (const qid of hit.questionIds) expect(ids.has(QUESTIONS.find((q) => q.id === qid)!.lesson)).toBe(true);
  });
});

describe('option shuffle', () => {
  it('keeps the same four options and the same right answer', () => {
    const q = QUESTIONS[0];
    const { options, answer } = shuffleOptions(q);
    expect([...options].sort()).toEqual([...q.options].sort());
    expect(options[answer]).toBe(q.options[q.answer]);
  });

  it('is stable for the same question id', () => {
    for (const q of QUESTIONS.slice(0, 20)) expect(shuffleOptions(q)).toEqual(shuffleOptions(q));
  });

  it('does not leave the right answer in the first slot for the whole bank', () => {
    const positions = QUESTIONS.map((q) => shuffleOptions(q).answer);
    const first = positions.filter((p) => p === 0).length;
    expect(first).toBeLessThan(QUESTIONS.length * 0.5);
    expect(new Set(positions).size).toBe(4);
  });
});

describe('progress backup', () => {
  const state = {
    done: ['phys1-1-1', 'ar1-1'],
    answers: { p1a: 2 },
    notes: { 'phys1-1-1': 'ملاحظة' },
    due: { 'phys1-1-1': { step: 1, next: '2026-12-12' } },
    log: { '2026-12-09': 3 },
    plan: { date: '2027-06-01', hours: 3 },
    profile: { name: 'سكار', grade: 'g2' as const, track: 'هندسة وعلوم الحاسب', hours: 3, date: '2027-06-01', hard: ['physics'], style: 'فيديوهات' },
  };

  it('round-trips a full backup', () => {
    const text = exportProgress(state);
    const back = importProgress(text);
    expect(back.ok).toBe(true);
    expect(back.data!.done).toEqual(state.done);
    expect(back.data!.answers).toEqual(state.answers);
    expect(back.data!.notes).toEqual(state.notes);
    expect(back.data!.due).toEqual(state.due);
    expect(back.data!.plan).toEqual(state.plan);
    expect(back.data!.profile).toEqual(state.profile);
  });

  it('refuses files that are not a backup', () => {
    expect(importProgress('not json').ok).toBe(false);
    expect(importProgress('[]').ok).toBe(false);
    expect(importProgress('{"version":2}').ok).toBe(false);
    expect(importProgress('{"version":1}').ok).toBe(false);
  });

  it('refuses a backup with a broken part', () => {
    expect(importProgress('{"version":1,"done":[1,2]}').ok).toBe(false);
    expect(importProgress('{"version":1,"answers":{"a":"x"}}').ok).toBe(false);
    expect(importProgress('{"version":1,"due":{"a":{"step":"1"}}}').ok).toBe(false);
    expect(importProgress('{"version":1,"plan":{"date":1}}').ok).toBe(false);
  });

  it('accepts a partial backup', () => {
    const r = importProgress('{"version":1,"done":["phys1-1-1"]}');
    expect(r.ok).toBe(true);
    expect(r.data).toEqual({ done: ['phys1-1-1'] });
  });
});

describe('deep links', () => {
  it('round-trips a lesson and a subject link', () => {
    expect(parseHash(hashOf({ name: 'lesson', id: 'phys1-1-1' }))).toEqual({ name: 'lesson', id: 'phys1-1-1' });
    expect(parseHash(hashOf({ name: 'subject', id: 'math' }))).toEqual({ name: 'subject', id: 'math' });
  });
  it('reads the plain tabs', () => {
    for (const p of ['home', 'study', 'review', 'exam', 'me', 'bot'] as const) {
      expect(parseHash(`#/${p}`)).toEqual({ name: p });
    }
  });
  it('ignores an unknown or empty hash', () => {
    expect(parseHash('')).toBeNull();
    expect(parseHash('#/nope')).toBeNull();
    expect(parseHash('#/lesson')).toBeNull();
    expect(parseHash('#')).toBeNull();
  });
  it('decodes an Arabic id', () => {
    expect(parseHash(hashOf({ name: 'lesson', id: 'درس-1' }))).toEqual({ name: 'lesson', id: 'درس-1' });
  });
});
