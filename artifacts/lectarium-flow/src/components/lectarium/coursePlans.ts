import { mathCourseTariffs } from './mathCourseContent';
import { subjectCourseTariffs } from './subjectCourseContent';

export type PlanId = 'base' | 'pro' | 'premium';
export const planPrices: Record<PlanId, string> = {
  base: '3 000 ₽',
  pro: '5 000 ₽',
  premium: '10 000 ₽',
};
export const planNames: Record<PlanId, string> = {
  base: 'Самостоятельно',
  pro: 'С поддержкой',
  premium: 'Персонально',
};
export type CoursePlan = {
  id: PlanId;
  name: string;
  caption: string;
  price: string;
  terms: string;
  features: string[];
  recommended?: boolean;
  freeAccess?: boolean;
};

// Unverified subjects retain their existing demo conditions; math terms must not
// be applied to another course without checking that course's source.
const unverifiedPlans: CoursePlan[] = [
  { id: 'base', name: 'Стандарт', caption: 'Базовый формат курса с экспертом', price: planPrices.base, terms: 'Условия и срок доступа уточняются', features: ['Структурированная программа', 'Занятия с экспертом', 'Практические задания'] },
  { id: 'pro', name: 'ПРО', caption: 'Расширенный формат', price: planPrices.pro, terms: 'Условия и срок доступа уточняются', features: ['Всё из Стандарта', 'Дополнительные материалы', 'Проверка отдельных заданий'], recommended: true },
  { id: 'premium', name: 'Премиум', caption: 'Максимальная поддержка', price: planPrices.premium, terms: 'Условия и срок доступа уточняются', features: ['Всё из PRO', 'Расширенная обратная связь', 'Дополнительные консультации'] },
];

function plansFromTariffs(tariffs: typeof subjectCourseTariffs): CoursePlan[] {
  return tariffs.map((tariff) => ({
  id: tariff.id,
  name: planNames[tariff.id],
  caption: tariff.intro,
  features: tariff.features.map((feature) => feature.replace('ПРО', 'Про')),
  price: planPrices[tariff.id],
  terms: 'Стоимость задана для прототипа. Срок и условия подключения уточняются. Оплата не подключена.',
  }));
}

const mathPlans = plansFromTariffs(mathCourseTariffs);
const subjectPlans = plansFromTariffs(subjectCourseTariffs);

export function getCoursePlans(subject: string): CoursePlan[] {
  if (subject === 'Математика') return mathPlans;
  if (subject === 'Русский язык' || subject === 'Информатика') return subjectPlans;
  return unverifiedPlans.map((plan) => ({
    ...plan,
    name: planNames[plan.id],
    features: plan.features.map((feature) => feature.replace(/\bPRO\b|ПРО/g, 'Про')),
  }));
}

export function isPlanId(value: unknown): value is PlanId {
  return value === 'base' || value === 'pro' || value === 'premium';
}
