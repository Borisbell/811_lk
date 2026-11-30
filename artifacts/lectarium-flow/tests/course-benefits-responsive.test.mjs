import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('../src/components/lectarium/course-detail.css', import.meta.url), 'utf8');

test('all benefit cards share heading and body roles without forced title breaks', () => {
  assert.match(css, /\.cd-benefit-card h3 \{[^}]*font: var\(--cd-font-oceanic-h5\)/);
  assert.match(css, /\.cd-benefit-card p \{[^}]*font: var\(--cd-font-small\)/);
  assert.doesNotMatch(css, /\.cd-benefit-webinars (?:h3|p) \{[^}]*(?:font:|white-space: nowrap)/);
});

test('tablet benefits pack equal tiles without a hole before the webinar card', () => {
  const tablet = css.slice(css.indexOf('@media (max-width: 900px)'));
  assert.match(tablet, /\.cd-benefits \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(tablet, /\.cd-benefit-webinars \{ grid-column: auto; \}/);
  assert.doesNotMatch(tablet, /\.cd-benefit-webinars \{ grid-column: 1 \/ -1/);
  assert.match(tablet, /\.cd-benefit-card \{[^}]*grid-template-rows: 1fr 180px/);
  assert.match(tablet, /\.cd-benefit-card \.cd-benefit-art \{[^}]*position: relative;[^}]*height: 180px;[^}]*object-fit: contain/);
  assert.match(tablet, /\.cd-benefit-card \.cd-benefit-copy \{ width: auto; max-width: none/);
  assert.doesNotMatch(tablet, /\.cd-benefit-webinars \.cd-benefit-copy \{ width: 48%/);
  assert.match(tablet, /@media \(max-width: 640px\)[\s\S]*\.cd-benefits \{ grid-template-columns: 1fr/);
});
