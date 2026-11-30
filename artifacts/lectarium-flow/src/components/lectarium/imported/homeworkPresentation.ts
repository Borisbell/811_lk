import type { CatalogStage } from '../catalogStageState';
import { homeworkExamples } from './homeworkExamples';
import { quizQuestions } from './quizData';

export type PreviewHomeworkProgress = { index: number; score: number; selected: number | null; checked: boolean };
export type PreviewHomeworkResult = { score: number; total: number };
export type HomeworkPreviewState = Record<string, { progress: PreviewHomeworkProgress | null; result: PreviewHomeworkResult | null }>;

export const homeworkPreviewAssignments = [
  ...homeworkExamples,
  { id: 'completed', title: 'Задание по математике № 16 от Валентины Алексеевны', subtitle: 'Математика · 8 класс', questions: quizQuestions() },
];

/** Presentation records are isolated from legacy homework and actual purchases. */
export function defaultHomeworkPreview(): HomeworkPreviewState {
  return {
    two: { progress: { index: 1, score: 1, selected: null, checked: false }, result: null },
    six: { progress: { index: 3, score: 2, selected: null, checked: false }, result: null },
    completed: { progress: null, result: { score: 2, total: 3 } },
  };
}

export function readHomeworkPreview(value: unknown): HomeworkPreviewState {
  const defaults = defaultHomeworkPreview();
  if (!value || typeof value !== 'object' || Array.isArray(value)) return defaults;
  for (const assignment of homeworkPreviewAssignments) {
    const raw = (value as Record<string, unknown>)[assignment.id];
    if (!raw || typeof raw !== 'object') continue;
    const record = raw as { progress?: PreviewHomeworkProgress; result?: PreviewHomeworkResult };
    const total = assignment.questions.length;
    if (record.result && Number.isInteger(record.result.score) && record.result.total === total
      && record.result.score >= 0 && record.result.score <= total) {
      defaults[assignment.id] = { progress: null, result: { score: record.result.score, total } };
      continue;
    }
    // The supplied completed example cannot become pending through malformed storage.
    if (assignment.id === 'completed') continue;
    if (record.progress === null) {
      // Older unstarted fixtures now use the requested in-progress example.
      // Completed results and actual saved checkpoints are preserved above/below.
      continue;
    }
    const p = record.progress;
    if (p && Number.isInteger(p.index) && p.index >= 0 && p.index < total
      && typeof p.checked === 'boolean' && Number.isInteger(p.score) && p.score >= 0
      && p.score <= p.index + Number(p.checked)
      && (p.selected === null || (Number.isInteger(p.selected) && p.selected >= 0 && p.selected < assignment.questions[p.index].a.length))
      && (!p.checked || p.selected !== null)) {
      defaults[assignment.id] = { progress: { index: p.index, score: p.score, selected: p.selected, checked: p.checked }, result: null };
    }
  }
  return defaults;
}

export function homeworkPresentation(stage: CatalogStage, preview: HomeworkPreviewState) {
  if (stage === 'before') return { pending: [], completed: [] };
  const records = homeworkPreviewAssignments.map(assignment => ({ ...assignment, ...preview[assignment.id] }));
  return {
    pending: records.filter(assignment => !assignment.result),
    completed: records.filter(assignment => assignment.result),
  };
}

export function homeworkPreviewSummary(stage: CatalogStage, preview: HomeworkPreviewState) {
  const { pending, completed } = homeworkPresentation(stage, preview);
  const newCount = pending.filter(assignment => !assignment.progress).length;
  const startedCount = pending.length - newCount;
  const newLabel = newCount % 10 === 1 && newCount % 100 !== 11 ? 'новое' : 'новых';
  return {
    pending: pending.length > 0,
    action: newCount ? `${newCount} ${newLabel}` : startedCount ? `${startedCount} в работе` : completed.length ? 'Все задания' : null,
    empty: completed.length ? 'Новых заданий пока нет' : 'Здесь появятся задания от учителя',
  };
}

export function savePreviewProgress(preview: HomeworkPreviewState, id: string, progress: PreviewHomeworkProgress): HomeworkPreviewState {
  if (!preview[id] || preview[id].result) return preview;
  return readHomeworkPreview({ ...preview, [id]: { progress, result: null } });
}

export function finishPreviewHomework(preview: HomeworkPreviewState, id: string, score: number, total: number): HomeworkPreviewState {
  if (!preview[id] || preview[id].result) return preview;
  return readHomeworkPreview({ ...preview, [id]: { progress: null, result: { score, total } } });
}
