import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initialState, parsePrototypeState, recordPurchase } from '../src/components/lectarium/prototypeState';

test('migrates the previous purchase without replacing its subject or tariff', () => {
  const migrated = parsePrototypeState(JSON.stringify({
    purchased: true, purchasedCourseSubject: 'Русский язык', purchasedPlanId: 'premium',
    courseSubject: 'Математика', planId: 'base', subjects: ['Русский язык', 'Математика'],
  }));
  assert.deepEqual(migrated.purchases, [{ subject: 'Русский язык', planId: 'premium' }]);
  assert.deepEqual(migrated.subjects, ['Русский язык', 'Математика профильная']);
});

test('buying another subject preserves the first purchase across persistence', () => {
  const first = recordPurchase(initialState);
  const second = recordPurchase({ ...first, courseSubject: 'Русский язык', planId: 'premium' });
  assert.equal(second.purchases.length, 2);
  assert.deepEqual(second.purchases[0], first.purchases[0]);
  assert.deepEqual(parsePrototypeState(JSON.stringify(second)), second);
});

test('confirming the same subject does not duplicate its purchase', () => {
  const purchased = recordPurchase(initialState);
  assert.equal(recordPurchase(purchased).purchases.length, 1);
});

test('rejects invalid stored subjects, tariffs, classes, and duplicate purchases', () => {
  const restored = parsePrototypeState(JSON.stringify({
    profile: { grade: 100 }, purchases: [
      { subject: 'Математика', planId: 'base' },
      { subject: 'Математика', planId: 'pro' },
      { subject: 'Неизвестный предмет', planId: 'pro' },
      { subject: 'Русский язык', planId: 'invalid' },
    ],
  }));
  assert.equal(restored.profile.grade, 10);
  assert.deepEqual(restored.purchases, [{ subject: 'Математика', planId: 'pro' }]);
});

test('passwords and other legacy credentials are never copied to state', () => {
  const restored = parsePrototypeState(JSON.stringify({
    password: 'test-only-do-not-store', profile: { password: 'test-only-do-not-store' },
  }));
  assert.equal(JSON.stringify(restored).includes('test-only-do-not-store'), false);
});

test('empty or invalid storage is handled safely', () => {
  for (const raw of [null, '{', 'null', '[]', '"text"']) {
    assert.deepEqual(parsePrototypeState(raw), initialState);
  }
});

test('purchase terms and actual payment metadata survive save and reload, including false and zero', () => {
  const purchase = {
    subject: 'Математика', planId: 'pro', accessPeriod: '10 месяцев',
    accessEndsAt: '2027-06-30', autoRenew: false, paidAmount: 0, paidAt: '2026-09-01',
  };
  const restored = parsePrototypeState(JSON.stringify({ ...initialState, purchases: [purchase] }));
  assert.deepEqual(restored.purchases, [purchase]);
  assert.deepEqual(parsePrototypeState(JSON.stringify(restored)), restored);
});

test('invalid optional payment metadata is not shown as a charge or a renewal decision', () => {
  const restored = parsePrototypeState(JSON.stringify({
    ...initialState,
    purchases: [{ subject: 'Математика', planId: 'pro', accessPeriod: ' ', accessEndsAt: 'invalid',
      paidAt: 'invalid', autoRenew: 'false', paidAmount: -1 }],
  }));
  assert.deepEqual(restored.purchases, [{ subject: 'Математика', planId: 'pro' }]);
});
