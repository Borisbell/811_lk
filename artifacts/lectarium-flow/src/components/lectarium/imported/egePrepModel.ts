type TrainingFilters = { grade: string; exam: string; subject: string };

export const trainingVariantCount = (exam: string) => exam === 'ЕГЭ' ? 11 : 8;

export const trainingVariantKey = (filters: TrainingFilters, index: number) =>
  `${filters.grade}-${filters.exam}-${filters.subject}-${index}`;

/** Local prototype scores, not an examination grading or prediction model. */
export function trainingForecast(state: TrainingFilters & { progress: Record<string, number> }, total: number) {
  const scores = Array.from({ length: trainingVariantCount(state.exam) }, (_, i) => state.progress[trainingVariantKey(state, i)]);
  const completed = scores.filter((n) => n !== undefined);
  const next = Math.max(0, scores.findIndex((n) => n === undefined));
  if (!completed.length) return { grade: 3, score: 67, started: 0, next, status: 'medium' as const };
  const ratio = completed.reduce((sum, n) => sum + Math.max(0, Math.min(total, n)), 0) / (completed.length * Math.max(1, total));
  const mark = ratio >= .9 ? 5 : ratio >= .6 ? 4 : ratio >= .3 ? 3 : 2;
  return { grade: mark, score: Math.round(ratio * 100), started: completed.length, next, status: mark <= 2 ? 'bad' as const : mark === 3 ? 'medium' as const : 'good' as const };
}
