// The catalogue: which subjects exist, how they are grouped into tracks, the chapter titles
// the books use, and the revision links. Kept out of App.tsx so the data can be checked by tests.
import { LESSONS, type Lesson } from './data';

export type SubjId = string;
export const GROUPS = [{ id: 'tb', title: 'تانية بكالوريا · مسار الطب وعلوم الحياة' }, { id: 'xb', title: 'مواد بكالوريا إضافية' }, { id: 'g1', title: 'أولى ثانوي · الترم الأول' }];
export const SUBJECTS = [
  { id: 'physics', title: 'الفيزياء', note: 'الجزءان الأول والثاني', group: 'tb' },
  { id: 'math', title: 'الرياضيات', note: 'الجزءان الأول والثاني', group: 'tb' },
  { id: 'arabic', title: 'اللغة العربية', note: 'الجزءان الأول والثاني', group: 'tb' },
  { id: 'history', title: 'التاريخ', note: 'الجزءان الأول والثاني', group: 'tb' },
  { id: 'english', title: 'اللغة الإنجليزية', note: 'الجزءان الأول والثاني (الكتاب بالإنجليزي)', group: 'tb' },
  { id: 'chemistry', title: 'الكيمياء', note: 'كتب البكالوريا الرسمية', group: 'xb' },
  { id: 'programming', title: 'البرمجة والذكاء الاصطناعي', note: 'كتب البكالوريا الرسمية', group: 'xb' },
  { id: 'psychology', title: 'علم النفس', note: 'كتب البكالوريا الرسمية', group: 'xb' },
  { id: 'business', title: 'مبادئ الأعمال', note: 'وحدات الكتاب فقط (مفيش دروس في الفهرس)', group: 'xb' },
  { id: 'accounting', title: 'المحاسبة', note: 'وحدات الكتاب، أرقام الصفحات مطابقة لفهرس الكتاب', group: 'xb' },
  { id: 'french1', title: 'الفرنسية (لغة أولى)', note: 'وحدات الكتاب فقط', group: 'xb' },
  { id: 'french2', title: 'الفرنسية (لغة ثانية)', note: 'دروس الكتاب', group: 'xb' },
  { id: 'german2', title: 'الألمانية (لغة ثانية)', note: 'دروس الكتاب', group: 'xb' },
  { id: 'spanish2', title: 'الإسبانية (لغة ثانية)', note: 'الجزء الأول، وحدات فقط', group: 'xb' },
  { id: 'italian2', title: 'الإيطالية (لغة ثانية)', note: 'الجزء الأول، وحدات فقط', group: 'xb' },
  { id: 'chinese2', title: 'الصينية (لغة ثانية)', note: '٣ مجموعات حسب صفحات الكتاب (تحتاج مراجعة)', group: 'xb' },
  { id: 'g1-math', title: 'الرياضيات', note: 'الترم الأول', group: 'g1' },
  { id: 'g1-arabic', title: 'اللغة العربية', note: 'الترم الأول', group: 'g1' },
  { id: 'g1-english', title: 'اللغة الإنجليزية', note: 'الترم الأول', group: 'g1' },
  { id: 'g1-science', title: 'العلوم المتكاملة', note: 'الترم الأول', group: 'g1' },
  { id: 'g1-ict', title: 'تكنولوجيا المعلومات والاتصالات', note: 'الترم الأول', group: 'g1' },
  { id: 'g1-philosophy', title: 'الفلسفة والمنطق', note: 'الترم الأول (الفصول فقط)', group: 'g1' },
  { id: 'g1-history', title: 'التاريخ', note: 'الترم الأول', group: 'g1' },
  { id: 'g1-islamic', title: 'التربية الإسلامية', note: 'الترم الأول والثاني', group: 'g1' },
  { id: 'g1-nahw', title: 'النحو والصرف', note: 'الترم الأول', group: 'g1' },
  { id: 'g1-christian', title: 'التربية المسيحية', note: 'الترم الأول', group: 'g1' },
  { id: 'g1-english2', title: 'اللغة الإنجليزية (لغة ثانية)', note: 'الترم الأول', group: 'g1' },
  { id: 'g1-french2', title: 'الفرنسية (لغة ثانية)', note: 'وحدات فقط', group: 'g1' },
  { id: 'g1-story', title: 'قصة عنترة', note: 'الترم الأول', group: 'g1' },
];

