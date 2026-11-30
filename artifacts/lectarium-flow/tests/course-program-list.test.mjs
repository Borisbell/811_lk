import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (name) => readFileSync(new URL(`../src/components/lectarium/${name}`, import.meta.url), 'utf8');

test('curriculum renders each topic as a separate indented row with shared spacing', () => {
  const source = read('CourseDetail.tsx');
  const css = read('course-detail.css');
  assert.match(source, /<ul className="cd-program-topics">\{t\.items\.map\(\(it\) => <li key=\{it\}>\{it\}<\/li>\)\}<\/ul>/);
  assert.match(css, /\.cd-acc:not\(\.cd-acc-compact\) \.cd-acc-body ul \{ margin: 0; padding-left: var\(--cd-space-24\); \}/);
  assert.match(css, /\.cd-program-topics \{ display: grid; gap: var\(--cd-space-8\); list-style: disc outside; \}/);
  assert.match(css, /\.cd-program-topics > li \{ display: list-item; margin: 0; min-width: 0; overflow-wrap: break-word; \}/);
});
