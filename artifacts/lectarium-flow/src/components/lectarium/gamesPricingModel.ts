/**
 * DEMO pricing model for the /games-pricing prototype.
 * Prices are illustrative: original amounts follow the reference; added products use approved sample amounts,
 * and every period is computed proportionally (months x monthly amount). They are not
 * real offers, and no payment provider is connected.
 */

import { SCHOOL_PRODUCTS, type SchoolProductId } from './schoolProducts';

export type PricingPeriodId = 'month' | 'halfYear' | 'year';
export type PricingProductId = SchoolProductId;

export type PricingPeriod = { id: PricingPeriodId; label: string; months: number; durationLabel: string; purchaseLabel: string };
export type PricingProduct = {
  id: PricingProductId;
  title: string;
  icon: string;
  /** Illustrative monthly amount in whole rubles. */
  monthlyRub: number;
  /** Discount label from the reference annual offer, or null. Display-only, not used in math. */
  referenceDiscount: number | null;
};

export const PRICING_PERIODS: readonly PricingPeriod[] = [
  { id: 'month', label: 'Месяц', months: 1, durationLabel: '1 месяц', purchaseLabel: 'Купить на месяц' },
  { id: 'halfYear', label: 'Полгода', months: 6, durationLabel: '6 месяцев', purchaseLabel: 'Купить на полгода' },
  { id: 'year', label: 'Год', months: 12, durationLabel: '12 месяцев', purchaseLabel: 'Купить на год' },
] as const;

export const DEFAULT_PERIOD: PricingPeriodId = 'year';

export const BUNDLE = {
  id: 'bundle' as const,
  title: 'Всё включено',
  monthlyRub: 82,
  referenceDiscount: 95,
  description: `Все ${SCHOOL_PRODUCTS.length} учебных продуктов в одном пакете`,
  benefits: SCHOOL_PRODUCTS.map(product => product.title),
};

export const PRICING_PRODUCTS: readonly PricingProduct[] = SCHOOL_PRODUCTS;

export const DEFAULT_SELECTION: readonly PricingProductId[] = ['maths', 'russian', 'english', 'programming'];

export const INSTALLMENT_COUNT = 4;

export function getPeriod(id: PricingPeriodId): PricingPeriod {
  const p = PRICING_PERIODS.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown period ${id}`);
  return p;
}

/** Total in kopecks for a monthly ruble amount over a period. */
export function periodTotalKopecks(monthlyRub: number, period: PricingPeriodId): number {
  return Math.round(monthlyRub * 100) * getPeriod(period).months;
}

export function bundleTotalKopecks(period: PricingPeriodId): number {
  return periodTotalKopecks(BUNDLE.monthlyRub, period);
}

/** Sample old prices consistent with the displayed, rounded annual discounts; not live tariffs. */
export function referenceMonthlyKopecks(product: { monthlyRub: number; referenceDiscount: number | null }): number {
  if (product.referenceDiscount === null) return Math.round(product.monthlyRub * 100);
  if (product.referenceDiscount < 0 || product.referenceDiscount >= 100) throw new Error('invalid discount');
  return Math.round(product.monthlyRub * 10000 / (100 - product.referenceDiscount));
}

export function bundleReferenceTotalKopecks(period: PricingPeriodId): number {
  return referenceMonthlyKopecks(BUNDLE) * getPeriod(period).months;
}

export function selectionReferenceTotalKopecks(selection: readonly PricingProductId[], period: PricingPeriodId): number {
  return selectedProducts(selection).reduce((sum, product) => sum + referenceMonthlyKopecks(product), 0) * getPeriod(period).months;
}

/** Selected products in catalog order, ignoring unknown/duplicate ids. */
export function selectedProducts(selection: readonly PricingProductId[]): PricingProduct[] {
  const set = new Set(selection);
  return PRICING_PRODUCTS.filter((p) => set.has(p.id));
}

export function selectionMonthlyRub(selection: readonly PricingProductId[]): number {
  return selectedProducts(selection).reduce((s, p) => s + p.monthlyRub, 0);
}

export function selectionTotalKopecks(selection: readonly PricingProductId[], period: PricingPeriodId): number {
  return selectedProducts(selection).reduce((s, p) => s + periodTotalKopecks(p.monthlyRub, period), 0);
}

export function canCheckout(selection: readonly PricingProductId[]): boolean {
  return selectedProducts(selection).length > 0;
}

export function toggleProduct(selection: readonly PricingProductId[], id: PricingProductId): PricingProductId[] {
  const set = new Set(selection);
  if (set.has(id)) set.delete(id); else set.add(id);
  return PRICING_PRODUCTS.filter((p) => set.has(p.id)).map((p) => p.id);
}

/** Split into `count` integer-kopeck payments whose sum equals the total exactly; earlier payments absorb the remainder. */
export function installmentsKopecks(totalKopecks: number, count: number = INSTALLMENT_COUNT): number[] {
  if (!Number.isInteger(totalKopecks) || totalKopecks < 0) throw new Error('total must be a non-negative integer');
  if (!Number.isInteger(count) || count < 1) throw new Error('count must be a positive integer');
  const base = Math.floor(totalKopecks / count);
  const rest = totalKopecks - base * count;
  return Array.from({ length: count }, (_, i) => base + (i < rest ? 1 : 0));
}

/** "1 234,50 ₽" or "1 234 ₽" for whole rubles (narrow no-break space grouping). */
export function formatRub(kopecks: number): string {
  const rub = Math.floor(kopecks / 100);
  const kop = kopecks % 100;
  const grouped = String(rub).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  return `${grouped}${kop ? `,${String(kop).padStart(2, '0')}` : ''}\u00a0₽`;
}

export function formatInstallmentPreview(totalKopecks: number): string {
  const payments = installmentsKopecks(totalKopecks);
  return payments.every(payment => payment === payments[0])
    ? `${INSTALLMENT_COUNT} платежа по ${formatRub(payments[0])}`
    : `${INSTALLMENT_COUNT} платежа: ${payments.map(formatRub).join(' + ')}`;
}