export const CHAPTERS: Record<string, string> = {
  'english|الجزء الأول|1': 'Concept 1: Well-being', 'english|الجزء الأول|2': 'Concept 2: Experiences', 'english|الجزء الأول|3': 'Concept 3: Identity', 'english|الجزء الأول|4': 'Concept 4: Consumption and Choice', 'english|الجزء الأول|5': 'Concept 5: Sharing the Planet', 'english|الجزء الثاني|6': 'Concept 6: A World for All', 'english|الجزء الثاني|7': 'Concept 7: Passion and Purpose', 'english|الجزء الثاني|8': 'Concept 8: Identity Across Time', 'english|الجزء الثاني|9': 'Concept 9: Belonging and Well-being', 'english|الجزء الثاني|10': 'Concept 10: Invisible Consumption',
  'history|الجزء الأول|1': 'مصر بين الماضي والحاضر', 'history|الجزء الأول|2': 'تحولات القوة وبناء الوعي بمصر', 'history|الجزء الأول|3': 'مصر وقضايا التحرر الوطني', 'history|الجزء الثاني|4': 'الحربان العالميتان وتحولات النظام الدولي', 'history|الجزء الثاني|5': 'مصر والقضية الفلسطينية', 'history|الجزء الثاني|6': 'السلام العالمي بين الواقع والمأمول',
  'arabic|الجزء الأول|1': 'العلم والضمير', 'arabic|الجزء الأول|2': 'سلطان الكلمة الرقمية', 'arabic|الجزء الأول|3': 'الإنسان وكرامته', 'arabic|الجزء الثاني|4': 'بناء الوعي', 'arabic|الجزء الثاني|5': 'فن التفاوض والقيادة', 'arabic|الجزء الثاني|6': 'الثقافة أسلوب حياة',
  'physics|الجزء الأول|1': 'الميكانيكا (القوى والحركة)', 'physics|الجزء الأول|2': 'الحركة الاهتزازية والموجات',
  'physics|الجزء الثاني|1': 'الغازات والحرارة', 'physics|الجزء الثاني|2': 'الكهرباء الساكنة', 'physics|الجزء الثاني|3': 'التيار الكهربي والدوائر',
  'physics|الجزء الثاني|4': 'المغناطيسية والحث الكهرومغناطيسي', 'physics|الجزء الثاني|5': 'الطبيعة الكمية للضوء والمادة',
  'math|الجزء الأول|1': 'البراهين الجبرية', 'math|الجزء الأول|2': 'المتتابعات', 'math|الجزء الأول|3': 'الأعداد المركّبة والمعادلات', 'math|الجزء الأول|4': 'الهندسة والمعادلات',
  'math|الجزء الثاني|5': 'الدوال المثلثية', 'math|الجزء الثاني|6': 'الأسس واللوغاريتمات', 'math|الجزء الثاني|7': 'التفاضل والتكامل', 'math|الجزء الثاني|8': 'المتغيّرات العشوائية',
};
export const REVISIONS = [
  { title: 'مراجعة وشرح منهج الفيزياء كاملًا في ساعتين ونص', channel: 'Mohamed Reda - محمد رضا', url: 'https://www.youtube.com/watch?v=ajYSHkWkMHE' },
  { title: 'مراجعة فيزياء الصف الثاني الثانوي، الجزء الأول، أهم أفكار الامتحان', channel: 'EL Mohandes Physics', url: 'https://www.youtube.com/watch?v=XmARqXb0LaM' },
  { title: 'كتاب الامتحان فيزياء تانية ثانوي، الفصل الثالث: التداخل والحيود', channel: 'Mr. Abdalla Zein Eldin', url: 'https://www.youtube.com/watch?v=eetN6qv6U8A' },
];
const HUES = ['#2a9d86', '#5b6bd6', '#e07a3f', '#c2559b', '#3f9ad6', '#8c6bd1', '#c99a14', '#d65b5b'];
export const colorOf = (id: string) => HUES[Math.max(0, SUBJECTS.findIndex((s) => s.id === id)) % HUES.length];
export const byId = (id: string) => LESSONS.find((l) => l.id === id) as Lesson;
export const subj = (id: string) => SUBJECTS.find((s) => s.id === id)?.title ?? id;

