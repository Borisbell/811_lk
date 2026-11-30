import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

test('exam year and free access share one supplied label beside the section heading', () => {
  const screen = readFileSync(new URL('../src/components/lectarium/imported/TrainingScreen.tsx', import.meta.url), 'utf8');
  assert.match(screen, /id="h-training-practice">Подготовка к экзаменам<\/h2>\s*<span className="lr-imp-exam-label">/);
  assert.match(screen, /src=\{practiceAsset\('exam-free-2027.png'\)\}/);
  assert.equal(screen.match(/alt="Бесплатно — варианты 2027"/g)?.length, 1);
  assert.doesNotMatch(screen, /lr-imp-exam-tags|lr-imp-exam-year/);
  assert.ok(existsSync(new URL('../public/images/practice/exam-free-2027.png', import.meta.url)));
});

test('exam label stays readable and wraps naturally without absolute positioning', () => {
  const css = readFileSync(new URL('../src/components/lectarium/imported/imported.css', import.meta.url), 'utf8');
  assert.match(css, /\.lr-imp-exam-heading \{[^}]*align-items: center; flex-wrap: wrap/);
  assert.match(css, /\.lr-imp-exam-label \{[^}]*width: 124px/);
  assert.match(css, /\.lr-imp-exam-label img \{[^}]*width: 100%; height: auto/);
  assert.match(css, /@media \(max-width: 600px\) \{\s*\.lr-imp-exam-label \{ width: 120px/);
  assert.doesNotMatch(css, /\.lr-imp-exam-label(?: img)? \{[^}]*position: absolute/);
});
