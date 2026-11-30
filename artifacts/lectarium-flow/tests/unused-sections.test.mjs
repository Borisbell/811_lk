import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const catalog = readFileSync(new URL('../src/components/lectarium/StudentScreens.tsx', import.meta.url), 'utf8');

test('obsolete screens are deleted, not just disconnected', () => {
  for (const name of ['OlympiadScreen', 'ThemeToggle', 'MathCourseContent', 'SubjectCourseContent', 'PlanFeatures']) {
    assert.equal(existsSync(new URL(`../src/components/lectarium/${name}.tsx`, import.meta.url)), false, name);
  }
  assert.doesNotMatch(app, /['"]\/practice\/statistics['"]/);
  assert.doesNotMatch(app, /['"]\/(?:onboarding|home|lectarium|flow|plans)['"]\s*:/);
});

test('list catalog stays routable but has no entry link from the default catalog', () => {
  assert.match(app, /route === '\/catalog-list'/);
  assert.match(app, /layout=\{route === '\/catalog-list' \? 'list' : 'grid'\}/);
  assert.doesNotMatch(catalog, /<VersionLink\s+to=["']\/catalog-list["']/);
  assert.doesNotMatch(catalog, /Каталог списком/);
});

test('current sections and the purchase journey remain available', () => {
  for (const path of ['/catalog', '/catalog-list', '/practice', '/practice/homework', '/olympiad', '/profile', '/course', '/checkout', '/success']) {
    assert.ok(app.includes(`'${path}'`), path);
  }
  assert.match(app, /<PracticeScreen/);
  assert.match(app, /<OlympiadScreen/);
  assert.match(app, /<ProfileScreen/);
  assert.match(app, /<PurchaseScreen/);
});
