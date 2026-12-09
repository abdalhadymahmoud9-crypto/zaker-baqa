import { describe, it, expect } from 'vitest';
import { LESSONS } from './data';
import { QUESTIONS } from './questions';
import { SUBJECTS, PLANS, CHAPTERS, TRACKS } from './catalog';

describe('lessons', () => {
  it('has the whole catalogue', () => {
    expect(LESSONS.length).toBeGreaterThan(700);
  });

  it('has no duplicate lesson ids', () => {
    const ids = LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every lesson is complete', () => {
    for (const l of LESSONS) {
      expect(l.id, JSON.stringify(l).slice(0, 80)).toMatch(/^[A-Za-z0-9._-]+$/);
      expect(l.subject).toBeTruthy();
      expect(l.part).toBeTruthy();
      expect(l.title.trim().length).toBeGreaterThanOrEqual(2); // 复习 is a valid 2-char CJK title
      expect(l.num).toBeTruthy();
      expect(Number.isInteger(l.ch)).toBe(true);
    }
  });

  it('every lesson links to the official book on https, with a real page number', () => {
    for (const l of LESSONS) {
      expect(l.book, l.id).toMatch(/^https:\/\//);
      expect(l.search, l.id).toMatch(/^https:\/\//);
      expect(l.bookPage, l.id).toBeGreaterThan(0);
    }
  });

  it('every video link is a YouTube watch link that matches its id', () => {
    for (const l of LESSONS) {
      if (!l.video) continue;
      expect(l.video.url, l.id).toBe(`https://www.youtube.com/watch?v=${l.video.id}`);
      expect(l.video.id, l.id).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(l.video.channel.trim().length, l.id).toBeGreaterThan(0);
    }
  });

  it('every lesson belongs to a subject the app lists', () => {
    const known = new Set(SUBJECTS.map((s) => s.id));
    for (const l of LESSONS) expect(known.has(l.subject), `${l.id} -> ${l.subject}`).toBe(true);
  });

  it('every listed subject has at least one lesson', () => {
    const used = new Set(LESSONS.map((l) => l.subject));
    for (const s of SUBJECTS) expect(used.has(s.id), s.id).toBe(true);
  });
});

describe('plans', () => {
  it('every track in the picker has a plan', () => {
    for (const t of TRACKS) expect(PLANS[t], t).toBeTruthy();
    expect(PLANS['g1']).toBeTruthy();
  });

  it('every subject in a plan exists, and no subject is left out of every plan', () => {
    const known = new Set(SUBJECTS.map((s) => s.id));
    const planned = new Set<string>();
    for (const [key, plan] of Object.entries(PLANS)) {
      for (const sec of plan.secs) for (const id of sec.ids) {
        expect(known.has(id), `${key} -> ${id}`).toBe(true);
        planned.add(id);
      }
    }
    for (const s of SUBJECTS) expect(planned.has(s.id), s.id).toBe(true);
  });

  it('every chapter title points at a chapter that exists in the lessons', () => {
    for (const key of Object.keys(CHAPTERS)) {
      const [subject, part, ch] = key.split('|');
      const found = LESSONS.some((l) => l.subject === subject && l.part === part && l.ch === Number(ch));
      expect(found, key).toBe(true);
    }
  });
});

describe('question bank', () => {
  it('has a real bank', () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(80);
  });

  it('has no duplicate question ids', () => {
    const ids = QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every question is complete and answerable', () => {
    const lessons = new Set(LESSONS.map((l) => l.id));
    for (const q of QUESTIONS) {
      expect(q.text.trim().length, q.id).toBeGreaterThan(10);
      expect(q.options.length, q.id).toBe(4);
      expect(new Set(q.options).size, q.id).toBe(4);
      for (const o of q.options) expect(o.trim().length, q.id).toBeGreaterThan(0);
      expect(Number.isInteger(q.answer), q.id).toBe(true);
      expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
      expect(q.answer, q.id).toBeLessThan(4);
      expect(q.why.trim().length, q.id).toBeGreaterThan(10);
      expect(q.src.trim().length, q.id).toBeGreaterThan(3);
      expect(lessons.has(q.lesson), `${q.id} -> ${q.lesson}`).toBe(true);
    }
  });

  it('covers several subjects, not just one', () => {
    const subjects = new Set(QUESTIONS.map((q) => LESSONS.find((l) => l.id === q.lesson)!.subject));
    expect(subjects.size).toBeGreaterThanOrEqual(4);
  });
});
