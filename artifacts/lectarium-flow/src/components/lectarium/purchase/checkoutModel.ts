import { catalogCourses, getCatalogCourseTitle } from '../catalogCourses';
import { normalizeConsultationPhone } from '../consultationPhone';
import type { CoursePlan, PlanId } from '../coursePlans';
import type { CourseSubject } from '../subjects';

// Contact draft only. Card number, expiry and CVC must never enter this model.
export type CheckoutDraft = {
  phone: string;
  email: string;
  step: 'order' | 'payment';
  orderKey: string;
  orderId: string;
};
export type CheckoutField = 'phone' | 'email';
export type CheckoutErrors = Partial<Record<CheckoutField, string>>;
export const CHECKOUT_DRAFT_KEY = 'lectarium-checkout-draft-v1';
export const emptyDraft: CheckoutDraft = { phone: '', email: '', step: 'order', orderKey: '', orderId: '' };
export const orderKeyFor = (subject: string, planId: PlanId) => `${subject}:${planId}`;
export const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

export function validateCheckout(draft: CheckoutDraft): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (!draft.phone.trim()) errors.phone = 'Укажите телефон для связи';
  else if (!normalizeConsultationPhone(draft.phone)) errors.phone = 'Введите номер в формате +7 (999) 123-45-67';
  if (!draft.email.trim()) errors.email = 'Укажите email для доступа';
  else if (!isValidEmail(draft.email)) errors.email = 'Проверьте email, например name@mail.ru';
  return errors;
}
export const firstInvalidField = (errors: CheckoutErrors) => (['phone', 'email'] as const).find((field) => errors[field]);
export const instructionEmail = (draft: CheckoutDraft) => draft.email.trim();
export const receiptEmail = instructionEmail;
const str = (value: unknown) => typeof value === 'string' ? value.slice(0, 200) : '';

/** Migrate the old multi-person draft without retaining unused personal or card data. */
export function parseCheckoutDraft(raw: string | null): CheckoutDraft {
  if (!raw) return { ...emptyDraft };
  try {
    const value = JSON.parse(raw);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...emptyDraft };
    const previousEmail = value.recipient === 'child' ? value.childEmail : value.parentEmail;
    return {
      phone: str(typeof value.phone === 'string' ? value.phone : value.parentPhone),
      email: str(typeof value.email === 'string' ? value.email : previousEmail),
      step: value.step === 'payment' ? 'payment' : 'order',
      orderKey: str(value.orderKey),
      orderId: str(value.orderId),
    };
  } catch { return { ...emptyDraft }; }
}
export function draftForOrder(draft: CheckoutDraft, orderKey: string): CheckoutDraft {
  return draft.orderKey === orderKey ? draft : { ...draft, orderKey, step: 'order', orderId: '' };
}
export function createOrderId(now = Date.now(), random = Math.random()) {
  return `demo-${now.toString(36)}-${Math.floor(random * 1e6).toString(36)}`;
}
export type OrderSummary = { title: string; planName: string; price: string };
export function getOrderSummary(subject: CourseSubject, plan: CoursePlan): OrderSummary {
  const course = catalogCourses.find((item) => item.exam === 'ЕГЭ' && item.subject === subject);
  return { title: course ? getCatalogCourseTitle(course) : subject, planName: plan.name, price: plan.price };
}
