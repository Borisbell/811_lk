import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { parseBillingRenewals } from '../src/components/lectarium/profileBillingExamples.ts';
import * as homeworkPresentation from '../src/components/lectarium/imported/homeworkPresentation.ts';

const require = createRequire(import.meta.url);
const { transformSync } = createRequire(require.resolve('vite'))('esbuild');
const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const { code } = transformSync(read('src/components/lectarium/imported/importedState.ts'), {
  loader: 'ts', format: 'cjs', define: { 'import.meta.env.BASE_URL': '"/lectarium-flow/"' },
});
const mod = { exports: {} };
new Function('require', 'module', 'exports', code)(name => name === '../profileBillingExamples' ? { parseBillingRenewals } : name === './homeworkPresentation' ? homeworkPresentation : require(name), mod, mod.exports);
const { defaultImportedState, parseImportedState, homeworkSummary, readHomeworkProgress, finishTeacherHomework, TEACHER_HOMEWORK } = mod.exports;

test('new homework and history have four independent CTA states without invented past assignments', () => {
  const fresh = defaultImportedState();
  assert.equal(homeworkSummary(fresh).action, '1 новое');
  assert.equal(homeworkSummary(fresh).hasHistory, false);
  const previous = { ...TEACHER_HOMEWORK, id: 'previous', score: 2, total: 3 };
  assert.equal(homeworkSummary({ ...fresh, homeworkHistory: [previous] }).hasHistory, true);
  const pastOnly = homeworkSummary({ ...fresh, homeworkAssigned: false, homeworkHistory: [previous] });
  assert.equal(pastOnly.pending, false);
  assert.equal(pastOnly.action, null);
  assert.equal(pastOnly.empty, 'Новых заданий пока нет');
  const neverAssigned = homeworkSummary({ ...fresh, homeworkAssigned: false });
  assert.equal(neverAssigned.hasHistory, false);
  assert.equal(neverAssigned.action, null);
  assert.equal(neverAssigned.empty, 'Здесь появятся задания от учителя');
});

test('resuming preserves the current question, checked answer and score across reload', () => {
  const homeworkProgress = { index: 1, selected: 2, checked: true, score: 1 };
  const state = parseImportedState(JSON.stringify({ ...defaultImportedState(), homeworkProgress }));
  assert.deepEqual(state.homeworkProgress, homeworkProgress);
  assert.equal(homeworkSummary(state).action, '1 новое');
  assert.deepEqual(readHomeworkProgress(homeworkProgress, 3), homeworkProgress);
  assert.equal(readHomeworkProgress({ ...homeworkProgress, index: 3 }, 3), null);
  assert.equal(readHomeworkProgress({ ...homeworkProgress, selected: null }), null);
  assert.equal(readHomeworkProgress({ ...homeworkProgress, score: 10 }), null);
  assert.equal(readHomeworkProgress({ ...homeworkProgress, checked: 'yes' }), null);
});

test('completion archives the result once, clears the checkpoint and preserves unrelated saved data', () => {
  const original = { ...defaultImportedState(), progress: { preserved: 42 }, renewal: false };
  const completed = { ...original, ...finishTeacherHomework(original, 2, 3) };
  assert.equal(homeworkSummary(completed).pending, false);
  assert.equal(homeworkSummary(completed).hasHistory, true);
  assert.equal(completed.homeworkProgress, null);
  assert.equal(completed.homeworkHistory[0].score, 2);
  const restored = parseImportedState(JSON.stringify(completed));
  assert.equal(restored.homeworkHistory[0].total, 3);
  assert.deepEqual(restored.progress, original.progress);
  assert.equal(restored.renewal, false);
  assert.equal(finishTeacherHomework(restored, 1, 3).homeworkHistory.length, 1);
});

