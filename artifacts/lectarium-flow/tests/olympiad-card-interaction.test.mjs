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
  assert.equal((card.match(/<ImpButton /g) || []).length, 1);
  assert.match(card, /text="Участвовать"/);
  assert.match(card, /aria-label=\{`Участвовать в олимпиаде «\$\{o.title\}»`\}/);
  assert.match(card, /aria-haspopup="dialog"/);
  assert.match(card, /onClick=\{\(\) => setView\(\{ kind: 'intro', index: i \}\)\}/);
  assert.doesNotMatch(card, /role="button"|tabIndex|onKeyDown|<button|<a\b|kind: 'quiz'/);
  assert.match(screen, /text="Начать олимпиаду"[\s\S]*?kind: 'quiz'/);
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
