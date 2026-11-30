import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  draftForOrder, emptyDraft, firstInvalidField, getOrderSummary, instructionEmail, orderKeyFor,
  parseCheckoutDraft, receiptEmail, validateCheckout,
} from '../src/components/lectarium/purchase/checkoutModel';
import { completePurchase, getAccessStatus, initialState, parsePrototypeState, recordPurchase, setPurchaseAccess } from '../src/components/lectarium/prototypeState';
import { getCoursePlans } from '../src/components/lectarium/coursePlans';
import { catalogCourses, getCatalogCourseTitle } from '../src/components/lectarium/catalogCourses';

const valid = { ...emptyDraft, phone: '+7 (916) 482-37-15', email: 'access@example.ru' };

test('only contact phone and access email are required; inline errors have a stable focus order', () => {
  const errors = validateCheckout(emptyDraft);
  assert.deepEqual(Object.keys(errors), ['phone', 'email']);
  assert.equal(firstInvalidField(errors), 'phone');
  assert.ok(validateCheckout({ ...valid, email: 'bad@' }).email);
  assert.ok(validateCheckout({ ...valid, phone: '+7 (123)' }).phone);
  assert.deepEqual(validateCheckout(valid), {});
  assert.equal(instructionEmail(valid), valid.email);
  assert.equal(receiptEmail(valid), valid.email);
});

test('old drafts retain the selected access email and phone, not unused names or card fields', () => {
  for (const recipient of ['parent', 'child']) {
    const restored = parseCheckoutDraft(JSON.stringify({
      parentPhone: valid.phone, parentEmail: 'parent@example.ru', childEmail: 'child@example.ru',
      parentName: 'Родитель', childName: 'Ученик', recipient, card: '4242424242424242', cvc: '123', expiry: '12/36',
      consent: true, step: 'payment', orderKey: 'Математика:pro', orderId: 'old-order',
    }));
    assert.equal(restored.phone, valid.phone);
    assert.equal(restored.email, `${recipient}@example.ru`);
    assert.equal(restored.step, 'payment');
    assert.equal(restored.orderId, 'old-order');
    assert.deepEqual(Object.keys(restored).sort(), ['email', 'orderId', 'orderKey', 'phone', 'step']);
  }
});

test('draft parses defensively and never silently adds an email from a student profile', () => {
  for (const raw of ['{bad', 'null', '[]', '5', null]) assert.deepEqual(parseCheckoutDraft(raw), emptyDraft);
  assert.deepEqual(parseCheckoutDraft(JSON.stringify(valid)), valid);
  assert.equal(draftForOrder(emptyDraft, orderKeyFor('Математика', 'pro')).email, '');
  const kept = draftForOrder({ ...valid, orderKey: 'old', step: 'payment', orderId: 'o1' }, 'new');
  assert.equal(kept.email, valid.email);
  assert.equal(kept.phone, valid.phone);
  assert.equal(kept.step, 'order');
  assert.equal(kept.orderId, '');
});

test('summary keeps only the canonical title, tariff and price', () => {
  const plan = getCoursePlans('Математика')[1];
  const summary = getOrderSummary('Математика', plan);
  assert.deepEqual(summary, {
    title: getCatalogCourseTitle(catalogCourses.find((c) => c.id === 'maths-ege')!),
    planName: plan.name, price: plan.price,
  });
});

test('purchases keep contact details, are idempotent and always start with access pending', () => {
  const order = { orderId: 'order-1', contactPhone: valid.phone, instructionEmail: valid.email, receiptEmail: valid.email, paidAmount: 5000, paidAt: '2026-11-12T12:00:00.000Z' };
  const once = completePurchase(initialState, order);
  assert.equal(completePurchase(once, order), once);
  assert.equal(once.purchases[0].accessStatus, 'pending');
  assert.equal(once.purchases[0].contactPhone, valid.phone);
  assert.equal(once.purchases[0].paidAmount, 5000);
  assert.deepEqual(parsePrototypeState(JSON.stringify(once)).purchases, once.purchases);
  assert.equal(getAccessStatus(recordPurchase(initialState).purchases[0]), 'pending');
  const ready = setPurchaseAccess(once, 'Математика', 'ready');
  assert.equal(getAccessStatus(parsePrototypeState(JSON.stringify(ready)).purchases[0]), 'ready');
  assert.equal(setPurchaseAccess(initialState, 'Математика', 'ready'), initialState);
  assert.equal(getAccessStatus({}), 'pending');
});
