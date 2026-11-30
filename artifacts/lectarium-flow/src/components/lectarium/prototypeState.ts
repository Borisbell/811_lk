import { courseSubjects, normalizeExamSubject, type CourseSubject, type ExamSubject } from './subjects';
import { isPlanId, type PlanId } from './coursePlans';
import { annualMathContent } from './annualMathContent';

export type StudentProfile = { name: string; email: string; login: string; grade: number };
export type PurchaseMetadata = {
  accessPeriod?: string;
  accessEndsAt?: string;
  autoRenew?: boolean;
  paidAmount?: number;
  paidAt?: string;
  /** New purchases start 'pending'. Missing (legacy) status is treated as pending, never as ready. */
  accessStatus?: AccessStatus;
  orderId?: string;
  instructionRecipient?: 'parent' | 'child';
  instructionEmail?: string;
  receiptEmail?: string;
  contactPhone?: string;
};
export type AccessStatus = 'pending' | 'ready';
export type Purchase = PurchaseMetadata & { subject: CourseSubject; planId: PlanId };
export type CourseOffer = { title: string; description: string };
export type PrototypeState = {
  profile: StudentProfile;
  subjects: ExamSubject[];
  courseSubject: CourseSubject;
  planId: PlanId;
  purchases: Purchase[];
};

export const STORAGE_KEY = 'lectarium-flow-demo-v1';
export const initialState: PrototypeState = {
  profile: { name: '', email: '', login: '', grade: 10 },
  subjects: ['Математика профильная', 'Русский язык', 'Информатика'],
  courseSubject: 'Математика',
  planId: 'pro',
  purchases: [],
};
export const courseOffers: Record<CourseSubject, CourseOffer> = {
  'Математика': {
    title: annualMathContent.title,
    description: annualMathContent.subtitle,
  },
  'Русский язык': {
    title: 'Годовой курс ЕГЭ по русскому языку (10 класс)',
    description: 'Программа ранней подготовки к ЕГЭ по русскому языку в 10 классе. Повторяем школьную программу, изучаем формат экзамена и заранее осваиваем сложные задания. Домашние задания и регулярная практика.',
  },
  'Информатика': {
    title: 'Годовой курс ЕГЭ по информатике',
    description: 'Программа подготовки к ЕГЭ по информатике на высокий балл! Все задания экзамена, алгоритмы, программирование и регулярная практика. Домашние задания и пробники обеспечат уверенную сдачу.',
  },
};
const isSubject = (value: unknown): value is CourseSubject => courseSubjects.some((subject) => subject === value);
const text = (value: unknown) => typeof value === 'string' ? value : '';

export function parsePrototypeState(raw: string | null): PrototypeState {
  if (!raw) return initialState;
  try {
    const value = JSON.parse(raw);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return initialState;
    const profile = value.profile && typeof value.profile === 'object' ? value.profile : {};
    const purchases: Purchase[] = [];
    if (Array.isArray(value.purchases)) {
      for (const purchase of value.purchases) {
        if (purchase && isSubject(purchase.subject) && isPlanId(purchase.planId)) {
          const entry: Purchase = { subject: purchase.subject, planId: purchase.planId };
          if (typeof purchase.accessPeriod === 'string' && purchase.accessPeriod.trim()) entry.accessPeriod = purchase.accessPeriod.trim();
          for (const field of ['accessEndsAt', 'paidAt'] as const) {
            if (typeof purchase[field] === 'string' && Number.isFinite(Date.parse(purchase[field]))) entry[field] = purchase[field];
          }
          if (purchase.accessStatus === 'pending' || purchase.accessStatus === 'ready') entry.accessStatus = purchase.accessStatus;
          if (purchase.instructionRecipient === 'parent' || purchase.instructionRecipient === 'child') entry.instructionRecipient = purchase.instructionRecipient;
          for (const field of ['orderId', 'instructionEmail', 'receiptEmail', 'contactPhone'] as const) {
            if (typeof purchase[field] === 'string' && purchase[field].trim()) entry[field] = purchase[field].trim().slice(0, 200);
          }
          if (typeof purchase.autoRenew === 'boolean') entry.autoRenew = purchase.autoRenew;
          if (typeof purchase.paidAmount === 'number' && Number.isFinite(purchase.paidAmount) && purchase.paidAmount >= 0) entry.paidAmount = purchase.paidAmount;
          const existing = purchases.findIndex((item) => item.subject === purchase.subject);
          if (existing >= 0) purchases[existing] = entry;
          else purchases.push(entry);
        }
      }
    } else if (value.purchased) {
      const subject = isSubject(value.purchasedCourseSubject) ? value.purchasedCourseSubject
        : isSubject(value.courseSubject) ? value.courseSubject : initialState.courseSubject;
      purchases.push({ subject, planId: isPlanId(value.purchasedPlanId) ? value.purchasedPlanId
        : isPlanId(value.planId) ? value.planId : initialState.planId });
    }
    const subjects = Array.isArray(value.subjects) ? [...new Set(value.subjects
      .map((subject: unknown) => typeof subject === 'string' ? normalizeExamSubject(subject) : undefined)
      .filter((subject: ExamSubject | undefined): subject is ExamSubject => Boolean(subject)))].slice(0, 5) as ExamSubject[] : initialState.subjects;
    return {
      profile: { name: text(profile.name), email: text(profile.email), login: text(profile.login),
        grade: [8, 9, 10, 11].includes(profile.grade) ? profile.grade : 10 },
      purchases, subjects,
      courseSubject: isSubject(value.courseSubject) ? value.courseSubject : initialState.courseSubject,
      planId: isPlanId(value.planId) ? value.planId : initialState.planId,
    };
  } catch {
    return initialState;
  }
}

export function recordPurchase(state: PrototypeState): PrototypeState {
  return { ...state, purchases: [
    ...state.purchases.filter((purchase) => purchase.subject !== state.courseSubject),
    { subject: state.courseSubject, planId: state.planId },
  ] };
}

export const getAccessStatus = (purchase: Pick<Purchase, 'accessStatus'>): AccessStatus =>
  purchase.accessStatus === 'ready' ? 'ready' : 'pending';

export type CompletedOrder = {
  orderId: string;
  instructionRecipient?: 'parent' | 'child';
  instructionEmail: string;
  receiptEmail: string;
  contactPhone?: string;
  paidAmount?: number;
  paidAt?: string;
};

/** Idempotent: confirming the same orderId twice never creates a second record. Always pending. */
export function completePurchase(state: PrototypeState, order: CompletedOrder): PrototypeState {
  if (state.purchases.some((purchase) => purchase.orderId === order.orderId)) return state;
  return { ...state, purchases: [
    ...state.purchases.filter((purchase) => purchase.subject !== state.courseSubject),
    { subject: state.courseSubject, planId: state.planId, accessStatus: 'pending', ...order },
  ] };
}

/** Demo-only manual readiness toggle for a saved purchase. */
export function setPurchaseAccess(state: PrototypeState, subject: CourseSubject, accessStatus: AccessStatus): PrototypeState {
  if (!state.purchases.some((purchase) => purchase.subject === subject)) return state;
  return { ...state, purchases: state.purchases.map((purchase) => purchase.subject === subject ? { ...purchase, accessStatus } : purchase) };
}
