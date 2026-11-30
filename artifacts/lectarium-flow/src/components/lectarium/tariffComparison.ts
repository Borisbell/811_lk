import { planNames, type PlanId } from './coursePlans';

export type ComparisonTariff = {
  id: PlanId;
  name: string;
  intro: string;
  features: readonly string[];
};
export type ComparisonRow = { id: string; label: string; detail?: string; source: string };
export type ComparisonGroup = { id: string; title: string; rows: ComparisonRow[] };

const groups: ComparisonGroup[] = [
  { id: 'learning', title: 'Обучение', rows: [
    { id: 'lessons', label: 'Теоретические мини-занятия в видеоформате и тесты', source: 'Теоретические мини-занятия с тестами для закрепления материала' },
    { id: 'webinars', label: 'Практические онлайн-вебинары', detail: 'С доступом к записям', source: 'Практические онлайн-вебинары с доступом к записям' },
    { id: 'materials', label: 'Конспекты и рабочие тетради', detail: 'К каждому занятию', source: 'Конспекты и рабочие тетради для каждого занятия' },
  ] },
  { id: 'practice', title: 'Практика и проверка', rows: [
    { id: 'homework', label: 'Проверка домашних заданий экспертами', source: 'Экспертная проверка домашних заданий' },
    { id: 'mocks', label: 'Пробники перед камерой', detail: 'Каждый месяц, с разбором ошибок', source: 'Ежемесячные пробные экзамены перед камерой с анализом ошибок' },
  ] },
  { id: 'support', title: 'Поддержка', rows: [
    { id: 'curator', label: 'Поддержка куратора', detail: 'Эксперт в сфере ЕГЭ/ОГЭ, помогает с заданиями и вопросами по предмету', source: 'Поддержка куратора для максимальных результатов' },
    { id: 'channel', label: 'Закрытый канал с экспертом', source: 'Закрытый канал с экспертом' },
    { id: 'progress', label: 'Отслеживание прогресса', detail: 'Отчёты родителям — 2 раза в месяц', source: 'Регулярный мониторинг прогресса и отчёты родителям 2 раза в месяц' },
    { id: 'plan', label: 'Персональный план и консультации', detail: '2 раза в месяц', source: 'Персональный план и консультации два раза в месяц' },
    { id: 'psychology', label: 'Психологическая поддержка', source: 'Психологическая поддержка для уверенности на экзамене' },
    { id: 'career', label: 'Профориентация', source: 'Профориентация' },
    { id: 'guarantee', label: 'Гарантия поступления', detail: 'вернём деньги при выполнении условий', source: 'Гарантия поступления' },
    { id: 'tutor', label: 'Индивидуальный репетитор', detail: 'Каждую неделю: темы и задания курса', source: 'Еженедельные встречи с индивидуальным репетитором для проработки тем и заданий по программе курса' },
  ] },
];

const inheritance: Record<string, PlanId> = { 'Всё, что есть в Стандарте': 'base', 'Всё, что есть в ПРО': 'pro' };
const captions: Record<PlanId, string> = {
  base: 'Для самостоятельной подготовки',
  pro: 'С проверкой заданий и поддержкой куратора',
  premium: 'С индивидуальным репетитором',
};

/** Expand inherited benefits from the actual course data, never invent entitlements. */
export function getTariffComparison(tariffs: readonly ComparisonTariff[]) {
  const byId = new Map(tariffs.map((tariff) => [tariff.id, tariff]));
  if (byId.size !== tariffs.length) throw new Error('Tariff IDs must be unique');
  function resolve(id: PlanId, chain: PlanId[] = []): Set<string> {
    if (chain.includes(id)) throw new Error('Circular tariff inheritance');
    const tariff = byId.get(id);
    if (!tariff) throw new Error(`Missing inherited tariff: ${id}`);
    return new Set(tariff.features.flatMap((feature) =>
      inheritance[feature] ? [...resolve(inheritance[feature], [...chain, id])] : [feature]));
  }
  const plans = tariffs.map((tariff) => ({
    id: tariff.id, name: planNames[tariff.id], caption: captions[tariff.id], included: resolve(tariff.id),
    own: new Set(tariff.features.filter((feature) => !inheritance[feature])),
    inheritanceNotes: tariff.features.filter((feature) => inheritance[feature]).map((feature) => `Всё, что есть в ${inheritance[feature] === 'pro' ? 'тарифе ' : ''}«${planNames[inheritance[feature]]}», плюс:`),
  }));
  const all = new Set(plans.flatMap((plan) => [...plan.included]));
  const known = new Set(groups.flatMap((group) => group.rows.map((row) => row.source)));
  const visibleGroups = groups.map((group) => ({
    ...group, rows: group.rows.filter((row) => all.has(row.source)),
  })).filter((group) => group.rows.length > 0);
  // New source benefits remain visible until they receive a concise editorial label.
  const additional = [...all].filter((source) => !known.has(source));
  if (additional.length) visibleGroups.push({
    id: 'additional', title: 'Дополнительно',
    rows: additional.map((source) => ({ id: source, label: source, source })),
  });
  return { groups: visibleGroups, plans };
}
