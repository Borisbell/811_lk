export const courseSubjects = ['Математика', 'Русский язык', 'Информатика'] as const;
export type CourseSubject = (typeof courseSubjects)[number];

export const examSubjects = [
  'Математика профильная',
  'Русский язык',
  'Биология',
  'Химия',
  'Математика базовая',
  'Обществознание',
  'Физика',
  'История',
  'Информатика',
  'Английский язык',
  'Литература',
  'География',
] as const;
export type ExamSubject = (typeof examSubjects)[number] | 'Математика';

export function normalizeExamSubject(subject: string): ExamSubject | undefined {
  if (subject === 'Математика') return 'Математика профильная';
  return examSubjects.find((option) => option === subject);
}

export function courseSubjectForExamSubject(subject: string): CourseSubject | undefined {
  if (subject === 'Математика профильная' || subject === 'Математика') return 'Математика';
  if (subject === 'Русский язык' || subject === 'Информатика') return subject;
  return undefined;
}
