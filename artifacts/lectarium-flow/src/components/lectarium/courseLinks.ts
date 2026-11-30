import type { CourseSubject } from './subjects';

const subjectsBySlug = {
  maths: 'Математика',
  russian: 'Русский язык',
  informatics: 'Информатика',
} as const satisfies Record<string, CourseSubject>;

export function courseSubjectFromSearch(search: string): CourseSubject | undefined {
  const slug = new URLSearchParams(search).get('subject');
  return slug && Object.hasOwn(subjectsBySlug, slug)
    ? subjectsBySlug[slug as keyof typeof subjectsBySlug]
    : undefined;
}

export function coursePath(subject: CourseSubject): string {
  const slug = Object.entries(subjectsBySlug).find(([, value]) => value === subject)?.[0];
  if (!slug) throw new Error(`Нет страницы курса для предмета «${subject}»`);
  return `/course?subject=${slug}`;
}
