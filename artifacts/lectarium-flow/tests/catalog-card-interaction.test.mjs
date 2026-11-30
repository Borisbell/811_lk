import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalogCardClickAction } from '../src/components/lectarium/catalogCardInteraction.ts';

const click = { button: 0, detail: 1, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };

test('normal click opens the course; dragging to select text does not', () => {
  assert.equal(catalogCardClickAction(click, false), 'open');
  assert.equal(catalogCardClickAction(click, true), 'selection');
});

test('keyboard activation works even when text is selected', () => {
  assert.equal(catalogCardClickAction({ ...click, detail: 0 }, true), 'open');
});

test('modified and middle clicks preserve native link behavior', () => {
  for (const key of ['metaKey', 'ctrlKey', 'shiftKey', 'altKey']) {
    assert.equal(catalogCardClickAction({ ...click, [key]: true }, false), 'native');
  }
  assert.equal(catalogCardClickAction({ ...click, button: 1 }, false), 'native');
});
