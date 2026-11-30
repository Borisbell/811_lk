import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (file) => readFileSync(new URL(`../src/components/lectarium/${file}`, import.meta.url), 'utf8');

test('profile panel headings use the compact Oceanic role without shrinking the page title', () => {
  const css = read('imported/profile.css');
  assert.match(css, /\.lr \.lr-imported\.lr-imp-profile \.lr-imp-h2 \{ font: var\(--imp-font-oceanic-h4\); \}/);
  assert.match(css, /\.lr \.lr-imported\.lr-imp-profile \.lr-imp-h1 \{ font: var\(--imp-font-oceanic-h2\);/);
  assert.match(read('imported/imported.css'), /\.lr \.lr-imported \.lr-imp-h2 \{ font: var\(--imp-font-oceanic-h3\)/);
});

test('course section headings are smaller than the preserved hero without changing quote or metric roles', () => {
  const css = read('course-detail.css');
  assert.match(css, /\.cd-h2 \{ font: var\(--cd-font-oceanic-h3\)/);
  assert.match(css, /\.cd-hero h1 \{[^}]*font: var\(--cd-font-oceanic-h2\)/);
  assert.match(css, /\.cd-quote-row blockquote \{[^}]*font: var\(--cd-font-oceanic-h2\)/);
  assert.match(css, /\.cd-stats strong \{[^}]*font: var\(--cd-font-oceanic-h2\)/);
});

test('list and grid course cards share the responsive title preset, not list-specific font sizes', () => {
  const css = read('lectarium-redesign.css');
  const rules = [...css.matchAll(/\.lr-catalog \.lr-recommend-body \.lr-course-title \{([^}]+)\}/g)];
  assert.ok(rules.length > 0);
  assert.ok(rules.some(([, declarations]) => declarations.includes('font: var(--design-font-card-title)')));
  for (const [, declarations] of rules) assert.doesNotMatch(declarations, /font-size:|line-height:/);
  assert.match(read('catalog-grid.css'), /\.lr-course-title \{ font: var\(--design-font-card-title\)/);
});

test('course cards nested under catalog sections use h3; ungrouped catalog cards retain h2', () => {
  assert.match(read('StudentScreens.tsx'), /headingLevel=\{layout === 'list' \|\| stage !== 'before' \? 3 : 2\}/);
  assert.match(read('CourseCard.tsx'), /const Heading = headingLevel === 2 \? 'h2' : 'h3'/);
  assert.match(read('CatalogPurchaseStates.tsx'), /<h2 className="lr-cps-title">/);
});
