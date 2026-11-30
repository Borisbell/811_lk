import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const src = new URL('../src/', import.meta.url);
const read = (path) => readFileSync(new URL(path, src), 'utf8');
const component = (path) => read(`components/lectarium/${path}`);
const rule = (css, selector) => {
  const start = css.indexOf(`${selector} {`);
  assert.notEqual(start, -1, `Missing ${selector}`);
  return css.slice(start, css.indexOf('}', start) + 1);
};

test('shared corner roles keep a softer inset at both responsive sizes', () => {
  const css = read('styles/corner-roles.css');
  assert.match(read('index.css'), /@import '\.\/styles\/corner-roles\.css'/);
  assert.match(css, /--layout-radius-panel: calc\(var\(--spacing\) \* 8\)/);
  assert.match(css, /--layout-radius-card: calc\(var\(--spacing\) \* 6\)/);
  assert.match(css, /--layout-radius-inset: calc\(var\(--spacing\) \* 4\)/);
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*--layout-radius-panel: calc\(var\(--spacing\) \* 6\)[\s\S]*--layout-radius-card: calc\(var\(--spacing\) \* 5\)/);
  assert.equal((css.match(/--layout-radius-inset:/g) || []).length, 1);
  const imported = component('imported/imported.css');
  for (const role of ['panel', 'card', 'inset']) {
    assert.match(imported, new RegExp(`--imp-radius-${role}: var\\(--layout-radius-${role}\\)`));
  }
  assert.doesNotMatch(imported, /--imp-radius-(?:panel|card): \d+px/);
});

test('catalog and course content cards share a responsive role without changing controls', () => {
  const catalog = component('lectarium-redesign.css');
  for (const selector of ['.lr-card', '.lr-recommend-card', '.lr-catalog .lr-recommend-card']) {
    assert.ok(rule(catalog, selector).includes('border-radius: var(--layout-radius-card)'));
  }
  assert.ok(rule(catalog, '.lr-catalog-preview').includes('border-radius: var(--layout-radius-panel)'));
  const course = component('course-detail.css');
  assert.match(course, /--cd-radius-card: var\(--layout-radius-card\)/);
  for (const selector of ['.cd-hero', '.cd-teacher', '.cd-consult']) {
    assert.ok(rule(course, selector).includes('border-radius: var(--layout-radius-panel)'));
  }
  assert.ok(rule(course, '.cd-review').includes('border-radius: var(--layout-radius-card)'));
  // A control enclosing a button has its own intentional 24 - 4 = 20 geometry.
  assert.ok(rule(course, '.cd-consult-control').includes('border-radius: 24px'));
  assert.ok(rule(course, '.cd-consult-control .cd-action > button').includes('border-radius: 20px'));
  assert.ok(rule(course, '.cd-avatar').includes('border-radius: 50%'));
});

test('forecast, homework items, portfolio years and saved cards share the inset role', () => {
  for (const [path, selector] of [
    ['imported/ege-prep.css', '.lr-ege-forecast'],
    ['imported/homework.css', '.lr-imp-hw-task'],
    ['imported/profile-portfolio.css', '.lr-imp-portfolio-year'],
    ['imported/imported.css', '.lr-imp-bank-card'],
    ['games-pricing.css', '.gp-modal-warn'],
  ]) {
    assert.ok(rule(component(path), selector).includes('border-radius: var(--imp-radius-inset)'), selector);
  }
  assert.ok(rule(component('imported/profile-portfolio.css'), '.lr-imp-portfolio-summary').includes('border-radius: inherit'));
  const profile = component('imported/profile.css');
  const mobile = profile.slice(profile.indexOf('@media (max-width: 600px)'));
  assert.ok(rule(mobile, '.lr-imp-profile-night .lr-imp-profile-surface').includes('border-radius: var(--imp-radius-panel)'));
});
