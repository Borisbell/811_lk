import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

test('monthly price labels spell out месяц rather than мес', () => {
  const visit = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, dir);
      if (entry.isDirectory()) visit(path);
      else if (/\.(tsx?|json)$/.test(entry.name)) {
        assert.doesNotMatch(readFileSync(path, 'utf8'), /(?:^|[^а-яё])мес(?![а-яё])/iu, path.pathname);
      }
    }
  };
  visit(new URL('../src/', import.meta.url));
  const tariffs = readFileSync(new URL('../src/components/lectarium/CourseTariffs.tsx', import.meta.url), 'utf8');
  assert.match(tariffs, /className="ct-price-period">\/ месяц</);
});

test('shared card title is a complete responsive Oceanic preset', () => {
  const tokens = readFileSync(new URL('../src/styles/design-tokens.css', import.meta.url), 'utf8');
  assert.match(tokens, /--design-font-card-title: var\(--design-oceanic-weight\) var\(--design-oceanic-h5-size\)\/var\(--design-oceanic-h5-line-height\) var\(--design-oceanic-family\), sans-serif;/);
  assert.match(tokens, /@media \(max-width: 640px\)[\s\S]*--design-oceanic-h5-size: 18px;[\s\S]*--design-oceanic-h5-line-height: 22px;/);
});
