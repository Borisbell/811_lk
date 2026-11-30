import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  BUNDLE, PRICING_PRODUCTS, PRICING_PERIODS, DEFAULT_PERIOD, DEFAULT_SELECTION,
  selectionMonthlyRub, selectionTotalKopecks, bundleTotalKopecks,
  selectedProducts, toggleProduct, canCheckout, installmentsKopecks, formatRub,
  referenceMonthlyKopecks, bundleReferenceTotalKopecks, selectionReferenceTotalKopecks, formatInstallmentPreview,
} from '../src/components/lectarium/gamesPricingModel.ts';

test('demo pricing preserves the reference monthly amounts and default selection', () => {
  assert.equal(DEFAULT_PERIOD, 'year');
  assert.equal(BUNDLE.monthlyRub, 82);
  assert.deepEqual(PRICING_PRODUCTS.map(p => p.monthlyRub), [25, 17, 17, 25, 21, 21, 21, 25, 21, 25, 33, 32]);
  assert.deepEqual(DEFAULT_SELECTION, ['maths', 'russian', 'english', 'programming']);
  assert.equal(selectionMonthlyRub(DEFAULT_SELECTION), 91);
});

test('both coral purchase actions use the selected period label without changing purchase targets', () => {
  assert.deepEqual(PRICING_PERIODS.map(period => period.purchaseLabel), ['Купить на месяц', 'Купить на полгода', 'Купить на год']);
  const page = readFileSync(new URL('../src/components/lectarium/GamesPricingScreen.tsx', import.meta.url), 'utf8');
  assert.equal((page.match(/text=\{p.purchaseLabel\} variant="brand"/g) || []).length, 2);
  assert.match(page, /data-testid="button-buy-bundle"[\s\S]*?kind: 'bundle', parts: false/);
  assert.match(page, /disabled=\{!selOk\}[\s\S]*?data-testid="button-buy-selected"[\s\S]*?kind: 'selected', parts: false/);
  assert.doesNotMatch(page, /text="Купить пакет"|text="Купить выбранные"/);
});

test('bundle installments use the bundle total independently of individual selection and open the bundle payment schedule', () => {
  const page = readFileSync(new URL('../src/components/lectarium/GamesPricingScreen.tsx', import.meta.url), 'utf8');
  assert.match(page, /text=\{`Частями \$\{formatInstallmentPreview\(bundleTotal\)\}`\} variant="secondary" fullWidth aria-haspopup="dialog" data-testid="button-buy-bundle-parts"\s*onClick=\{\(\) => setReview\(\{ kind: 'bundle', parts: true \}\)\}/);
  assert.match(page, /review\?\.kind === 'bundle' \? bundleTotal : selTotal/);
  assert.match(page, /review\?\.kind === 'bundle' \? BUNDLE.benefits/);
  assert.match(page, /const reviewParts = installmentsKopecks\(reviewTotal\)/);
  assert.deepEqual(PRICING_PERIODS.map(period => formatInstallmentPreview(bundleTotalKopecks(period.id))),
    ['4 платежа по 20,50\u00a0₽', '4 платежа по 123\u00a0₽', '4 платежа по 246\u00a0₽']);
  for (const period of PRICING_PERIODS) {
    const total = bundleTotalKopecks(period.id);
    assert.equal(installmentsKopecks(total).reduce((sum, payment) => sum + payment, 0), total);
  }
});

test('all period totals equal displayed monthly prices times duration, in integer kopecks', () => {
  for (const period of PRICING_PERIODS) {
    assert.equal(selectionTotalKopecks(DEFAULT_SELECTION, period.id), 9100 * period.months);
    assert.equal(bundleTotalKopecks(period.id), 8200 * period.months);
    for (const p of PRICING_PRODUCTS) {
      assert.equal(selectionTotalKopecks([p.id], period.id), p.monthlyRub * 100 * period.months);
    }
  }
});

