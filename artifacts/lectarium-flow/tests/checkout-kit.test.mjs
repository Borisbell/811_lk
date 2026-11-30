import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (file) => readFileSync(new URL(`../src/components/lectarium/${file}`, import.meta.url), 'utf8');
const source = read('PurchaseScreen.tsx');
const form = read('purchase/OrderForm.tsx');
const payment = read('purchase/PaymentPanel.tsx');
const success = read('purchase/SuccessView.tsx');
const summary = read('purchase/OrderSummaryCard.tsx');

test('course order summary shows the period and price without duplicate payment copy', () => {
  assert.match(summary, /Период оплаты/);
  assert.match(summary, /1 месяц занятий/);
  assert.doesNotMatch(summary, /Разовый платёж\. Автоматических списаний не будет\./);
  assert.doesNotMatch(summary, /Стоимость тарифа|text-summary-price|\/ месяц/);
  assert.equal((summary.match(/\{summary\.price\}/g) || []).length, 1);
});
const field = read('purchase/CheckoutField.tsx');
const css = read('purchase-screen.css');

test('checkout fields, surfaces and notices use real kit components', () => {
  assert.match(field, /import \{ InputField \} from '@uchi\/ui-kit'/);
  assert.match(form, /import \{ Surface \} from '@uchi\/ui-kit'/);
  assert.doesNotMatch(form, /<CheckoutRadio\b|parentName|childName|recipient|demoFilledDraft/);
  assert.match(summary, /<Divider \/>/);
  for (const label of ['Телефон родителя для связи', 'Email родителя для доступа']) {
    assert.ok(form.includes(`label="${label}"`), label);
  }
  for (const label of ['Номер карты', 'Срок действия', 'CVC-код']) assert.ok(payment.includes(`label="${label}"`), label);
  assert.doesNotMatch(summary, /text-summary-(?:exam|teacher|duration)|Длительность/);
  assert.match(field, /aria-describedby/);
});

test('checkout actions use the shared kit button adapter; logo remains a brand asset', () => {
  assert.equal((source.match(/<button\b/g) || []).length, 1);
  assert.match(source, /className="lr-co-logo"/);
  for (const [file, id] of [[form, 'button-to-payment'], [payment, 'button-mock-payment'], [payment, 'button-retry-payment'], [success, 'button-back-to-cabinet']]) {
    assert.ok(file.includes(id), id);
  }
  for (const id of ['button-pay-sbp', 'button-pay-yoomoney', 'button-confirm-alternative']) assert.ok(payment.includes(id));
});

test('customer checkout has no MAX, QR or prototype-only copy', () => {
  for (const file of [source, form, payment, success, summary]) {
    assert.doesNotMatch(file, /\bMAX\b|QrCode|lr-co-qr|lr-co-max|Демо|демо|Демонстрац|Это прототип|ожидает юридического|будут добавлены после/);
  }
  assert.match(payment, /Не удалось провести оплату\. Попробуйте ещё раз/);
  assert.match(payment, /Проверяем оплату…/);
  assert.match(success, /Оплата прошла успешно!/);
  assert.match(success, /<h1 id="co-success-title">Свяжемся в течение 24 часов<\/h1>/);
  assert.match(success, /Сначала — звонок тьютора/);
  assert.match(success, /Затем — инструкция на почту/);
  assert.match(success, /После звонка отправим инструкцию/);
  assert.ok(success.indexOf('Сначала — звонок тьютора') < success.indexOf('Затем — инструкция на почту'));
  assert.doesNotMatch(success, /Заказ оформлен|проверить возможность|Доступ появится после подготовки/);
  assert.match(success, /Вернуться в личный кабинет/);
  assert.doesNotMatch(success, /Начать обучение/);
  assert.match(form, /Перейти к оплате/);
});

