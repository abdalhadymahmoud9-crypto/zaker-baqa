// Pure logic for ذاكر بقا: study plan maths, spaced repetition, the search and the bot
// matching, deterministic option shuffling and progress backup. Kept out of the UI so it
// can be tested without a browser.

export type Lesson = { id: string; subject: string; chTitle?: string; grade?: string; part: string; ch: number; num: string; title: string; bookPage: number; book: string; search: string; video?: { id: string; url: string; channel: string; note: string } };
export type Q = { id: string; lesson: string; text: string; options: string[]; answer: number; why: string; src: string };
export type Profile = { name: string; grade: '' | 'g1' | 'g2'; track: string; hours: number; date: string; hard: string[]; style: string };
export type Due = Record<string, { step: number; next: string }>;

// ---- dates ----
export const INTERVALS = [1, 3, 7, 14, 30];
export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (s: string, n: number) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
// Consecutive days with activity, counting back from today (or from yesterday if today is still empty).
export function streakOf(log: Record<string, number>, today = ymd(new Date())) {
  let s = 0, d = today;
  if (!log[d]) d = addDays(d, -1);
  while (log[d]) { s++; d = addDays(d, -1); }
  return s;
}
// The next review step after a lesson is reviewed: 1, 3, 7, 14, 30 days, then it graduates.
export function nextDue(step: number, today = ymd(new Date())): { step: number; next: string } | null {
  const s = step + 1;
  if (s >= INTERVALS.length) return null;
  return { step: s, next: addDays(today, INTERVALS[s]) };
}
export const dueIds = (due: Due, today = ymd(new Date())) => Object.keys(due).filter((id) => due[id].next <= today);

// ---- study plan ----
export type Plan = { date: string; hours: number };
export function planStats(plan: Plan, total: number, doneCount: number, now = Date.now()) {
  const days = plan.date ? Math.ceil((new Date(plan.date + 'T00:00:00').getTime() - now) / 86400000) : 0;
  const left = Math.max(0, total - doneCount);
  const per = days > 0 ? Math.ceil(left / days) : 0;
  const minutesPerLesson = per > 0 ? Math.round((plan.hours * 60) / per) : 0;
  return { days, left, per, minutesPerLesson };
}

// ---- Arabic-aware text matching (used by search and by بكالورياوي) ----
export const norm = (t: string) => t.replace(/[\u064B-\u0652\u0640]/g, '').replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();
const STOP = new Set(['ما', 'هو', 'هي', 'ماذا', 'يعني', 'ايه', 'اي', 'في', 'من', 'علي', 'عن', 'الي', 'او', 'ان', 'هل', 'كيف', 'ازاي', 'لماذا', 'شرح', 'اشرح', 'لي', 'لو', 'سمحت', 'قانون', 'درس']);
export const toks = (t: string) => norm(t).split(/[^a-z0-9\u0621-\u064A]+/).filter((w) => w.length > 1 && !STOP.has(w)).map((w) => w.replace(/^(ال|وال|بال|لل)/, ''));

export function searchLessons(query: string, lessons: Lesson[], limit = 25) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  return lessons.filter((l) => (l.title + ' ' + (l.chTitle || '')).toLowerCase().includes(q)).slice(0, limit);
}

