import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getCoursePlans, isPlanId, planNames, planPrices } from './coursePlans';
import { mathCourseTariffs } from './mathCourseContent';
import { subjectCourseTariffs } from './subjectCourseContent';
import { getTariffComparison } from './tariffComparison';

for (const subject of ['Математика', 'Русский язык', 'Информатика']) {
  test(`${subject}: course cards and checkout share names, monthly demo prices and benefits`, () => {
    const tariffs = subject === 'Математика' ? mathCourseTariffs : subjectCourseTariffs;
    const plans = getCoursePlans(subject);
    assert.deepEqual(plans.map(({ name }) => name), ['Самостоятельно', 'С поддержкой', 'Персонально']);
    assert.deepEqual(plans.map(({ price }) => price), ['3 000 ₽', '5 000 ₽', '10 000 ₽']);
    const comparison = getTariffComparison(tariffs);
    for (const tariff of tariffs) {
      const plan = plans.find(({ id }) => id === tariff.id)!;
      assert.equal(plan.name, planNames[tariff.id]);
      assert.equal(plan.price, planPrices[tariff.id]);
      assert.equal(plan.caption, tariff.intro);
      assert.deepEqual(plan.features, tariff.features.map((feature) => feature.replace('ПРО', 'Про')));
      assert.ok(!plan.freeAccess);
      assert.match(plan.terms, /Оплата не подключена/);
      const displayed = comparison.plans.find(({ id }) => id === tariff.id)!;
      assert.deepEqual(
        comparison.groups.flatMap(({ rows }) => rows)
          .filter((row) => displayed.own.has(row.source)).map((row) => row.source).sort(),
        tariff.features.filter((feature) => !feature.startsWith('Всё, что есть')).sort(),
      );
    }
  });
}

test('unknown subjects do not acquire verified subject entitlements', () => {
  const plans = getCoursePlans('Другой предмет');
  assert.ok(plans.every((plan) => plan.terms === 'Условия и срок доступа уточняются'));
  assert.ok(!plans.some((plan) => plan.features.includes('Гарантия поступления')));
});

test('persisted plan IDs are accepted only from the supported set', () => {
  for (const id of ['base', 'pro', 'premium']) assert.equal(isPlanId(id), true);
  for (const id of [null, undefined, '', 'ПРО', 'invalid', 1, {}]) assert.equal(isPlanId(id), false);
});