export const TRACKS = ['هندسة وعلوم الحاسب', 'طب وعلوم الحياة', 'أعمال', 'آداب وفنون'];
export const STYLES = ['فيديوهات', 'قراءة الكتاب', 'حل أسئلة'];
export function myGroups(p: { grade: string } | null) {
  if (!p || !p.grade) return ['tb', 'xb', 'g1'];
  return p.grade === 'g1' ? ['g1'] : ['tb', 'xb'];
}

type Sec = { h: string; ids: string[] };
const CORE: Sec = { h: 'المواد الأساسية', ids: ['arabic', 'english', 'history'] };
const LANGS: Sec = { h: 'لغة ثانية (اختياري)', ids: ['french2', 'german2', 'spanish2', 'italian2', 'chinese2', 'french1'] };
export const PLANS: Record<string, { title: string; note: string; secs: Sec[] }> = {
  'طب وعلوم الحياة': { title: 'مسار الطب وعلوم الحياة', note: 'كتب المسار الرسمية متاحة.', secs: [{ h: 'مواد المسار', ids: ['physics', 'chemistry', 'math'] }, CORE, LANGS] },
  'هندسة وعلوم الحاسب': { title: 'مسار الهندسة وعلوم الحاسب', note: 'مواد المسار: البرمجة والذكاء الاصطناعي والرياضيات والفيزياء والكيمياء، ومعاها العربي والإنجليزي والتاريخ. الرياضيات والفيزياء هنا من كتب مسار الطب لحد ما كتب المسار تتضاف.', secs: [{ h: 'مواد المسار', ids: ['programming', 'math', 'physics', 'chemistry'] }, CORE, LANGS] },
  'أعمال': { title: 'مسار الأعمال', note: 'كتب المسار المتاحة: مبادئ الأعمال والمحاسبة (وحدات الكتاب فقط).', secs: [{ h: 'مواد المسار', ids: ['business', 'accounting', 'math'] }, CORE, LANGS] },
  'آداب وفنون': { title: 'مسار الآداب والفنون', note: 'كتب المسار المتاحة: علم النفس. باقي كتب المسار لسه بتتجهز.', secs: [{ h: 'مواد المسار', ids: ['psychology'] }, CORE, LANGS] },
  'g1': { title: 'أولى ثانوي · الترم الأول', note: 'كتب الترم الأول الرسمية.', secs: [
    { h: 'اللغات', ids: ['g1-arabic', 'g1-nahw', 'g1-story', 'g1-english', 'g1-english2', 'g1-french2'] },
    { h: 'علوم ورياضيات وتكنولوجيا', ids: ['g1-math', 'g1-science', 'g1-ict'] },
    { h: 'اجتماعيات ودين وفلسفة', ids: ['g1-history', 'g1-philosophy', 'g1-islamic', 'g1-christian'] }] },
};
export const planKey = (p: { grade: string; track: string }) => (p.grade === 'g1' ? 'g1' : p.track && PLANS[p.track] ? p.track : TRACKS[0]);
