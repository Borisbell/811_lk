import { useEffect, useState, useSyncExternalStore } from 'react';
import { parseBillingRenewals, type BillingRenewals } from '../profileBillingExamples';
import { defaultHomeworkPreview, readHomeworkPreview, homeworkPreviewSummary, type HomeworkPreviewState } from './homeworkPresentation';

/** Local demo state of the sections imported from Borisbell/8-11_prot. Separate from lectarium-flow-demo-v1. */
export const IMPORTED_STATE_KEY = 'lectarium-imported-sections-v1';
export const IMPORTED_STATE_EVENT = 'lectarium-imported-state-changed';

export type ImportedExam = 'ЕГЭ' | 'ОГЭ';
export type HomeworkProgress = { index: number; score: number; selected: number | null; checked: boolean };
export type HomeworkResult = { id: string; title: string; subtitle: string; score?: number; total?: number };
export const TEACHER_HOMEWORK = { id: 'teacher-maths-8', title: 'Задание от учителя', subtitle: 'Математика · 8 класс' };

export function readHomeworkProgress(value: unknown, questionCount = 100): HomeworkProgress | null {
  if (!value || typeof value !== 'object') return null;
  const p = value as HomeworkProgress;
  if (!Number.isInteger(p.index) || p.index < 0 || p.index >= questionCount ||
    !Number.isInteger(p.score) || p.score < 0 || typeof p.checked !== 'boolean' ||
    p.score > p.index + Number(p.checked) ||
    (p.selected !== null && (!Number.isInteger(p.selected) || p.selected < 0 || p.selected >= 20)) ||
    (p.checked && p.selected === null)) return null;
  return { index: p.index, score: p.score, selected: p.selected, checked: p.checked };
}

export type ImportedState = {
  exam: ImportedExam;
  grade: string;
  subject: string;
  progress: Record<string, number>;
  homeworkDone: boolean;
  homeworkAssigned: boolean;
  homeworkProgress: HomeworkProgress | null;
  homeworkHistory: HomeworkResult[];
  homeworkPreview: HomeworkPreviewState;
  renewal: boolean;
  billingRenewals: BillingRenewals;
  cards: string[];
};

export const trainingGrades = ['10', '11', '9', '8', '7', '6', '5'];
export const trainingSubjects = ['Базовая математика', 'Профильная математика'];
export const DEMO_CARDS = ['7319', '5102'];

export function defaultImportedState(grade?: number): ImportedState {
  const g = String(grade ?? 10);
  return { exam: 'ЕГЭ', grade: trainingGrades.includes(g) ? g : '10', subject: trainingSubjects[0], progress: {}, homeworkDone: false, homeworkAssigned: true, homeworkProgress: null, homeworkHistory: [], homeworkPreview: defaultHomeworkPreview(), renewal: true, billingRenewals: {}, cards: [...DEMO_CARDS] };
}

export function homeworkSummary(state: Pick<ImportedState, 'homeworkAssigned' | 'homeworkDone' | 'homeworkProgress' | 'homeworkHistory'>) {
  const pending = state.homeworkAssigned && !state.homeworkDone;
  return {
    pending,
    hasHistory: state.homeworkHistory.length > 0,
    action: pending ? '1 новое' : null,
    empty: state.homeworkHistory.length ? 'Новых заданий пока нет' : 'Здесь появятся задания от учителя',
  };
}

export function finishTeacherHomework(state: ImportedState, score: number, total: number): Partial<ImportedState> {
  return {
    homeworkDone: true,
    homeworkProgress: null,
    homeworkHistory: [...state.homeworkHistory.filter((item) => item.id !== TEACHER_HOMEWORK.id), { ...TEACHER_HOMEWORK, score, total }],
  };
}

