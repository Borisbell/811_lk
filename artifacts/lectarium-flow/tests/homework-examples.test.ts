import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { homeworkExamples } from '../src/components/lectarium/imported/homeworkExamples';

test('homework layout examples contain exactly two and six distinct solvable tasks', () => {
  assert.deepEqual(homeworkExamples.map(example => example.questions.length), [2, 6]);
  for (const example of homeworkExamples) {
    assert.equal(new Set(example.questions.map(question => question.q)).size, example.questions.length);
    for (const question of example.questions) {
      assert.ok(question.correct >= 0 && question.correct < question.a.length);
      assert.ok(question.explain);
    }
  }
});

test('preview quizzes use their own task lists and replay has no completion handler', () => {
  const page = readFileSync(new URL('../src/components/lectarium/imported/HomeworkScreen.tsx', import.meta.url), 'utf8');
  assert.match(page, /questions: view\.assignment\.questions/);
  assert.match(page, /view\.kind === 'solve'\s*\? <QuizBody[\s\S]*?onComplete=\{completeHomework\}/);
  assert.match(page, /: <QuizBody key=\{view\.run\} options=\{quizOptions\} onClose=\{\(\) => setView\(null\)\} \/>/);
  const card = readFileSync(new URL('../src/components/lectarium/imported/HomeworkCard.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(card, /lr-imp-hw-tasks|questions\.map/);
  assert.match(card, /const total = questions\.length/);
  assert.match(card, /onClick=\{onSolve\}/);
  assert.match(card, /aria-valuenow=\{answered\}/);
});

test('both example works belong to New assignments, not a separate examples section', () => {
  const page = readFileSync(new URL('../src/components/lectarium/imported/HomeworkScreen.tsx', import.meta.url), 'utf8');
  const sectionStart = page.indexOf('id="new"');
  const sectionEnd = page.indexOf('</section>', sectionStart);
  const newAssignments = page.slice(sectionStart, sectionEnd);
  assert.match(newAssignments, /homework\.pending\.map/);
  assert.doesNotMatch(page, /Примеры работ|id="examples"|h-hw-examples/);
});

test('homework and profile empty states share one body-text style without a subtitle', () => {
  const base = new URL('../src/components/lectarium/', import.meta.url);
  const page = readFileSync(new URL('imported/HomeworkScreen.tsx', base), 'utf8');
  const emptyHistory = page.slice(page.indexOf('data-testid="text-homework-history-empty"'), page.indexOf('</Surface>', page.indexOf('data-testid="text-homework-history-empty"')));
  assert.equal((emptyHistory.match(/<p /g) ?? []).length, 1);
  assert.match(emptyHistory, /className="lr-imp-body lr-empty-copy"/);
  assert.match(emptyHistory, /Пока нет завершённых заданий\. Выполненные задания и их результат сохранятся здесь\./);
  assert.doesNotMatch(emptyHistory, /lr-imp-quiet/);
  for (const path of ['imported/ProfilePortfolio.tsx', 'imported/ImportedProfileScreen.tsx', 'StudentScreens.tsx']) {
    assert.match(readFileSync(new URL(path, base), 'utf8'), /lr-empty-copy/);
  }
  const css = readFileSync(new URL('lectarium-redesign.css', base), 'utf8');
  assert.match(css, /\.lr \.lr-empty-copy \{ font: var\(--body-regular-font-weight\)[^}]*color: var\(--content-primary\)/);
});

test('completed homework shares the pending-card header and large action without extra task tiles', () => {
  const base = new URL('../src/components/lectarium/imported/', import.meta.url);
  const page = readFileSync(new URL('HomeworkScreen.tsx', base), 'utf8');
  const completedStart = page.indexOf('className="lr-imp-hw-card lr-imp-hw-done"');
  const completed = page.slice(completedStart, page.indexOf('</Surface>', completedStart));
  assert.match(completed, /className="lr-imp-hw-head"/);
  assert.match(completed, /variant="secondary" size="large" text="Повторить" className="lr-imp-hw-cta"/);
  assert.doesNotMatch(completed, /lr-imp-hw-tasks/);
  const css = readFileSync(new URL('homework.css', base), 'utf8');
  assert.match(css, /\.lr-imp-hw-head \{ display: flex; align-items: flex-start;/);
  assert.doesNotMatch(css, /\.lr-imp-hw-done \{ flex-direction: row; align-items: center;/);
});
