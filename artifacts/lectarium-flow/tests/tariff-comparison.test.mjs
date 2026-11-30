import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { getTariffComparison } from '../src/components/lectarium/tariffComparison.ts';
import { mathCourseTariffs } from '../src/components/lectarium/mathCourseContent.ts';
import { subjectCourseTariffs } from '../src/components/lectarium/subjectCourseContent.ts';

for (const [name, tariffs] of [['math', mathCourseTariffs], ['Russian/informatics', subjectCourseTariffs]]) {
  test(`${name}: grouped comparison preserves every source benefit and correctly expands inherited plans`, () => {
    const { groups, plans } = getTariffComparison(tariffs);
    assert.deepEqual(plans.map((plan) => plan.id), ['base', 'pro', 'premium']);
    assert.equal(plans[0].name, 'Самостоятельно');
    assert.deepEqual(groups.map((group) => group.id), ['learning', 'practice', 'support']);
    const rows = groups.flatMap((group) => group.rows);
    assert.equal(rows.length, 13);
    assert.equal(new Set(rows.map((row) => row.id)).size, rows.length);
    assert.deepEqual(plans.map((plan) => plan.included.size), [3, 12, 13]);
    assert.deepEqual(plans.map((plan) => plan.own.size), [3, 9, 2]);
    assert.deepEqual(plans.map((plan) => plan.inheritanceNotes), [[], ['Всё, что есть в «Самостоятельно», плюс:'], ['Всё, что есть в тарифе «С поддержкой», плюс:']]);
    for (const plan of plans) {
      assert.equal(rows.filter((row) => plan.own.has(row.source)).length, plan.own.size);
      for (const own of plan.own) assert.ok(plan.included.has(own));
    }
    for (const tariff of tariffs) {
      const plan = plans.find((entry) => entry.id === tariff.id);
      for (const benefit of tariff.features.filter((feature) => !feature.startsWith('Всё, что есть в '))) {
        assert.ok(plan.included.has(benefit), benefit);
        assert.ok(rows.some((row) => row.source === benefit), benefit);
      }
    }
    for (const source of plans[0].included) assert.ok(plans[1].included.has(source));
    for (const source of plans[1].included) assert.ok(plans[2].included.has(source));
    const tutor = rows.find((row) => row.id === 'tutor');
    assert.equal(plans[0].included.has(tutor.source), false);
    assert.equal(plans[1].included.has(tutor.source), false);
    assert.equal(plans[2].included.has(tutor.source), true);
    assert.equal(tutor.highlight, undefined);
    assert.match(tutor.detail, /Каждую неделю/);
    assert.match(rows.find((row) => row.id === 'mocks').detail, /Каждый месяц, с разбором ошибок/);
    assert.match(rows.find((row) => row.id === 'progress').detail, /Отчёты родителям — 2 раза в месяц/);
    assert.equal(rows.find((row) => row.id === 'plan').detail, '2 раза в месяц');
    assert.equal(rows.find((row) => row.id === 'materials').detail, 'К каждому занятию');
  });
}

test('new source benefits stay visible and inherit correctly without needing a copy rewrite first', () => {
  const tariffs = mathCourseTariffs.map((tariff) => ({
    ...tariff, features: [...tariff.features, ...(tariff.id === 'pro' ? ['Новая возможность из исходных условий'] : [])],
  }));
  const { groups, plans } = getTariffComparison(tariffs);
  const extra = groups.find((group) => group.id === 'additional').rows[0];
  assert.equal(extra.label, 'Новая возможность из исходных условий');
  assert.deepEqual(plans.map((plan) => plan.included.has(extra.source)), [false, true, true]);
  assert.deepEqual(plans.map((plan) => plan.own.has(extra.source)), [false, true, false]);
});

test('invalid inheritance fails explicitly instead of silently hiding tariff conditions', () => {
  assert.throws(() => getTariffComparison(mathCourseTariffs.slice(1)), /Missing inherited tariff/);
  assert.throws(() => getTariffComparison([mathCourseTariffs[0], mathCourseTariffs[0]]), /unique/);
  assert.throws(() => getTariffComparison([{ ...mathCourseTariffs[0], features: ['Всё, что есть в Стандарте'] }]), /Circular/);
});

test('comparison keeps existing price IDs, kit components, checkout callback and open benefit rows', () => {
  const component = readFileSync(new URL('../src/components/lectarium/CourseTariffs.tsx', import.meta.url), 'utf8');
  const landing = readFileSync(new URL('../src/components/lectarium/CourseDetail.tsx', import.meta.url), 'utf8');
  assert.match(component, /import \{ Surface \} from '@uchi\/ui-kit'/);
  assert.match(component, /planPrices\[p.id\]/);
  assert.match(component, /data-testid=\{`text-plan-price-\$\{p.id\}`\}/);
  assert.match(component, /data-testid=\{`button-checkout-plan-\$\{p.id\}`\} onClick=\{\(\) => onChoosePlan\(p.id\)\}/);
  assert.match(component, /backgroundColor: 'var\(--ct-surface\)'/);
  assert.match(landing, /<CourseTariffs tariffs=\{tariffs\} onChoosePlan=\{onChoosePlan\}/);
  assert.doesNotMatch(component, /<details|<summary|Accordion/);
  assert.match(component, /p.own.has\(row.source\)/);
});

