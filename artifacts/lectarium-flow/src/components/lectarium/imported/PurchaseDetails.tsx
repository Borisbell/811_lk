import type { PurchaseMetadata } from '../prototypeState';

export function displayDate(value?: string) {
  if (!value || !Number.isFinite(Date.parse(value))) return 'Нет данных';
  return new Intl.DateTimeFormat('ru-RU', { timeZone: 'UTC' }).format(new Date(value));
}

/** Unknown renewal is not "disabled"; an absent amount is not a free purchase. */
export function purchaseDetailFields(purchase: PurchaseMetadata) {
  return [
    ['Период доступа', purchase.accessPeriod || 'Не указан'],
    ['Доступ до', displayDate(purchase.accessEndsAt)],
    ['Автопродление', purchase.autoRenew === undefined ? 'Нет данных' : purchase.autoRenew ? 'Включено' : 'Отключено'],
    ['Оплачено', purchase.paidAmount === undefined ? 'Нет данных' : new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 2 }).format(purchase.paidAmount)],
    ['Дата оплаты', displayDate(purchase.paidAt)],
  ];
}
