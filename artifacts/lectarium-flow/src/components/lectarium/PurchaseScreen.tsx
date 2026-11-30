import { useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { ChevronLeft } from 'lucide-react';
import { ImpButton } from './imported/ImportedModal';
import type { Purchase } from './prototypeState';
import type { CoursePlan } from './coursePlans';
import type { CourseSubject } from './subjects';
import { OrderForm } from './purchase/OrderForm';
import { PaymentPanel } from './purchase/PaymentPanel';
import { SuccessView } from './purchase/SuccessView';
import { OrderSummaryCard } from './purchase/OrderSummaryCard';
import { draftForOrder, getOrderSummary, orderKeyFor, validateCheckout, type CheckoutDraft } from './purchase/checkoutModel';
import './purchase-screen.css';

// Shared with the card form and validation tests.
export { formatCardNumber, formatExpiry, isLuhnValid, isExpiryValid } from './purchase/cardFormat';

function CheckoutHeader({ backLabel, onBack, title, step, backDisabled }: { backLabel?: string; onBack?: () => void; title: string; step?: string; backDisabled?: boolean }) {
  return <header className="lr-co-head">
    <div className="lr-co-head-back">
      {onBack && backLabel && <ImpButton text={backLabel} variant="tertiary" size="medium" disabled={backDisabled}
        iconLeft={<ChevronLeft size={20} aria-hidden="true" />} onClick={onBack} data-testid="button-checkout-back" />}
    </div>
    <h1 data-testid="text-checkout-title">{title}</h1>
    <div className="lr-co-head-step">{step && <span data-testid="text-checkout-step">{step}</span>}</div>
  </header>;
}

function CheckoutFrame({ children, onHome, wide }: { children: ReactNode; onHome: () => void; wide?: boolean }) {
  return <div className="lr-imported lr-checkout" data-testid="page-checkout">
    <div className="lr-co-logo-row">
      <button type="button" className="lr-co-logo" onClick={onHome} aria-label="Учи.ру — на главную" data-testid="link-checkout-logo">
        <img src={`${import.meta.env.BASE_URL}images/uchi-logo.svg`} alt="Учи.ру" />
      </button>
    </div>
    <main className={`lr-co-main${wide ? ' lr-co-main--wide' : ''}`}>{children}</main>
  </div>;
}

export function PurchaseScreen({ subject, plan, purchase, success, draft, setDraft, onBack, onHome, onCabinet, onPaid }: {
  subject: CourseSubject; plan: CoursePlan; purchase?: Purchase; success: boolean;
  draft: CheckoutDraft; setDraft: Dispatch<SetStateAction<CheckoutDraft>>;
  onBack: () => void; onHome: () => void; onCabinet: () => void; onPaid: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const orderKey = orderKeyFor(subject, plan.id);
  const summary = getOrderSummary(subject, plan);
  useEffect(() => {
    if (!success) setDraft((previous) => {
      const next = draftForOrder(previous, orderKey);
      return JSON.stringify(next) === JSON.stringify(previous) ? previous : next;
    });
  }, [success, orderKey, setDraft]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [draft.step]);

  if (success) {
    if (!purchase) {
      return <CheckoutFrame onHome={onHome}>
        <section className="lr-co-thanks" data-testid="status-no-purchase">
          <h1>Покупка не найдена</h1>
          <p className="lr-co-sub">Выберите курс и тариф, чтобы оформить покупку.</p>
          <div className="lr-co-wide"><ImpButton text="К курсам" variant="brand" fullWidth onClick={onHome} data-testid="button-go-home" /></div>
        </section>
      </CheckoutFrame>;
    }
    return <CheckoutFrame onHome={onHome}>
      <SuccessView instructionEmail={purchase.instructionEmail} contactPhone={purchase.contactPhone} onCabinet={onCabinet} />
    </CheckoutFrame>;
  }

  const ready = draft.orderKey === orderKey;
  const payment = ready && draft.step === 'payment' && Boolean(draft.orderId) && !Object.keys(validateCheckout(draft)).length;
  const toOrder = () => setDraft((previous) => ({ ...previous, step: 'order' }));
  return <CheckoutFrame onHome={onHome} wide>
    {payment
      ? <CheckoutHeader backLabel="Данные заказа" onBack={toOrder} backDisabled={busy} title="Оплата" step="Шаг 2 из 2" />
      : <CheckoutHeader backLabel="Назад к тарифам" onBack={onBack} title="Оформление заказа" step="Шаг 1 из 2" />}
    <div className={`lr-co-layout${payment ? '' : ' lr-co-layout--contacts'}`}>
      <div className="lr-co-col">
        {ready && (payment
          ? <PaymentPanel price={plan.price} onPaid={onPaid} onProcessingChange={setBusy} />
          : <OrderForm draft={draft} setDraft={setDraft} />)}
      </div>
      {payment && <aside className="lr-co-order" aria-label="Состав заказа">
        <OrderSummaryCard summary={summary} busy={busy} />
      </aside>}
    </div>
  </CheckoutFrame>;
}