test('checkout buttons are inside the colored headers and PRO has the Popular badge', () => {
  const component = readFileSync(new URL('../src/components/lectarium/CourseTariffs.tsx', import.meta.url), 'utf8');
  const header = component.match(/<header className="ct-head">([\s\S]*?)<\/header>/)?.[1];
  assert.ok(header);
  assert.match(header, /text="Оформить"/);
  assert.match(header, /<span className="ct-price-period">\/ месяц<\/span>/);
  assert.match(header, /tone=\{p.id === 'pro' \? 'brand' : 'primary'\}/);
  assert.match(header, /onClick=\{\(\) => onChoosePlan\(p.id\)\}/);
  assert.match(header, /<p className="ct-renewal">Автоматическое продление в конце месяца<\/p>/);
  assert.ok(header.indexOf('className="ct-renewal"') > header.indexOf('className="ct-action"'));
  assert.match(header, /<span className="ct-badge">Популярный<\/span>/);
  assert.doesNotMatch(component, /С обратной связью/);
  assert.equal(component.match(/text="Оформить"/g)?.length, 1);
  const css = readFileSync(new URL('../src/components/lectarium/course-tariffs.css', import.meta.url), 'utf8');
  assert.match(css, /\.ct-head \{[^}]*background: var\(--cd-lav\)/);
  assert.match(css, /\.ct-card-pro \.ct-head \{[^}]*background: var\(--cd-vivid\)/);
  assert.match(css, /\.ct-price-period \{ font: var\(--cd-font-small-bold\); font-size: 20px;/);
  assert.match(css, /\.ct-renewal \{ margin: 0; font: var\(--cd-font-caption\); opacity: \.65; \}/);
  assert.doesNotMatch(css, /\.cd-page \.ct-card-premium \{/);
  assert.doesNotMatch(css, /\.ct-row\.is-highlight/);
  assert.match(css, /\.cd-page \.ct-name \{[^}]*text-transform: none/);
  assert.match(component, /import \{ planNames, planPrices, type PlanId \} from '\.\/coursePlans'/);
  assert.match(header, /\{planNames\[p.id\]\}/);
});

test('benefits form compact continuous lists without category headings or dividers', () => {
  const css = readFileSync(new URL('../src/components/lectarium/course-tariffs.css', import.meta.url), 'utf8');
  const component = readFileSync(new URL('../src/components/lectarium/CourseTariffs.tsx', import.meta.url), 'utf8');
  const rowStyle = css.match(/\.ct-row \{([^}]*)\}/)?.[1] ?? '';
  assert.doesNotMatch(rowStyle, /border-top:/);
  assert.match(rowStyle, /padding: var\(--cd-space-8\) 0/);
  assert.doesNotMatch(css, /ct-group|border-top:/);
  assert.doesNotMatch(component, /<h4|g.title|ct-group/);
  assert.match(component, /const rows = groups.flatMap\(\(g\) => g.rows\)/);
  assert.doesNotMatch(css, /--ct-rows|subgrid/);
  assert.match(css, /\.ct-grid \{[^}]*align-items: stretch/);
  assert.match(component, /<ul className="ct-benefits" role="list">/);
  assert.match(component, /<li key=\{row.id\}/);
});

test('tariffs summarize inherited benefits and show only their own additions with checkmarks', () => {
  const component = readFileSync(new URL('../src/components/lectarium/CourseTariffs.tsx', import.meta.url), 'utf8');
  assert.match(component, /p.inheritanceNotes.map\(\(note\) =>/);
  assert.doesNotMatch(component, /В тариф входит|<Info/);
  assert.match(component, /rows.filter\(\(row\) => p.own.has\(row.source\)\)/);
  assert.match(component, /<img className="ct-icon"[^>]*images\/course-outcome-check\.png[^>]*alt="" aria-hidden="true"/);
  assert.doesNotMatch(component, /Minus|LockKeyhole|is-off/);
});

test('header corners account for the thicker PRO border and both badges have pill corners', () => {
  const css = readFileSync(new URL('../src/components/lectarium/course-tariffs.css', import.meta.url), 'utf8');
  const pageCss = readFileSync(new URL('../src/components/lectarium/course-detail.css', import.meta.url), 'utf8');
  assert.match(css, /\.cd-page \.ct-card \{[^}]*--ct-border-width: 1px/);
  assert.match(css, /\.cd-page \.ct-card-pro \{[^}]*--ct-border-width: 2px/);
  assert.match(css, /\.cd-page \.ct-card-pro \{[^}]*background-image: linear-gradient\(var\(--cd-vivid\), var\(--cd-vivid\)\)/);
  assert.match(css, /\.ct-head \{[^}]*border-radius: calc\(var\(--cd-radius-card\) - var\(--ct-border-width\)\)/);
  const sharedBadges = pageCss.match(/\.cd-pill, \.ct-badge \{([^}]*)\}/)?.[1];
  assert.ok(sharedBadges);
  assert.match(sharedBadges, /border-radius: 9999px/);
  assert.match(sharedBadges, /display: inline-flex/);
  assert.match(sharedBadges, /height: calc\(var\(--caption-bold-line-height\) \+ var\(--cd-space-8\) \+ var\(--cd-space-8\)\)/);
  assert.match(sharedBadges, /font: var\(--cd-font-caption-bold\)/);
  assert.match(sharedBadges, /padding: var\(--cd-space-8\) var\(--cd-space-12\)/);
  assert.doesNotMatch(css.match(/\.ct-badge \{([^}]*)\}/)?.[1] ?? '', /font:|padding:|height:|border-radius:/);
});
