import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const root = new URL('../src/components/lectarium/', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');
const screen = read('imported/OlympiadScreen.tsx');
const css = read('imported/imported.css');
const hover = read('interaction-states.css');

test('whole-card activation reuses the single accessible kit button and opens only the introduction', () => {
  const card = screen.slice(screen.indexOf('<article'), screen.indexOf('</article>'));
  const branches = card.split(/\?\s*\(/).slice(1);
  assert.equal((card.match(/<ImpButton /g) || []).length, 2, 'one kit button per status branch');
  assert.match(card, /text="Участвовать" variant="brand"/);
  assert.match(card, /aria-label=\{`Участвовать в олимпиаде «\$\{o.title\}»`\}/);
  assert.match(card, /text="Подробнее" variant="primary"/);
  assert.match(card, /aria-label=\{`Подробнее об олимпиаде «\$\{o.title\}»`\}/);
  assert.equal((card.match(/aria-haspopup="dialog"/g) || []).length, 2);
  assert.equal((card.match(/onClick=\{\(\) => setView\(\{ kind: 'intro', index: i \}\)\}/g) || []).length, 2);
  assert.doesNotMatch(card, /role="button"|tabIndex|onKeyDown|<button|<a\b|kind: 'quiz'/);
  assert.ok(branches.length >= 1);
  assert.match(screen, /text="Начать олимпиаду"[\s\S]*?kind: 'quiz'/);
});

test('the first three cards show the "Идёт" badge, the rest the "Награждение" badge in the top-right corner', () => {
  assert.match(screen, /const ongoing = i < 3;/);
  assert.match(screen, /ongoing \? 'Идёт' : 'Награждение'/);
  assert.match(screen, /lr-imp-olympiad-badge \$\{ongoing \? 'is-ongoing' : 'is-awarding'\}/);
  assert.match(css, /\.lr-imp-olympiad-badge \{ position: absolute; top: var\(--imp-s-12\); right: var\(--imp-s-12\);[^}]*padding: var\(--imp-s-4\) var\(--imp-s-12\); border-radius: 8px; background: var\(--badge-info\); color: var\(--p-white\); font-size: 14px; font-style: normal; font-weight: 700; line-height: 20px; text-align: center;/);
  assert.match(css, /\.lr-imp-olympiad-badge\.is-awarding \{ background: var\(--badge-award\); \}/);
  assert.doesNotMatch(css, /\.lr-imp-olympiad-badge[^}]*text-transform/);
});

test('the native hit area and keyboard focus cover the card without changing button geometry', () => {
  assert.match(css, /\.lr-imp-olympiad-card \{ position: relative;[^}]*border-radius: var\(--imp-radius-card\);[^}]*transition: background-color \.18s;/);
  assert.match(css, /\.lr-imp-olympiad-cta > button:enabled::after \{ content: ""; position: absolute; inset: 0; border-radius: var\(--imp-radius-card\); \}/);
  assert.match(css, /\.lr-imp-olympiad-cta > button:focus-visible::after \{ outline: 3px solid var\(--button-tertiary-content\); outline-offset: 4px; \}/);
  assert.doesNotMatch(css, /\.lr-imp-olympiad-cta[^}]*transform:/);
});

test('hover uses the shared semantic palette and only runs for enabled cards on a fine pointer', () => {
  assert.match(screen, /backgroundColor: 'var\(--olympiad-card-background, var\(--background-surface\)\)'/);
  assert.match(hover, /@media \(hover: hover\) and \(pointer: fine\)[\s\S]*\.lr-imp-olympiad-card:has\(\.lr-imp-olympiad-cta > button:enabled\):hover \{\s*--olympiad-card-background: color-mix\(in srgb, var\(--background-surface\) 92%, var\(--content-primary\) 8%\);/);
  assert.match(hover, /:is\(\.lr-imp-action, \.cd-action\) > button/);
  assert.match(hover, /prefers-reduced-motion: reduce/);
});
