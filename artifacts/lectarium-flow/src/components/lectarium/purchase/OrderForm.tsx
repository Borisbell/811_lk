import { useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import { Surface } from '@uchi/ui-kit';
import { ImpButton } from '../imported/ImportedModal';
import { formatConsultationPhone } from '../consultationPhone';
import { CheckoutField } from './CheckoutField';
import { createOrderId, firstInvalidField, validateCheckout, type CheckoutDraft } from './checkoutModel';

export function OrderForm({ draft, setDraft }: { draft: CheckoutDraft; setDraft: Dispatch<SetStateAction<CheckoutDraft>> }) {
  // Preview-only legal placeholders were removed. Approved legal copy is still required before live payments.
  const [submitted, setSubmitted] = useState(false);
  const errors = submitted ? validateCheckout(draft) : {};
  const update = (patch: Partial<CheckoutDraft>) => setDraft((previous) => ({ ...previous, ...patch }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    const first = firstInvalidField(validateCheckout(draft));
    if (first) {
      requestAnimationFrame(() => document.getElementById(`co-${first}`)?.focus());
      return;
    }
    setDraft((previous) => ({ ...previous, step: 'payment', orderId: previous.orderId || createOrderId() }));
  };
  return <form className="lr-co-form" onSubmit={submit} noValidate aria-label="Оформление заказа">
    <Surface className="lr-co-block" data-testid="section-contacts">
      <CheckoutField id="co-phone" label="Телефон родителя для связи" placeholder="+7 (___) ___-__-__"
        value={draft.phone} testId="input-contact-phone"
        onChange={(value) => update({ phone: formatConsultationPhone(value) })} errorMessage={errors.phone}
        caption="Специалист расскажет, как устроена платформа, и поможет начать занятия."
        inputProps={{ type: 'tel', inputMode: 'tel', autoComplete: 'tel', name: 'contact-phone', required: true }} />
      <CheckoutField id="co-email" label="Email родителя для доступа" placeholder="name@mail.ru"
        value={draft.email} testId="input-access-email"
        onChange={(value) => update({ email: value })} errorMessage={errors.email}
        caption="На эту почту оформим доступ к обучению и отправим инструкцию."
        inputProps={{ type: 'email', inputMode: 'email', autoComplete: 'email', name: 'access-email', required: true }} />
    </Surface>
    <p className="lr-co-caption" data-testid="text-learning-notice">
      Занятия проходят на платформе Лектариума. После оплаты подготовим доступ и свяжемся с вами.
    </p>
    <ImpButton text="Перейти к оплате" type="submit" variant="brand" fullWidth data-testid="button-to-payment" />
  </form>;
}
