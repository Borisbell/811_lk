export type CatalogCardContent = {
  volume: string;
  format: string;
  highlight: string;
  source: string;
  durationSource?: string;
};

// Checked against the subject pages on 2026-11-02. These describe the
// subject offering, not tariff-specific extras or separate grade curricula.
const ege = (path: string, highlight: string, confirmedTenMonths = true): CatalogCardContent => ({
  volume: confirmedTenMonths ? '10 месяцев · 120 часов' : '120 часов подготовки',
  format: 'Мини-занятия и практические вебинары',
  highlight,
  source: `https://lectarium.ru/ege/${path}`,
  ...(confirmedTenMonths ? { durationSource: 'https://lectarium.ru/courses' } : {}),
});

const oge = (path: string, highlight: string): CatalogCardContent => ({
  volume: '120 часов подготовки',
  format: 'Онлайн-занятия по 1,5–2 часа',
  highlight,
  source: `https://lectarium.ru/oge/${path}`,
});

export const catalogCardContent: Readonly<Record<string, CatalogCardContent>> = {
  'maths-ege': ege('maths-prof', 'Первая и вторая часть параллельно'),
  'russian-ege': ege('russian', 'Сочинение, орфография и пунктуация'),
  'informatics-ege': ege('informatics', 'Python с нуля и экзаменационные задачи'),
  'english-ege': ege('english', 'Аудирование, говорение и письменная часть'),
  'history-ege': ege('history', 'Карты, даты и исторические источники'),
  'literature-ege': ege('literature', 'Анализ произведений и сочинение', false),
  'social-ege': ege('social-studies', 'Экономика, право и политика на примерах'),
  'maths-oge': oge('maths', 'Геометрия с основ до второй части'),
  'russian-oge': oge('russian', 'Изложение, тестовая часть и сочинение'),
  'informatics-oge': oge('informatics', 'КуМир, Python и работа с данными'),
  'english-oge': oge('english', 'Аудирование, говорение и личное письмо'),
  'biology-oge': oge('biology', 'Ботаника, зоология и анатомия человека'),
  'geography-oge': oge('geography', 'Карты, климат и географическая статистика'),
  'history-oge': oge('history', 'История России и мира, карты и даты'),
  'literature-oge': oge('literature', 'Анализ текстов и сочинение'),
  'social-oge': oge('social-studies', 'Общество, экономика, право и политика'),
  'physics-oge': oge('physics', 'Расчётные задачи и эксперимент'),
  'chemistry-oge': oge('chemistry', 'Реакции, расчёты и химический эксперимент'),
};

export function getCatalogCardContent(courseId: string): CatalogCardContent {
  const content = catalogCardContent[courseId];
  if (!content) throw new Error(`Missing catalog card content: ${courseId}`);
  return content;
}
