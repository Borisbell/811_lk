import { useEffect, useRef, useState, type FormEvent } from 'react';
import { InfoBanner, Surface } from '@uchi/ui-kit';
import { ImpButton, ImportedModal, ModalActions, ModalTitle } from '../imported/ImportedModal';
import { CheckoutField } from './CheckoutField';
import { formatCardNumber, formatExpiry, isExpiryValid, isLuhnValid } from './cardFormat';

type Status = 'idle' | 'processing' | 'failed';
type Method = 'sbp' | 'yoomoney';
export const PAYMENT_ERROR = 'Не удалось провести оплату. Попробуйте ещё раз';
export const PROCESSING_DELAY_MS = 1600;

/** Local simulation only. Card data stays in component memory and is never sent or persisted. */
export function PaymentPanel({ price, onPaid, onProcessingChange }: {
  price: string; onPaid: () => void; onProcessingChange: (busy: boolean) => void;
}) {
  const [card, setCard] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [tried, setTried] = useState(false);
  const [alternative, setAlternative] = useState<Method | null>(null);
  const [autoRenew, setAutoRenew] = useState(true);
  const [status, setStatus] = useState<Status>('idle');
  const lock = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const onPaidRef = useRef(onPaid); onPaidRef.current = onPaid;
  const busyRef = useRef(onProcessingChange); busyRef.current = onProcessingChange;
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => { busyRef.current(status === 'processing'); }, [status]);
  const processing = status === 'processing';
  const cardOk = isLuhnValid(card);
  const expiryOk = isExpiryValid(expiry);
  const cvcOk = /^\d{3}$/.test(cvc);

  const pay = (declined: boolean) => {
    if (lock.current) return;
    lock.current = true;
    setAlternative(null);
    setStatus('processing');
    timer.current = window.setTimeout(() => {
      if (!declined) {
        setCard(''); setExpiry(''); setCvc('');
        onPaidRef.current();
        return;
      }
      lock.current = false;
      setStatus('failed');
    }, PROCESSING_DELAY_MS);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (lock.current) return;
    setTried(true);
    const firstInvalid = !cardOk ? 'co-card-number' : !expiryOk ? 'co-card-expiry' : !cvcOk ? 'co-card-cvc' : undefined;
    if (firstInvalid) {
      requestAnimationFrame(() => document.getElementById(firstInvalid)?.focus());
      return;
    }
    // Conventional test decline number keeps retry reachable without user-facing demo controls.
    pay(card.replace(/\D/g, '') === '4000000000000002');
  };

  return <>
    <form className="lr-co-form" onSubmit={submit} noValidate aria-label="Оплата заказа" aria-busy={processing}>
      <fieldset className="lr-co-payment-fields" disabled={processing}>
        <legend className="sr-only">Данные банковской карты</legend>
        <Surface className="lr-co-card" data-testid="section-payment">
          <div className="lr-co-brands" aria-label="Принимаемые карты">
            <img src={`${import.meta.env.BASE_URL}images/payment-mir.svg`} alt="МИР" width="40" height="18" />
            <img src={`${import.meta.env.BASE_URL}images/payment-visa.svg`} alt="Visa" width="40" height="18" />
            <img src={`${import.meta.env.BASE_URL}images/payment-mastercard.svg`} alt="Mastercard" width="30" height="18" />
          </div>
          <CheckoutField id="co-card-number" label="Номер карты" placeholder="0000 0000 0000 0000" value={card}
            onChange={(value) => setCard(formatCardNumber(value))} testId="input-card-number"
            inputProps={{ inputMode: 'numeric', autoComplete: 'off', name: 'card-number', maxLength: 19, required: true }}
            errorMessage={tried && !cardOk ? 'Проверьте номер карты' : undefined} />
          <div className="lr-co-row">
            <CheckoutField id="co-card-expiry" label="Срок действия" placeholder="ММ/ГГ" value={expiry}
              onChange={(value) => setExpiry(formatExpiry(value))} testId="input-card-expiry"
              inputProps={{ inputMode: 'numeric', autoComplete: 'off', name: 'card-expiry', maxLength: 5, required: true }}
              errorMessage={tried && !expiryOk ? 'Проверьте срок действия' : undefined} />
            <CheckoutField id="co-card-cvc" label="CVC-код" value={cvc} password testId="input-card-cvc"
              onChange={(value) => setCvc(value.replace(/\D/g, '').slice(0, 3))}
              inputProps={{ inputMode: 'numeric', autoComplete: 'off', name: 'card-cvc', maxLength: 3, required: true }}
              errorMessage={tried && !cvcOk ? 'Введите 3 цифры' : undefined} />
          </div>
        </Surface>
      </fieldset>
      {status === 'failed' && <InfoBanner variant="negative" className="lr-co-fail" subtitle={PAYMENT_ERROR} data-testid="status-payment-error" />}
      {processing && <p className="lr-co-processing" role="status" data-testid="status-payment-processing">
        <span className="lr-co-dot" aria-hidden="true" />Проверяем оплату…</p>}
      <ImpButton type="submit" variant="brand" fullWidth disabled={processing}
        text={processing ? 'Проверяем оплату…' : status === 'failed' ? 'Повторить оплату' : `Оплатить ${price}`}
        data-testid={status === 'failed' ? 'button-retry-payment' : 'button-mock-payment'} />
      <section className="lr-co-renewal" aria-label="Автопродление курса" data-testid="section-auto-renew">
        <label className="lr-co-renewal-toggle" htmlFor="co-auto-renew">
          <input id="co-auto-renew" type="checkbox" checked={autoRenew} onChange={(event) => setAutoRenew(event.target.checked)}
            disabled={processing} aria-describedby="co-auto-renew-notice" data-testid="checkbox-auto-renew" />
          <span>Продлевать автоматически</span>
        </label>
        <div className="lr-co-renewal-notice" id="co-auto-renew-notice" role="note" data-testid="text-auto-renew-notice">
          <span className="lr-co-renewal-icon" aria-hidden="true">i</span>
          <p><strong>Обратите внимание:</strong> 24.12.2026 полный доступ к пакету курсов автоматически продлится на месяц по цене <strong>3 910₽</strong>. Соглашаясь на автопродление, вы разрешаете автоматическое продление подписки. Вы можете отменить автопродление сейчас, сняв отметку, или в любое время в личном кабинете.</p>
        </div>
      </section>
      <p className="lr-co-caption lr-co-payment-consent" data-testid="text-payment-consent">
        Нажимая "Оплатить", я соглашаюсь на передачу персональных данных в ООО "ПРЕПРЕП.РУ" и принимаю пользовательскую документацию
      </p>
      <ImpButton text="СБП" variant="secondary" size="medium" fullWidth disabled={processing}
        onClick={() => setAlternative('sbp')} aria-haspopup="dialog" data-testid="button-pay-sbp" />
      <ImpButton text="ЮMoney" variant="secondary" size="medium" fullWidth disabled={processing}
        onClick={() => setAlternative('yoomoney')} aria-haspopup="dialog" data-testid="button-pay-yoomoney" />
    </form>
    <ImportedModal open={alternative !== null} onClose={() => setAlternative(null)} night testId="dialog-payment-method">
      <ModalTitle>{alternative === 'sbp' ? 'Оплата через СБП' : 'Оплата через ЮMoney'}</ModalTitle>
      <p className="lr-co-line"><span>К оплате</span><b>{price}</b></p>
      <ModalActions>
        <ImpButton text={`Оплатить ${price}`} variant="brand" onClick={() => pay(false)} data-testid="button-confirm-alternative" />
        <ImpButton text="Отмена" variant="secondary" onClick={() => setAlternative(null)} />
      </ModalActions>
    </ImportedModal>
  </>;
}