test('old saved completed homework becomes history without fabricating a score or resetting other data', () => {
  const migrated = parseImportedState(JSON.stringify({ homeworkDone: true, progress: { saved: 9 }, cards: ['7319'] }));
  assert.equal(migrated.homeworkHistory.length, 1);
  assert.equal(migrated.homeworkHistory[0].score, undefined);
  assert.deepEqual(migrated.progress, { saved: 9 });
  assert.deepEqual(migrated.cards, ['7319']);
  assert.equal(homeworkSummary(migrated).action, null);
  const clean = parseImportedState(JSON.stringify({ homeworkHistory: [null, {}, { ...TEACHER_HOMEWORK }, { ...TEACHER_HOMEWORK }] }));
  assert.equal(clean.homeworkHistory.length, 1);
});

test('supplied artwork is copied byte-for-byte, and history replay cannot reopen current homework', () => {
  assert.deepEqual(
    readFileSync(new URL('public/images/practice/homework-notification.png', root)),
    readFileSync(new URL('../../../attached_assets/homework_1793970835744.png', import.meta.url)),
  );
  const source = read('src/components/lectarium/imported/HomeworkScreen.tsx');
  assert.match(source, /homeworkPreview: finishPreviewHomework\(s\.homeworkPreview, view\.assignment\.id, score, total\)/);
  assert.match(source, /initialProgress=\{state\.homeworkPreview\[view\.assignment\.id\]\.progress\}/);
  assert.match(source, /homeworkPreview: savePreviewProgress\(s\.homeworkPreview, view\.assignment\.id, progress\)/);
  assert.match(source, /: <QuizBody key=\{view\.run\} options=\{quizOptions\} onClose=\{\(\) => setView\(null\)\} \/>/);
});

test('one conditional homework entry opens the shared page without a second archive button', () => {
  const source = read('src/components/lectarium/imported/TrainingScreen.tsx');
  const card = source.slice(source.indexOf('<Surface className="lr-imp-homework-card"'), source.indexOf('</Surface>'));
  assert.match(card, /homework\.action && <div className="lr-imp-homework-actions">/);
  assert.equal((card.match(/<ImpButton /g) ?? []).length, 1);
  assert.match(card, /text=\{homework\.action\}[\s\S]*?onNavigate\('\/practice\/homework'\)/);
  assert.doesNotMatch(card, /button-homework-all/);
  assert.doesNotMatch(card, /homework\.hasHistory/);
  const homeworkPage = read('src/components/lectarium/imported/HomeworkScreen.tsx');
  assert.match(homeworkPage, /homework\.completed\.length === 0/);
  assert.match(homeworkPage, /data-testid="text-homework-history-empty"/);
  assert.match(homeworkPage, /Пока нет завершённых заданий/);
  const app = read('src/App.tsx');
  assert.match(app, /route === '\/practice\/homework'/);
  assert.match(app, /destination === '\/practice\/homework' && hash === 'completed' \? 'completed' : section/);
});

test('homework uses a shared parent return link and reference deadline without an accent card outline', () => {
  const page = read('src/components/lectarium/imported/HomeworkScreen.tsx');
  const card = read('src/components/lectarium/imported/HomeworkCard.tsx');
  const css = read('src/components/lectarium/imported/homework.css');
  assert.match(page, /<PageNavigation parents=\{\[\{ label: 'Тренажёры', path: '\/practice', testId: 'button-homework-back' \}\]\}/);
  assert.doesNotMatch(page, /lr-imp-hw-breadcrumbs|lr-imp-hw-breadcrumb-current/);
  assert.match(card, /Осталось 2 дня/);
  assert.doesNotMatch(page, /Начато, прогресс сохранён/);
  assert.doesNotMatch(css, /\.lr-imp-hw-card\.is-pending\s*\{/);
  assert.doesNotMatch(css, /border-color: var\(--button-brand-background\)/);
  assert.match(card, /size="large" text="Решать" className="lr-imp-hw-cta"/);
  assert.doesNotMatch(page, /'Продолжить'/);
  const navigationCss = read('src/components/lectarium/page-navigation.css');
  assert.match(navigationCss, /color: var\(--content-secondary\)/);
  assert.match(navigationCss, /body-small-regular-font-size/);
});