test('selection can clear and restore, excludes duplicates and disallows an empty order', () => {
  let selection = [...DEFAULT_SELECTION];
  for (const id of DEFAULT_SELECTION) selection = toggleProduct(selection, id);
  assert.deepEqual(selection, []);
  assert.equal(selectionTotalKopecks(selection, 'year'), 0);
  assert.equal(canCheckout(selection), false);
  selection = toggleProduct(selection, 'maths');
  assert.equal(canCheckout(selection), true);
  assert.equal(selectionTotalKopecks(selection, 'year'), 30000);
  assert.equal(selectedProducts(['maths', 'maths']).length, 1);
  assert.equal(selectionTotalKopecks(['maths', 'maths'], 'year'), 30000);
  assert.equal(canCheckout(['unknown']), false);
});

test('four payment previews always sum to the exact total, including kopeck remainders', () => {
  for (const total of [0, 1, 3, 999, 8200, 98400, 109200]) {
    const payments = installmentsKopecks(total);
    assert.equal(payments.length, 4);
    assert.equal(payments.reduce((a, b) => a + b, 0), total);
    assert.ok(payments.every(p => Number.isInteger(p) && p >= 0));
    assert.ok(Math.max(...payments) - Math.min(...payments) <= 1);
  }
  assert.throws(() => installmentsKopecks(-1));
  assert.throws(() => installmentsKopecks(10.5));
  assert.throws(() => installmentsKopecks(10, 0));
  assert.equal(formatRub(109200), '1\u00a0092\u00a0₽');
  assert.equal(formatRub(27301), '273,01\u00a0₽');
});

test('restored old prices match sample discount rates and follow selection and duration without inventing discounts', () => {
  for (const product of [BUNDLE, ...PRICING_PRODUCTS]) {
    const old = referenceMonthlyKopecks(product);
    if (product.referenceDiscount === null) assert.equal(old, product.monthlyRub * 100);
    else {
      assert.ok(old > product.monthlyRub * 100);
      assert.equal(Math.round((1 - product.monthlyRub * 100 / old) * 100), product.referenceDiscount);
    }
  }
  for (const period of PRICING_PERIODS) {
    assert.equal(bundleReferenceTotalKopecks(period.id), referenceMonthlyKopecks(BUNDLE) * period.months);
    assert.equal(selectionReferenceTotalKopecks(DEFAULT_SELECTION, period.id),
      selectedProducts(DEFAULT_SELECTION).reduce((sum, product) => sum + referenceMonthlyKopecks(product), 0) * period.months);
    assert.equal(selectionReferenceTotalKopecks([], period.id), 0);
    assert.equal(selectionReferenceTotalKopecks(['maths', 'maths'], period.id), referenceMonthlyKopecks(PRICING_PRODUCTS[0]) * period.months);
  }
  assert.equal(formatInstallmentPreview(109200), '4 платежа по 273\u00a0₽');
  assert.equal(formatInstallmentPreview(9100), '4 платежа по 22,75\u00a0₽');
  assert.match(formatInstallmentPreview(109201), /^4 платежа: 273,01\u00a0₽ \+ 273\u00a0₽ \+ 273\u00a0₽ \+ 273\u00a0₽$/);
});

test('old prices, selection summary and installment amounts are visible on the page and use shared helpers', () => {
  const page = readFileSync(new URL('../src/components/lectarium/GamesPricingScreen.tsx', import.meta.url), 'utf8');
  for (const id of ['text-bundle-old-monthly', 'text-bundle-old-total', 'text-selected-old-total', 'button-buy-parts']) {
    assert.ok(page.includes(`data-testid="${id}"`), id);
  }
  assert.match(page, /isYear && selectedOldTotal > selTotal && <del/);
  assert.match(page, /text=\{selOk \? `Частями \$\{formatInstallmentPreview\(selTotal\)\}` : 'Частями'\} variant="secondary"/);
  assert.doesNotMatch(page, /gp-parts-note|text-installments-preview|gp-parts-action/);
  assert.doesNotMatch(page, /Ваш выбор:|text-selection-summary|gp-selection-summary/);
  assert.match(page, /selOk \? `Итого за \$\{p.durationLabel\}` : 'Выберите хотя бы один предмет'/);
  assert.doesNotMatch(page, /Выбрано|selectionMonthlyRub/);
});

