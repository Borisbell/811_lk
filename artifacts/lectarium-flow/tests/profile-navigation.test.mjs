import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  DEMO_SESSION_KEY, profileSectionFromHash, readDemoSignedOut, writeDemoSignedOut,
} from '../src/components/lectarium/profileNavigation.ts';

test('profile anchors only accept existing profile sections', () => {
  for (const id of ['personal', 'account', 'purchases', 'portfolio']) {
    assert.equal(profileSectionFromHash(`#${id}`), id);
    assert.equal(profileSectionFromHash(id), id);
  }
  for (const hash of ['', '#missing', '#__proto__', '#portfolio/other']) {
    assert.equal(profileSectionFromHash(hash), undefined);
  }
});

test('demo exit and re-entry preserve all saved profile and purchase data', () => {
  const values = new Map([
    ['saved-profile', '{"name":"Тест","grade":11}'],
    ['saved-purchases', '[{"subject":"Русский язык","planId":"pro"}]'],
  ]);
  const before = new Map(values);
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  assert.equal(readDemoSignedOut(storage), false);
  writeDemoSignedOut(storage, true);
  assert.equal(readDemoSignedOut(storage), true);
  assert.equal(values.get(DEMO_SESSION_KEY), 'signed-out');
  for (const [key, value] of before) assert.equal(values.get(key), value);
  writeDemoSignedOut(storage, false);
  assert.equal(readDemoSignedOut(storage), false);
  assert.deepEqual(values, before);
});

test('session storage failures propagate without clearing any data', () => {
  assert.throws(() => writeDemoSignedOut({
    setItem: () => { throw new Error('Unavailable'); },
    removeItem: () => { throw new Error('Unavailable'); },
  }, true), /Unavailable/);
});
