import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../src/components/lectarium/${path}`, import.meta.url), 'utf8');
const hover = read('interaction-states.css');
const sources = ['lectarium-redesign.css', 'catalog-grid.css', 'course-detail.css', 'imported/imported.css', 'imported/profile.css'];

test('variant icon buttons visibly change their secondary background without replacing pressed or disabled states', () => {
  assert.match(hover, /\.lr-imp-variant-open button:where\(:not\(:disabled\):not\(\[aria-disabled="true"\]\):not\(\[data-disabled\]\)\):hover:not\(:active\) \{\s*background: color-mix\(in srgb, var\(--button-secondary-background\) 92%, var\(--button-secondary-content\) 8%\);/);
  assert.match(read('imported/imported.css'), /\.lr-imp-variant-open button \{[^}]*transition: background-color \.18s, opacity \.18s;/);
  const button = read('imported/VariantButton.tsx');
  assert.match(button, /<ButtonSmall text="" type="Secondary"/);
  const training = read('imported/TrainingScreen.tsx');
  assert.match(training, /<VariantButton index=\{i\} subject=\{subjectName\}/);
  assert.doesNotMatch(training, /<article[^>]*onClick=/);
});

test('all product hover states are shared and gated to a fine hover-capable pointer', () => {
  assert.match(read('lectarium-redesign.css'), /^@import '\.\/interaction-states\.css';/);
  assert.match(hover, /@media \(hover: hover\) and \(pointer: fine\) \{/);
  for (const path of sources) assert.doesNotMatch(read(path), /:hover/, path);
  assert.doesNotMatch(hover, /brightness|translate|scale\(/);
});

test('button hover preserves kit colors, disabled states and native pressed feedback', () => {
  const buttons = hover.slice(hover.indexOf(':is(.lr-imp-action'), hover.indexOf(':is(.lr .lr-top-nav-item'));
  assert.match(buttons, /\.lr-imp-variant-open button/);
  assert.match(buttons, /\.lr-imp-quiz-answer/);
  assert.match(buttons, /:not\(:disabled\):not\(\[aria-disabled="true"\]\):not\(\[data-disabled\]\)/);
  assert.match(buttons, /:hover:not\(:active\)/);
  assert.match(buttons, /opacity: \.88;/);
  assert.doesNotMatch(buttons, /background:|color:|filter:/);
});

test('navigation does not replace the selected or open state on hover', () => {
  assert.match(hover, /:not\(\[aria-current\]\):not\(\[data-active="true"\]\):not\(\.active\):not\(\[data-state="open"\]\)/);
  assert.match(hover, /background: var\(--background-surface-secondary\);/);
  assert.match(hover, /\.lr-top-nav-item\[aria-current\]/);
  assert.match(hover, /\.lr-imp-section-nav > button\[data-active="true"\]/);
});

test('link-like kit actions share an underline and disabled protection', () => {
  assert.match(hover, /\.lr-imp-action-tertiary > button:where\(:not\(:disabled\):not\(\[aria-disabled="true"\]\):not\(\[data-disabled\]\)\):hover:not\(:active\)/);
  assert.match(hover, /color: var\(--button-tertiary-content\);/);
  assert.match(hover, /:is\(\.lr-inline-link, \.lr-page-navigation-link\):where\(:not\(:disabled\):not\(\[aria-disabled="true"\]\):not\(\[data-disabled\]\)\):hover/);
  assert.match(hover, /text-decoration: underline;\s*text-underline-offset: 4px;/);
});

test('interactive cards and dropdown highlights share a semantic surface tint', () => {
  const tint = 'color-mix(in srgb, var(--background-surface) 92%, var(--content-primary) 8%)';
  assert.ok(hover.includes(tint));
  assert.match(hover, /:is\(\.lr \.lr-catalog-card-link, \.lr-imp-game-card\)/);
  for (const path of ['catalog-grid.css', 'imported/imported.css']) {
    assert.ok(read(path).includes(tint), `${path}: dropdown highlight`);
  }
});

test('portfolio accordion hover follows the shared surface tint and pointer guard', () => {
  assert.doesNotMatch(read('imported/profile-portfolio.css'), /:hover/);
  assert.match(hover, /@media \(hover: hover\) and \(pointer: fine\) \{\s*\.lr-imp-portfolio-summary:hover/);
  assert.match(hover, /color-mix\(in srgb, var\(--background-surface-secondary\) 92%, var\(--content-primary\) 8%\)/);
});
