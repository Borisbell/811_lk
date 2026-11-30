import { SubjectIcon as KitSubjectIcon } from '@uchi/ui-kit';

const icons: Record<string, string> = {
  'Математика': 'maths',
  'Математика профильная': 'maths',
  'Математика базовая': 'maths',
  'Русский язык': 'russian',
  'Информатика': 'informatics',
  'Геометрия': 'geometry',
  'Химия': 'chemistry',
  'Физика': 'physics',
  'Обществознание': 'social',
  'Литература': 'literature',
  'Окружающий мир': 'world',
  'География': 'geography',
  'История': 'history',
  'Биология': 'biology',
  'Английский язык': 'english',
};

export function SubjectIcon({ subject, size = 24 }: { subject: string; size?: number }) {
  const icon = icons[subject];
  if (!icon) return <KitSubjectIcon subject={subject} size={size} />;
  return <img
    src={`${import.meta.env.BASE_URL}images/subjects/${icon}.png`}
    width={size}
    height={size}
    alt=""
    aria-hidden="true"
    style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle', objectFit: 'contain' }}
  />;
}
