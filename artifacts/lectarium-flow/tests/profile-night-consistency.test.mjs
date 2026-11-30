import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const dir = new URL('../src/components/lectarium/imported/', import.meta.url);
const tsx = readFileSync(new URL('ImportedProfileScreen.tsx', dir), 'utf8');
const css = readFileSync(new URL('profile.css', dir), 'utf8');
test('profile uses the shared night theme', () => {
  assert.match(tsx, /imported="night"/);
  assert.doesNotMatch(tsx, /lavender|lr-imp-light/);
  assert.doesNotMatch(css, /#[0-9a-f]{3,6}\b/i);
});
test('profile keeps anchors and real actions', () => {
  for (const id of ['personal', 'purchases', 'portfolio']) assert.match(tsx, new RegExp(`id="${id}"`));
  for (const t of ['button-copy-login', 'button-renewal', 'button-saved-cards', 'link-terms', 'text-course-service-note', 'empty-purchases']) assert.ok(tsx.includes(t), t);
  assert.doesNotMatch(tsx, /imgCopy|imgExpandMore|imgBankCard|card-remove/);
});
test('purchase groups have no duplicate or trailing dividers on desktop and mobile', () => {
  assert.doesNotMatch(css, /\.lr-imp-purchase-groups > section \+ section \{[^}]*border-top/);
  assert.match(css, /\.lr-imp-purchase-table tbody tr:last-child > :is\(th, td\) \{ border-bottom: 0; \}/);
  assert.match(css, /\.lr-imp-purchase-table tbody tr:last-child \{ border-bottom: 0; \}/);
});
