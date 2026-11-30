import { useEffect, useState, type FormEvent } from 'react';
import { Divider, Surface } from '@uchi/ui-kit';
import { ImpButton } from '../imported/ImportedModal';
import { CheckoutField } from './CheckoutField';
import type { OrderSummary } from './checkoutModel';

/** Displays the course order summary and optional promo entry. */
export function OrderSummaryCard({ summary, busy = false }: {
  summary: OrderSummary; busy?: boolean;
}) {
  const [promoOpen, setPromoOpen] = useState(false);
  const [promo, setPromo] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    if (promoOpen) document.getElementById('co-promo')?.focus();
  }, [promoOpen]);
  const applyPromo = (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    // No promotion service is connected: never invent a discount or change the payment amount.
    setError(promo.trim() ? 'Не удалось проверить промокод. Попробуйте позже.' : 'Введите промокод');
  };
  return <Surface type="Secondary" className="lr-co-summary" data-testid="card-order-summary">
    <p className="lr-co-eyebrow">Ваш заказ</p>
    <h2 data-testid="text-summary-course">{summary.title}</h2>
    <dl className="lr-co-facts">
      <div><dt>Тариф</dt><dd data-testid="text-checkout-plan">«{summary.planName}»</dd></div>
      <div><dt>Период оплаты</dt><dd data-testid="text-summary-period">1 месяц занятий</dd></div>
    </dl>
    <Divider />
    <div className="lr-co-line lr-co-total"><span>К оплате</span><b data-testid="text-checkout-total">{summary.price}</b></div>
    <ImpButton text="У меня есть промокод" variant="tertiary" size="medium" className="lr-co-change"
      onClick={() => setPromoOpen((open) => !open)} disabled={busy}
      aria-expanded={promoOpen} aria-controls="co-promo-form" data-testid="button-promo-toggle" />
    {promoOpen && <form id="co-promo-form" className="lr-co-promo-form" onSubmit={applyPromo} noValidate aria-label="Промокод">
      <CheckoutField id="co-promo" label="Промокод" value={promo} testId="input-promo"
        onChange={(value) => { setPromo(value); setError(''); }} errorMessage={error || undefined}
        inputProps={{ name: 'promo', autoComplete: 'off', maxLength: 64, disabled: busy }} />
      <ImpButton text="Применить" type="submit" variant="secondary" size="medium"
        disabled={busy} data-testid="button-apply-promo" />
    </form>}
  </Surface>;
}
