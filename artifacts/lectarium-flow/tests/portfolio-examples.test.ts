import assert from 'node:assert/strict';
import { test } from 'node:test';
import { portfolioYears, portfolioAwardHtml, downloadPortfolioAward } from '../src/components/lectarium/portfolioExamples';
import { readFileSync } from 'node:fs';

test('example portfolio has descending academic years, months and unique downloadable awards', () => {
  assert.deepEqual(portfolioYears.map(year => year.id), ['2026-2027', '2025-2026']);
  const awards = portfolioYears.flatMap(year => year.months.flatMap(month => month.awards));
  assert.equal(awards.length, 5);
  assert.equal(new Set(awards.map(award => award.id)).size, awards.length);
  for (const year of portfolioYears) {
    for (const month of year.months) {
      for (const award of month.awards) {
        const html = portfolioAwardHtml(award, year.label, month.label);
        assert.ok(html.includes(award.title));
        assert.ok(html.includes(year.label));
        assert.ok(html.includes(month.label));
        assert.ok(html.includes('Не является официальной наградой'));
        assert.ok(html.includes('@media print'));
        assert.doesNotMatch(html, /<script|https?:\/\//);
      }
    }
  }
});

test('downloaded HTML escapes all dynamic text', () => {
  const html = portfolioAwardHtml({ id: 'test', kind: 'Грамота', title: '<script>alert("x")</script>' }, '<year>', '&month');
  assert.doesNotMatch(html, /<script>|<year>/);
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('&amp;month'));
});

test('profile uses the same before/after presentation context for purchases and portfolio', () => {
  const profile = readFileSync(new URL('../src/components/lectarium/imported/ImportedProfileScreen.tsx', import.meta.url), 'utf8');
  assert.match(profile, /<ProfilePortfolio populated=\{showPurchases\} \/>/);
  assert.doesNotMatch(profile, /localStorage\.setItem/);
  const component = readFileSync(new URL('../src/components/lectarium/imported/ProfilePortfolio.tsx', import.meta.url), 'utf8');
  assert.match(component, /if \(!populated\)/);
  const emptyState = component.slice(component.indexOf('if (!populated)'), component.indexOf('data-testid="list-portfolio"'));
  assert.match(emptyState, /<p className="lr-imp-body lr-empty-copy" data-testid="empty-portfolio">/);
  assert.doesNotMatch(emptyState, /<Award|lr-imp-quiet|portfolio-empty-icon/);
  assert.match(component, /<details[^>]+open/);
  assert.match(component, /<summary/);
  assert.match(component, /variant="secondary" size="medium"/);
  assert.match(component, /downloadPortfolioAward\(award, year\.label, month\.label\)/);
});

test('download creates an actual HTML document, clicks the link and cleans up the object URL', t => {
  const documentDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  let clicked = false;
  let appended = false;
  let removed = false;
  let cleanup: (() => void) | undefined;
  let documentBlob: Blob | undefined;
  const anchor = { href: '', download: '', click: () => { clicked = true; }, remove: () => { removed = true; } };
  const revoke = t.mock.method(URL, 'revokeObjectURL', () => {});
  t.mock.method(URL, 'createObjectURL', (blob: Blob) => { documentBlob = blob; return 'blob:portfolio'; });
  Object.defineProperty(globalThis, 'document', { configurable: true, value: {
    createElement: (tag: string) => { assert.equal(tag, 'a'); return anchor; },
    body: { appendChild: (element: unknown) => { assert.equal(element, anchor); appended = true; } },
  } });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {
    setTimeout: (callback: () => void) => { cleanup = callback; },
  } });
  try {
    downloadPortfolioAward(portfolioYears[0].months[0].awards[0], portfolioYears[0].label, 'Сентябрь');
    assert.equal(anchor.href, 'blob:portfolio');
    assert.equal(anchor.download, 'portfolio-knowledge-marathon.html');
    assert.ok(documentBlob?.type.startsWith('text/html'));
    assert.ok(clicked && appended && removed);
    assert.equal(revoke.mock.callCount(), 0);
    cleanup!();
    assert.equal(revoke.mock.callCount(), 1);
  } finally {
    if (documentDescriptor) Object.defineProperty(globalThis, 'document', documentDescriptor);
    else Reflect.deleteProperty(globalThis, 'document');
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});
