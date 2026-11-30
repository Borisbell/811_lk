import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { parseBillingRenewals } from '../src/components/lectarium/profileBillingExamples.ts';
import * as homeworkPresentation from '../src/components/lectarium/imported/homeworkPresentation.ts';

const require = createRequire(import.meta.url);
const resolveImport = name => name === '../profileBillingExamples' ? { parseBillingRenewals } : name === './homeworkPresentation' ? homeworkPresentation : require(name);
const { transformSync } = createRequire(require.resolve('vite'))('esbuild');
const source = readFileSync(new URL('../src/components/lectarium/imported/importedState.ts', import.meta.url), 'utf8');
const { code } = transformSync(source, {
  loader: 'ts', format: 'cjs',
  define: { 'import.meta.env.BASE_URL': '"/lectarium-flow/"' },
});
const mod = { exports: {} };
new Function('require', 'module', 'exports', code)(resolveImport, mod, mod.exports);
const { trainingSubjects, defaultImportedState, parseImportedState } = mod.exports;

test('shared header reads homework status on every tab without creating a second state writer', () => {
  const shell = readFileSync(new URL('../src/components/lectarium/AppShell.tsx', import.meta.url), 'utf8');
  assert.match(shell, /const hasPendingHomework = useHasPendingHomework\(stage\);/);
  assert.match(shell, /practiceBadge \?\? \(hasPendingHomework \? 'ДЗ' : undefined\)/);
  assert.match(shell, /id === 'practice' && homeworkBadge && <span/);
  assert.doesNotMatch(shell, /useImportedState\(/);
  assert.match(source, /window\.dispatchEvent\(new Event\(IMPORTED_STATE_EVENT\)\)/);
});

test('homework badge follows stored completion and subscribes to local and cross-tab changes', () => {
  let subscribe, snapshot;
  const mockedModule = { exports: {} };
  const react = require('react');
  new Function('require', 'module', 'exports', code)(
    (name) => name === 'react' ? { ...react, useSyncExternalStore: (sub, get) => { subscribe = sub; snapshot = get; return get(); } } : resolveImport(name),
    mockedModule, mockedModule.exports,
  );
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const storageDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  let stored = null;
  const events = new EventTarget();
  Object.defineProperty(globalThis, 'window', { configurable: true, value: events });
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => stored } });
  let unsubscribe;
  try {
    assert.equal(mockedModule.exports.useHasPendingHomework(), true);
    const observed = [];
    unsubscribe = subscribe(() => observed.push(snapshot()));
    stored = JSON.stringify({ homeworkDone: true, progress: { preserved: 3 } });
    events.dispatchEvent(new Event(mockedModule.exports.IMPORTED_STATE_EVENT));
    assert.deepEqual(observed, [false]);
    stored = null;
    events.dispatchEvent(Object.assign(new Event('storage'), { key: mockedModule.exports.IMPORTED_STATE_KEY }));
    assert.deepEqual(observed, [false, true]);
    unsubscribe();
    events.dispatchEvent(new Event(mockedModule.exports.IMPORTED_STATE_EVENT));
    assert.deepEqual(observed, [false, true]);
  } finally {
    unsubscribe?.();
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
    else delete globalThis.window;
    if (storageDescriptor) Object.defineProperty(globalThis, 'localStorage', storageDescriptor);
    else delete globalThis.localStorage;
  }
});

test('trainers offer exactly the two math tracks with base selected initially', () => {
  assert.deepEqual(trainingSubjects, ['Базовая математика', 'Профильная математика']);
  assert.equal(defaultImportedState().subject, 'Базовая математика');
  const source = readFileSync(new URL('../src/components/lectarium/imported/TrainingScreen.tsx', import.meta.url), 'utf8');
  assert.match(source, /label=\{state.subject\}/);
  assert.doesNotMatch(source, /option-training-subject-any|Любой предмет/);
});

test('saved supported selections persist; obsolete or missing selections become base', () => {
  for (const subject of trainingSubjects) {
    assert.equal(parseImportedState(JSON.stringify({ subject })).subject, subject);
  }
  for (const subject of ['', 'Математика', 'Русский язык', undefined]) {
    const state = parseImportedState(JSON.stringify({ subject, homeworkDone: true, renewal: false, cards: ['7319'], progress: { 'old-key': 7 } }));
    assert.equal(state.subject, 'Базовая математика');
    assert.deepEqual(state.progress, { 'old-key': 7 });
    assert.equal(state.homeworkDone, true);
    assert.equal(state.renewal, false);
    assert.deepEqual(state.cards, ['7319']);
  }
});