export function parseImportedState(raw: string | null, grade?: number): ImportedState {
  const base = defaultImportedState(grade);
  if (!raw) return base;
  try {
    const v = JSON.parse(raw);
    if (!v || typeof v !== 'object' || Array.isArray(v)) return base;
    const progress: Record<string, number> = {};
    if (v.progress && typeof v.progress === 'object' && !Array.isArray(v.progress)) {
      for (const [k, n] of Object.entries(v.progress)) {
        if (typeof n === 'number' && Number.isFinite(n)) progress[k] = Math.max(0, Math.min(300, Math.round(n)));
      }
    }
    const seen = new Set<string>();
    const homeworkHistory: HomeworkResult[] = Array.isArray(v.homeworkHistory) ? v.homeworkHistory.flatMap((item: unknown) => {
      if (!item || typeof item !== 'object') return [];
      const h = item as HomeworkResult;
      if (typeof h.id !== 'string' || !h.id || seen.has(h.id) || typeof h.title !== 'string' || typeof h.subtitle !== 'string') return [];
      seen.add(h.id);
      const validScore = Number.isInteger(h.total) && h.total! > 0 && Number.isInteger(h.score) && h.score! >= 0 && h.score! <= h.total!;
      return [{ id: h.id, title: h.title, subtitle: h.subtitle, ...(validScore ? { score: h.score, total: h.total } : {}) }];
    }) : [];
    if (v.homeworkDone === true && !homeworkHistory.some((h) => h.id === TEACHER_HOMEWORK.id)) homeworkHistory.push({ ...TEACHER_HOMEWORK });
    const homeworkAssigned = v.homeworkAssigned !== false;
    return {
      exam: v.exam === 'ОГЭ' ? 'ОГЭ' : 'ЕГЭ',
      grade: trainingGrades.includes(v.grade) ? v.grade : base.grade,
      subject: trainingSubjects.includes(v.subject) ? v.subject : base.subject,
      progress,
      homeworkDone: v.homeworkDone === true,
      homeworkAssigned,
      homeworkProgress: homeworkAssigned && v.homeworkDone !== true ? readHomeworkProgress(v.homeworkProgress) : null,
      homeworkHistory,
      homeworkPreview: readHomeworkPreview(v.homeworkPreview),
      renewal: typeof v.renewal === 'boolean' ? v.renewal : true,
      billingRenewals: parseBillingRenewals(v.billingRenewals),
      cards: Array.isArray(v.cards) ? v.cards.filter((c: unknown): c is string => typeof c === 'string' && DEMO_CARDS.includes(c)) : base.cards,
    };
  } catch {
    return base;
  }
}

export function useImportedState(grade?: number) {
  const [state, setState] = useState<ImportedState>(() => {
    try { return parseImportedState(localStorage.getItem(IMPORTED_STATE_KEY), grade); } catch { return defaultImportedState(grade); }
  });
  useEffect(() => {
    try {
      localStorage.setItem(IMPORTED_STATE_KEY, JSON.stringify(state));
      window.dispatchEvent(new Event(IMPORTED_STATE_EVENT));
    } catch { /* storage unavailable */ }
  }, [state]);
  const update = (patch: Partial<ImportedState> | ((s: ImportedState) => Partial<ImportedState>)) =>
    setState((prev) => ({ ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) }));
  return [state, update] as const;
}

function pendingHomeworkSnapshot(stage?: 'before' | 'purchased') {
  if (stage === 'before') return false;
  try {
    const state = parseImportedState(localStorage.getItem(IMPORTED_STATE_KEY));
    return stage === 'purchased' ? homeworkPreviewSummary(stage, state.homeworkPreview).pending : homeworkSummary(state).pending;
  }
  catch { return true; }
}

function subscribeHomework(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === IMPORTED_STATE_KEY || event.key === null) listener();
  };
  window.addEventListener(IMPORTED_STATE_EVENT, listener);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(IMPORTED_STATE_EVENT, listener);
    window.removeEventListener('storage', onStorage);
  };
}

/** Read-only: showing the shared header must not persist a second copy of the learning state. */
export function useHasPendingHomework(stage?: 'before' | 'purchased') {
  return useSyncExternalStore(subscribeHomework, () => pendingHomeworkSnapshot(stage), () => stage !== 'before');
}

export function useDocumentTitle(title: string) {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => { document.title = previous; };
  }, [title]);
}

const base = import.meta.env.BASE_URL;
export const importedAsset = (name: string) => `${base}images/imported-sections/${name}`;
export const practiceAsset = (name: string) => `${base}images/practice/${name}`;