test('the games heading has a real kit action into a registered route, without changing game actions', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const training = readFileSync(new URL('../src/components/lectarium/imported/TrainingScreen.tsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/components/lectarium/imported/imported.css', import.meta.url), 'utf8');
  assert.match(app, /routes = new Set\(\[[^\]]*'\/games-pricing'/);
  assert.match(app, /route === '\/games-pricing'[\s\S]*?<GamesPricingScreen onNavigate=\{go\}/);
  assert.match(training, /<ImpButton variant="primary" size="medium" text="Тарифы по тренажерам"[\s\S]*?iconLeft=\{<ShoppingCart[\s\S]*?onNavigate\('\/games-pricing'\)/);
  assert.match(training, /subtitle: 'Школьные предметы · пробное задание'/);
  assert.match(css, /\.lr-imp-games-heading \{ flex-direction: column; align-items: flex-start; \}/);
});

test('pricing keeps native kit controls with readable dark-theme labels and existing page heading roles', () => {
  const page = readFileSync(new URL('../src/components/lectarium/GamesPricingScreen.tsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/components/lectarium/games-pricing.css', import.meta.url), 'utf8');
  assert.match(page, /import \{ Checkbox, ChipGroup, Surface \} from '@uchi\/ui-kit'/);
  assert.match(page, /useDocumentTitle\('Тарифы по тренажерам'\)/);
  assert.doesNotMatch(page, /\/ мес\./);
  assert.equal((page.match(/\/ месяц/g) || []).length, 2);
  assert.match(page, /disabled=\{!selOk\}/);
  assert.match(page, /Оплата пока не подключена/);
  assert.match(css, /\.gp-check > span \{ font: var\(--imp-font-body\); color: inherit; min-width: 0; flex: 1; \}/);
  assert.match(css, /\.lr \.gp-page h1\.lr-imp-h1 \{ font: var\(--imp-font-oceanic-h2\); \}/);
  assert.doesNotMatch(css, /order: -1/);
  assert.match(page, /<h1[^>]*className="lr-imp-h1">Тарифы по тренажерам<\/h1>/);
  assert.doesNotMatch(page, /gp-hero|gp-demo|DEMO_|демо|иллюстративный|прототип/i);
  assert.match(css, /\.gp-columns \{[^}]*align-items: stretch; \}/);
  assert.match(css, /\.gp-bundle \.gp-total \{ margin-top: auto; \}/);
  assert.match(page, /<header className="gp-header">[\s\S]*?<h1[\s\S]*?data-testid="group-period"[\s\S]*?<\/header>/);
  assert.doesNotMatch(page, /text-period|Доступ на|gp-period-title/);
  assert.match(css, /\.gp-header \{ display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var\(--layout-card-gap\); margin-bottom: calc\(var\(--imp-title-gap\) - var\(--layout-card-gap\)\); \}/);
  assert.match(css, /\.gp-page \{[^}]*gap: var\(--layout-card-gap\);/);
});

