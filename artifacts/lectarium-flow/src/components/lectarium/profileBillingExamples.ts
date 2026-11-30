import type { PurchaseMetadata } from './prototypeState';

export type BillingExampleId = 'russian' | 'english' | 'languages-package' | 'course-maths' | 'course-russian' | 'course-informatics';
export type BillingRenewals = Partial<Record<BillingExampleId, boolean>>;
type BillingExample = PurchaseMetadata & {
  id: BillingExampleId;
  title: string;
  kind: 'subject' | 'package' | 'course';
  contents?: string;
};

/** Explicitly requested illustrative transactions, never written into real purchase records. */
export const billingExamples: BillingExample[] = [
  { id: 'russian', title: 'Русский язык', kind: 'subject', accessPeriod: '12 месяцев', accessEndsAt: '2027-08-16', paidAmount: 1290, paidAt: '2026-08-16', autoRenew: true },
  { id: 'english', title: 'Английский язык', kind: 'subject', accessPeriod: '12 месяцев', accessEndsAt: '2027-09-01', paidAmount: 990, paidAt: '2026-09-01', autoRenew: false },
  { id: 'languages-package', title: 'Пакет «Русский + английский»', kind: 'package', contents: 'Русский язык и английский язык · единая подписка',
    accessPeriod: '12 месяцев', accessEndsAt: '2027-08-16', paidAmount: 1584, paidAt: '2026-08-16' },
];

export const courseBillingExamples: (BillingExample & { subject: string })[] = [
  { id: 'course-maths', subject: 'Математика', title: 'ЕГЭ по профильной математике', kind: 'course', accessPeriod: '1 месяц',
    accessEndsAt: '2026-12-05', paidAmount: 4900, paidAt: '2026-11-05', autoRenew: true },
  { id: 'course-russian', subject: 'Русский язык', title: 'ЕГЭ по русскому языку', kind: 'course', accessPeriod: '9 месяцев',
    accessEndsAt: '2027-06-01', paidAmount: 34900, paidAt: '2026-09-01', autoRenew: false },
  { id: 'course-informatics', subject: 'Информатика', title: 'ЕГЭ по информатике', kind: 'course', accessPeriod: '3 месяца',
    accessEndsAt: '2027-02-01', paidAmount: 12900, paidAt: '2026-11-01', autoRenew: true },
];
export const allBillingExamples = [...billingExamples, ...courseBillingExamples];

export function parseBillingRenewals(value: unknown): BillingRenewals {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const input = value as Record<string, unknown>;
  return Object.fromEntries(allBillingExamples.flatMap(({ id }) => typeof input[id] === 'boolean' ? [[id, input[id]]] : []));
}

export function exampleRenewal(state: { renewal: boolean; billingRenewals: BillingRenewals }, id: BillingExampleId) {
  return state.billingRenewals[id] ?? (state.renewal ? allBillingExamples.find(purchase => purchase.id === id)?.autoRenew ?? true : false);
}

export function setExampleRenewal(renewals: BillingRenewals, id: BillingExampleId, enabled: boolean): BillingRenewals {
  return { ...renewals, [id]: enabled };
}