// The bot only answers from the platform's own lesson titles, inside the chosen subject.
export function botMatch(query: string, lessons: Lesson[], subjectId: string, questions: Q[] = []) {
  const qt = toks(query);
  const scored = lessons
    .filter((l) => l.subject === subjectId)
    .map((l) => {
      const lt = toks(l.title);
      const s = qt.filter((w) => lt.some((x) => x === w || (w.length > 3 && (x.startsWith(w) || w.startsWith(x))))).length;
      return { l, s };
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3);
  const ids = scored.map((x) => x.l.id);
  return { lessons: scored.map((x) => x.l), questionIds: questions.filter((q) => ids.includes(q.lesson)).map((q) => q.id) };
}

// ---- deterministic option shuffle ----
// Every question used to put the right answer first (72 of 80), which teaches the wrong habit.
// The order is now shuffled per question, seeded by its id, so it is stable across visits and
// a stored answer index keeps meaning the same option.
function seedOf(text: string) { let h = 2166136261; for (const ch of text) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function orderOf(n: number, seed: string) {
  const rnd = (() => { let x = seedOf(seed) || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 100000) / 100000; }; })();
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return order;
}
export function shuffleOptions(q: Pick<Q, 'id' | 'options' | 'answer'>) {
  const order = orderOf(q.options.length, q.id);
  return { options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

// ---- progress backup ----
export type Progress = { version: 1; exportedAt: string; done: string[]; answers: Record<string, number>; notes: Record<string, string>; due: Due; log: Record<string, number>; plan: Plan; profile: Profile | null };
export function exportProgress(p: Omit<Progress, 'version' | 'exportedAt'>): string {
  return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), ...p }, null, 1);
}
const isRec = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export type ImportResult = { ok: boolean; data?: Partial<Progress>; error?: string };
export function importProgress(text: string): ImportResult {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return { ok: false, error: 'الملف مش JSON صالح.' }; }
  if (!isRec(raw)) return { ok: false, error: 'الملف مش نسخة تقدّم من ذاكر بقا.' };
  if (raw.version !== 1) return { ok: false, error: 'نسخة الملف مش معروفة.' };
  const out: Partial<Progress> = {};
  if (Array.isArray(raw.done) && raw.done.every((x) => typeof x === 'string')) out.done = raw.done as string[];
  else if (raw.done !== undefined) return { ok: false, error: 'قائمة الدروس اللي خلصتها بايظة.' };
  for (const k of ['answers', 'notes', 'log'] as const) {
    const v = raw[k];
    if (v === undefined) continue;
    if (!isRec(v)) return { ok: false, error: 'في جزء من التقدّم بايظ.' };
    const vals = Object.values(v);
    if (k === 'answers' && !vals.every((x) => typeof x === 'number')) return { ok: false, error: 'الإجابات بايظة.' };
    if (!vals.every((x) => typeof x === 'string' || typeof x === 'number')) return { ok: false, error: 'في جزء من التقدّم بايظ.' };
    (out as Record<string, unknown>)[k] = v;
  }
  if (raw.due !== undefined) {
    if (!isRec(raw.due)) return { ok: false, error: 'مواعيد المراجعة بايظة.' };
    for (const v of Object.values(raw.due)) {
      if (!isRec(v) || typeof v.step !== 'number' || typeof v.next !== 'string') return { ok: false, error: 'مواعيد المراجعة بايظة.' };
    }
    out.due = raw.due as Due;
  }
  if (raw.plan !== undefined) {
    if (!isRec(raw.plan) || typeof raw.plan.date !== 'string' || typeof raw.plan.hours !== 'number') return { ok: false, error: 'خطة المذاكرة بايظة.' };
    out.plan = { date: raw.plan.date, hours: raw.plan.hours };
  }
  if (raw.profile !== undefined) {
    if (raw.profile === null) out.profile = null;
    else if (isRec(raw.profile) && typeof raw.profile.name === 'string') out.profile = raw.profile as unknown as Profile;
    else return { ok: false, error: 'بيانات حسابك بايظة.' };
  }
  if (!Object.keys(out).length) return { ok: false, error: 'الملف مفيهوش تقدّم.' };
  return { ok: true, data: out };
}

// ---- deep links: #/lesson/<id>, #/subject/<id> ----
export type Route = { name: 'home' } | { name: 'study' } | { name: 'subject'; id: string } | { name: 'lesson'; id: string } | { name: 'review' } | { name: 'exam' } | { name: 'me' } | { name: 'bot' };
const PAGES = ['home', 'study', 'review', 'exam', 'me', 'bot'];
export function parseHash(hash: string): Route | null {
  const m = /^#\/([a-z]+)(?:\/(.+))?$/.exec(hash || '');
  if (!m) return null;
  const [, page, id] = m;
  if (id && (page === 'lesson' || page === 'subject')) return { name: page, id: decodeURIComponent(id) } as Route;
  if (PAGES.includes(page)) return { name: page } as Route;
  return null;
}
export function hashOf(v: Route) {
  if (v.name === 'lesson' || v.name === 'subject') return `#/${v.name}/${encodeURIComponent(v.id)}`;
  return `#/${v.name}`;
}