test('card details remain in component memory, with validation and a synchronous duplicate-submit lock', () => {
  assert.doesNotMatch(payment, /localStorage|sessionStorage|fetch\(|console\.|setDraft/);
  assert.match(payment, /if \(lock\.current\) return/);
  assert.match(payment, /lock\.current = true/);
  assert.match(payment, /isLuhnValid\(card\)/);
  assert.match(payment, /isExpiryValid\(expiry\)/);
  assert.match(payment, /disabled=\{processing\}/);
  assert.match(payment, /setCard\(''\); setExpiry\(''\); setCvc\(''\)/);
});

test('checkout styles use shared roles without custom control geometry or palette mixes', () => {
  assert.match(source, /className="lr-imported lr-checkout"/);
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|rgba?\(|color-mix\(/i);
  assert.doesNotMatch(css, /font-size\s*:|font-weight\s*:/);
  assert.match(css, /--input-primary-content: var\(--p-space-cadet\)/);
});

test('order summary and promo entry exist only on payment; contacts have the tariffs return link', () => {
  assert.doesNotMatch(source, /Этот курс уже есть|text-already-active|lr-co-already/);
  assert.match(css, /\.lr-checkout \.lr-co-change button \{ padding-inline: 0; justify-content: flex-start; text-align: left; \}/);
  assert.match(source, /backLabel="Назад к тарифам" onBack=\{onBack\}/);
  assert.match(source, /\{payment && <aside/);
  assert.match(source, /return <CheckoutFrame onHome=\{onHome\} wide>/);
  assert.doesNotMatch(source, /wide=\{payment\}/);
  assert.match(css, /:root:has\(\.lr-checkout\) \{ scrollbar-gutter: stable; \}/);
  assert.match(css, /grid-template-columns: minmax\(0, 420px\) minmax\(0, 360px\); justify-content: center; gap: var\(--imp-s-32\)/);
  assert.match(summary, /У меня есть промокод/);
  assert.doesNotMatch(summary, /Изменить тариф|onChangePlan/);
  assert.match(summary, /aria-expanded=\{promoOpen\}/);
  assert.match(summary, /<CheckoutField id="co-promo"/);
  assert.match(summary, /onSubmit=\{applyPromo\}/);
  assert.match(summary, /Введите промокод/);
  assert.match(summary, /Не удалось проверить промокод/);
});

test('automatic renewal notice and consent copy sit below card payment and before other payment methods', () => {
  assert.ok(payment.includes('Нажимая "Оплатить", я соглашаюсь на передачу персональных данных в ООО "ПРЕПРЕП.РУ" и принимаю пользовательскую документацию'));
  assert.match(payment, /Продлевать автоматически/);
  assert.match(payment, /checked=\{autoRenew\}/);
  assert.match(payment, /24\.12\.2026 курс автоматически продлится на месяц, с карты спишется 3 000 ₽\. Отключить автопродление можно сейчас, сняв отметку, или позже в личном кабинете\./);
  assert.doesNotMatch(payment, /Деньги за отдельные предметы, входящие в него, больше списываться не будут/);
  for (const logo of ['payment-mir.svg', 'payment-visa.svg', 'payment-mastercard.svg']) assert.ok(payment.includes(logo));
  assert.match(css, /\.lr-co-renewal-notice p \{ margin: 0; font: var\(--imp-font-caption\); line-height: 1\.5; \}/);
  assert.match(css, /\.lr-co-renewal-toggle input \{[\s\S]*?background: var\(--p-white\);/);
  assert.match(css, /input:checked \{\s*background: var\(--button-primary-background\);/);
  assert.match(css, /input:checked::after \{ opacity: 1; \}/);
  assert.match(css, /border: solid var\(--p-white\);/);
  assert.match(css, /\.lr-co-renewal-icon \{[^}]*background: var\(--button-primary-background\);/);
  const renewal = payment.indexOf('data-testid="section-auto-renew"');
  const consent = payment.indexOf('data-testid="text-payment-consent"');
  assert.ok(consent > payment.indexOf("'button-mock-payment'"));
  assert.ok(renewal > payment.indexOf("'button-mock-payment'"));
  assert.ok(renewal < consent);
  assert.ok(consent < payment.indexOf('data-testid="button-pay-sbp"'));
  assert.match(payment, /className="lr-co-caption lr-co-payment-consent"/);
});
