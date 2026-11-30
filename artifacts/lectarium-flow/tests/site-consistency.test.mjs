import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');

test('checkout is a two-step demo flow on kit controls', () => {
  const source = read('src/components/lectarium/PurchaseScreen.tsx');
  assert.match(read('src/components/lectarium/purchase/CheckoutField.tsx'), /import \{[^}]*\bInputField\b[^}]*\} from '@uchi\/ui-kit'/);
  const payment = read('src/components/lectarium/purchase/PaymentPanel.tsx');
  assert.match(payment, /button-mock-payment/);
  assert.match(payment, /if \(lock\.current\) return;/);
  assert.doesNotMatch(source, /localStorage|sessionStorage|console\.|fetch\(/);
  const css = read('src/components/lectarium/purchase-screen.css');
  assert.doesNotMatch(css, /font-size:\s*\d|font-size:\s*clamp/);
  assert.match(css, /@media \(max-width: 640px\)/);
});

test('web effects respect reduced motion on both pages and portal content', () => {
  const css = read('src/components/lectarium/interaction-states.css');
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(reduced, /\.lr-imported \*/);
  assert.match(reduced, /\.lr-imported \*::after/);
  assert.match(reduced, /animation-duration: \.01ms !important/);
  assert.match(reduced, /transition-duration: 0s !important/);
  assert.match(reduced, /scroll-behavior: auto !important/);
  const imported = read('src/components/lectarium/imported/imported.css');
  assert.match(imported, /\.lr-imp-action > button \{[^}]*white-space: normal;/);
  assert.match(imported, /\.lr-imp-action-large > button \{[^}]*min-height: 56px; height: auto;/);
  assert.match(imported, /\.lr-imp-action-medium > button \{[^}]*min-height: 44px; height: auto;/);
});

test('obsolete scaffolding and retired screen styles are removed, comparison routes remain', () => {
  for (const file of ['components/ui/button.tsx', 'hooks/use-mobile.tsx', 'hooks/use-toast.ts', 'pages/not-found.tsx']) {
    assert.equal(existsSync(new URL(`src/${file}`, root)), false);
  }
  const shared = read('src/components/lectarium/lectarium-redesign.css');
  const imported = read('src/components/lectarium/imported/imported.css');
  assert.doesNotMatch(shared, /\.lr-(?:onboarding|profile-avatar|metric-strip|dashboard-top|teacher-photo)\b/);
  assert.doesNotMatch(imported, /\.lr-imp-(?:statistics-card|methodist-card)\b/);
  assert.match(read('src/App.tsx'), /'\/catalog-list'/);
  assert.doesNotMatch(read('src/components/lectarium/imported/TrainingScreen.tsx'), /button-training-version-current|useTrainingVersion/);
});

test('narrow list filters retain readable labels and kit buttons own their typography', () => {
  const css = read('src/components/lectarium/lectarium-redesign.css');
  assert.match(css, /@media \(max-width: 420px\) \{\s*\.lr-catalog-filters \.lr-subject-row \{ grid-template-columns: minmax\(0, 1fr\); \}/);
  assert.doesNotMatch(css, /\.lr button \{ font: inherit;/);
});

test('night dialogs have opaque night surfaces rather than the kits white modal default', () => {
  const css = read('src/components/lectarium/imported/imported.css');
  assert.match(css, /\.lr-imp-portal-night \.lr-imp-dialog \{ background: linear-gradient\(var\(--background-surface\), var\(--background-surface\)\), var\(--background-primary\); \}/);
  assert.match(css, /background: linear-gradient\(var\(--background-modal\), var\(--background-modal\)\), var\(--background-primary\)/);
});

test('catalog filters use the same kit text role as Trainers, including portalled menus', () => {
  const css = read('src/components/lectarium/catalog-grid.css');
  for (const selector of ['.lr-catalog-toolbar-group > button', '.lr-catalog-tool']) {
    const rule = css.slice(css.indexOf(`${selector} {`)).split('}')[0];
    assert.match(rule, /font: var\(--body-small-bold-font-weight\) var\(--body-small-bold-font-size\)\/var\(--body-small-bold-line-height\) var\(--body-small-bold-font-family\)/);
    assert.doesNotMatch(rule, /font-size:\s*\d|font-weight:\s*\d/);
  }
  assert.match(css, /\.lr-catalog-grid-menu \.lr-catalog-grid-menu-item \{[^}]*font: var\(--body-small-regular-font-weight\)/);
});
