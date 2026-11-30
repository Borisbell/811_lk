import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { pageNavigationMode, parentPageHref } from '../src/components/lectarium/pageNavigationModel';

const base = new URL('../src/components/lectarium/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, base), 'utf8');

test('the shared navigation rule follows actual depth without repeating the current title', () => {
  assert.equal(pageNavigationMode(0), 'none');
  assert.equal(pageNavigationMode(1), 'back');
  assert.equal(pageNavigationMode(2), 'breadcrumbs');
  assert.equal(pageNavigationMode(3), 'breadcrumbs');
  const component = read('PageNavigation.tsx');
  assert.match(component, /mode === 'none'\) return null/);
  assert.match(component, /shallow && <ArrowLeft/);
  assert.match(component, /parents\.map/);
  assert.doesNotMatch(component, /aria-current|currentTitle|currentPage/);
});

test('parent hrefs retain artifact routing, subject, purchase stage and normal native-link behavior', () => {
  assert.equal(parentPageHref('/practice', '', '/lectarium-flow/'), '/lectarium-flow/practice');
  assert.equal(parentPageHref('/practice', 'catalogStage=purchased', '/lectarium-flow/'), '/lectarium-flow/practice?catalogStage=purchased');
  assert.equal(parentPageHref('/course?subject=russian', 'catalogStage=purchased&catalogCount=1', '/lectarium-flow/'),
    '/lectarium-flow/course?subject=russian&catalogStage=purchased&catalogCount=1');
  assert.equal(parentPageHref('/catalog', 'catalogStage=purchased', '/'), '/catalog?catalogStage=purchased');
  const component = read('PageNavigation.tsx');
  assert.match(component, /<a className="lr-page-navigation-link"/);
  assert.match(component, /event\.metaKey \|\| event\.ctrlKey \|\| event\.shiftKey \|\| event\.altKey/);
  assert.doesNotMatch(component, /history\.back|history\.go/);
});

test('all nested screens use shared navigation while top-level sections stay uncluttered', () => {
  for (const path of ['CourseLandingPage.tsx', 'imported/HomeworkScreen.tsx', 'GamesPricingScreen.tsx']) {
    assert.match(read(path), /<PageNavigation/);
  }
  for (const path of ['StudentScreens.tsx', 'imported/TrainingScreen.tsx', 'imported/OlympiadScreen.tsx', 'imported/ImportedProfileScreen.tsx']) {
    assert.doesNotMatch(read(path), /<PageNavigation|Хлебные крошки/);
  }
  assert.match(read('PurchaseScreen.tsx'), /Шаг 1 из 2/);
  assert.match(read('PurchaseScreen.tsx'), /Шаг 2 из 2/);
  assert.doesNotMatch(read('CourseLandingPage.tsx'), /cd-breadcrumb-current|cd-breadcrumbs/);
});