test('pricing matches shared heading roles, Factor prices and common content spacing without overlapping discounts', () => {
  const root = new URL('../src/components/lectarium/', import.meta.url);
  const css = readFileSync(new URL('games-pricing.css', root), 'utf8');
  const profile = readFileSync(new URL('imported/profile.css', root), 'utf8');
  const page = readFileSync(new URL('GamesPricingScreen.tsx', root), 'utf8');
  assert.match(profile, /\.lr \.lr-imported\.lr-imp-profile \.lr-imp-h2 \{ font: var\(--imp-font-oceanic-h3\); \}/);
  assert.match(css, /\.lr \.lr-imported\.gp-page \.lr-imp-h2 \{ font: var\(--imp-font-oceanic-h3\); \}/);
  assert.match(css, /\.gp-price strong \{ font: var\(--imp-font-body-bold\);/);
  assert.match(css, /\.gp-bundle, \.gp-products \{[^}]*gap: var\(--layout-card-gap\);/);
  assert.match(css, /\.gp-actions \{[^}]*gap: var\(--imp-s-12\);/);
  assert.match(page, /<div className="gp-bundle-heading">[\s\S]*?id="gp-bundle-title"[\s\S]*?className="gp-badge"[\s\S]*?<\/div>/);
  assert.match(css, /\.gp-badge \{ flex-shrink: 0; white-space: nowrap; \}/);
  assert.doesNotMatch(css, /\.gp-badge \{[^}]*position: absolute/);
  assert.match(css, /\.lr \.gp-parts-title \{[^}]*font-family: var\(--body-bold-font-family\), sans-serif !important;/);
  assert.match(css, /\.gp-review dd \{ min-width: 0; overflow-wrap: anywhere; \}/);
  assert.match(css, /@media \(max-width: 900px\)/);
  assert.match(css, /@media \(max-width: 520px\)/);
});

test('pricing heading-to-cards spacing follows the shared responsive title gap without enlarging card gaps', () => {
  const root = new URL('../src/components/lectarium/', import.meta.url);
  const css = readFileSync(new URL('games-pricing.css', root), 'utf8');
  const shared = readFileSync(new URL('imported/imported.css', root), 'utf8');
  assert.match(shared, /--imp-title-gap: var\(--imp-s-32\);/);
  assert.match(shared, /@media \(max-width: 600px\) \{\s*\.lr-imported \{[^}]*--imp-title-gap: var\(--imp-s-24\);/);
  assert.match(css, /\.gp-page \{[^}]*gap: var\(--layout-card-gap\);/);
  assert.match(css, /\.gp-header \{[^}]*margin-bottom: calc\(var\(--imp-title-gap\) - var\(--layout-card-gap\)\);/);
  assert.match(css, /\.gp-columns \{[^}]*gap: var\(--layout-card-gap\);/);
});

test('pricing cards share typography, stacked actions and bottom-aligned footers; mobile names and discounts stay visible', () => {
  const root = new URL('../src/components/lectarium/', import.meta.url);
  const css = readFileSync(new URL('games-pricing.css', root), 'utf8');
  const page = readFileSync(new URL('GamesPricingScreen.tsx', root), 'utf8');
  assert.match(css, /\.gp-bundle-list \{[^}]*font: var\(--imp-font-body\);/);
  for (const selector of ['gp-price', 'gp-product-price']) {
    assert.ok(css.includes(`.${selector} { font: var(--imp-font-small);`));
    assert.ok(css.includes(`.${selector} strong { font: var(--imp-font-body-bold);`));
  }
  assert.match(css, /\.gp-total strong \{ font: var\(--imp-font-heading-s\);/);
  for (const selector of ['gp-bundle', 'gp-products']) {
    assert.ok(css.includes(`.${selector} .gp-total { margin-top: auto; }`));
  }
  for (const selector of ['gp-actions', 'gp-bundle-actions']) {
    assert.ok(css.includes(`.${selector} { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--imp-s-12); align-items: start; }`));
  }
  assert.match(css, /\.gp-check \{[^}]*min-height: 44px;/);
  assert.match(css, /\.gp-product-name \{ min-width: 0; overflow-wrap: normal; word-break: normal; \}/);
  assert.match(css, /\.gp-product-pricing \{ grid-column: 2; display: flex; flex-wrap: wrap; gap: var\(--imp-s-8\); \}/);
  assert.doesNotMatch(css, /\.gp-product-badge \{ display: none/);
  assert.match(css, /\.gp-product-badge:empty \{ display: none; \}/);
  assert.match(page, /className="gp-product-name">\{x.title\}[\s\S]*?className="gp-product-pricing"[\s\S]*?className="gp-product-price"[\s\S]*?className="gp-product-badge"/);
});
