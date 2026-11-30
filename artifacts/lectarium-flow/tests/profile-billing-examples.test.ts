import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allBillingExamples, billingExamples, courseBillingExamples, exampleRenewal, parseBillingRenewals, setExampleRenewal } from '../src/components/lectarium/profileBillingExamples';

test('history contains two individual subscriptions and a single indivisible package', () => {
  assert.equal(billingExamples.filter(p => p.kind === 'subject').length, 2);
  assert.equal(billingExamples.filter(p => p.kind === 'package').length, 1);
  assert.equal(billingExamples.find(p => p.id === 'russian')?.paidAmount, 1290);
  assert.equal(billingExamples.find(p => p.id === 'english')?.paidAmount, 990);
  assert.equal(billingExamples.find(p => p.id === 'languages-package')?.paidAmount, 1584);
});

test('disabling one subject does not change the other subject or package, including after reload', () => {
  const state = { renewal: true, billingRenewals: { english: true } };
  const russianOff = setExampleRenewal(state.billingRenewals, 'russian', false);
  const restored = { ...state, billingRenewals: parseBillingRenewals(JSON.parse(JSON.stringify(russianOff))) };
  assert.equal(exampleRenewal(restored, 'russian'), false);
  assert.equal(exampleRenewal(restored, 'english'), true);
  assert.equal(exampleRenewal(restored, 'languages-package'), true);
  const packageOff = { ...restored, billingRenewals: setExampleRenewal(restored.billingRenewals, 'languages-package', false) };
  assert.equal(exampleRenewal(packageOff, 'russian'), false);
  assert.equal(exampleRenewal(packageOff, 'english'), true);
  assert.equal(exampleRenewal(packageOff, 'languages-package'), false);
  assert.equal(exampleRenewal({ ...packageOff, billingRenewals: setExampleRenewal(packageOff.billingRenewals, 'russian', true) }, 'russian'), true);
  assert.deepEqual(state.billingRenewals, { english: true });
});

test('every illustrative transaction has complete plausible terms and independent course renewal', () => {
  for (const purchase of allBillingExamples) {
    assert.ok(purchase.accessPeriod);
    assert.match(purchase.accessPeriod!, /^\d+ месяц(?:а|ев)?$/);
    assert.ok(purchase.paidAmount! > 0);
    assert.ok(Date.parse(purchase.accessEndsAt!) > Date.parse(purchase.paidAt!));
  }
  const state = { renewal: true, billingRenewals: {} };
  assert.equal(exampleRenewal(state, 'course-maths'), true);
  assert.equal(exampleRenewal(state, 'course-russian'), false);
  const changed = { ...state, billingRenewals: setExampleRenewal(state.billingRenewals, 'course-maths', false) };
  assert.equal(exampleRenewal(changed, 'course-maths'), false);
  assert.equal(exampleRenewal(changed, 'course-informatics'), true);
  const restored = parseBillingRenewals(JSON.parse(JSON.stringify(changed.billingRenewals)));
  assert.deepEqual(restored, { 'course-maths': false });
  assert.equal(courseBillingExamples.length, 3);
});

test('old shared renewal preference migrates without silently enabling cancelled renewals', () => {
  assert.equal(exampleRenewal({ renewal: false, billingRenewals: {} }, 'russian'), false);
  assert.equal(exampleRenewal({ renewal: false, billingRenewals: { english: true } }, 'english'), true);
  assert.deepEqual(parseBillingRenewals({ russian: false, english: 'false', unknown: true }), { russian: false });
  for (const invalid of [null, [], 'true']) assert.deepEqual(parseBillingRenewals(invalid), {});
});
