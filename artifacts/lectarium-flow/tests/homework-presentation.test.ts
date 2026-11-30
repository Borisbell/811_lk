import assert from 'node:assert/strict';
import { test } from 'node:test';
import { defaultHomeworkPreview, finishPreviewHomework, homeworkPresentation, homeworkPreviewSummary, readHomeworkPreview, savePreviewProgress } from '../src/components/lectarium/imported/homeworkPresentation';

test('before purchase hides all homework without modifying saved presentation records', () => {
  const preview = defaultHomeworkPreview();
  const original = JSON.stringify(preview);
  assert.deepEqual(homeworkPresentation('before', preview), { pending: [], completed: [] });
  assert.equal(homeworkPreviewSummary('before', preview).pending, false);
  assert.equal(homeworkPreviewSummary('before', preview).action, null);
  assert.equal(JSON.stringify(preview), original);
});

test('purchased preview has no new work, two half-solved works and a completed work', () => {
  const { pending, completed } = homeworkPresentation('purchased', defaultHomeworkPreview());
  assert.equal(pending.length, 2);
  assert.equal(pending[0].questions.length, 2);
  assert.equal(pending[0].progress!.index, 1);
  assert.equal(pending[1].questions.length, 6);
  assert.equal(pending[1].progress!.index, 3);
  assert.equal(completed.length, 1);
  assert.equal(pending[0].title, 'Задание по математике № 17 от Валентины Алексеевны');
  assert.equal(pending[1].title, 'Задание по математике № 18 от Валентины Алексеевны');
  assert.equal(completed[0].title, 'Задание по математике № 16 от Валентины Алексеевны');
  assert.deepEqual(completed[0].result, { score: 2, total: 3 });
  assert.ok(pending.every(assignment => assignment.progress !== null));
  assert.equal(homeworkPreviewSummary('purchased', defaultHomeworkPreview()).action, '2 в работе');
});

test('preview progress survives serialization, stage switches do not reset it, and completion archives once', () => {
  const original = defaultHomeworkPreview();
  const progress = { index: 4, score: 3, selected: null, checked: false };
  const saved = readHomeworkPreview(JSON.parse(JSON.stringify(savePreviewProgress(original, 'six', progress))));
  assert.deepEqual(saved.six.progress, progress);
  homeworkPresentation('before', saved);
  assert.deepEqual(homeworkPresentation('purchased', saved).pending[1].progress, progress);
  const finished = finishPreviewHomework(saved, 'six', 5, 6);
  assert.equal(homeworkPresentation('purchased', finished).pending.length, 1);
  assert.equal(homeworkPresentation('purchased', finished).completed.length, 2);
  assert.deepEqual(finishPreviewHomework(finished, 'six', 0, 6), finished);
  assert.deepEqual(savePreviewProgress(finished, 'six', progress), finished);
  assert.deepEqual(finished.two, original.two);
});

test('corrupted preview checkpoints do not corrupt the initial presentation', () => {
  const bad = { six: { progress: { index: 99, score: 8, selected: -1, checked: true } } };
  assert.deepEqual(readHomeworkPreview(bad), defaultHomeworkPreview());
});

test('older unstarted examples become started without resetting saved progress or results', () => {
  const previous = defaultHomeworkPreview();
  previous.two.progress = null;
  assert.equal(readHomeworkPreview(previous).two.progress!.index, 1);
  const saved = savePreviewProgress(defaultHomeworkPreview(), 'two', { index: 1, score: 2, selected: 2, checked: true });
  assert.deepEqual(readHomeworkPreview(saved), saved);
  const finished = finishPreviewHomework(saved, 'two', 2, 2);
  assert.deepEqual(readHomeworkPreview(finished), finished);
});

test('the single entry reflects new, started and completed work and is absent for an empty section', () => {
  const preview = defaultHomeworkPreview();
  assert.equal(homeworkPreviewSummary('before', preview).action, null);
  assert.equal(homeworkPreviewSummary('purchased', preview).action, '2 в работе');
  const onlyOneStarted = finishPreviewHomework(preview, 'two', 2, 2);
  assert.equal(homeworkPreviewSummary('purchased', onlyOneStarted).action, '1 в работе');
  const done = finishPreviewHomework(onlyOneStarted, 'six', 5, 6);
  assert.equal(homeworkPreviewSummary('purchased', done).action, 'Все задания');
  const withNew = { ...preview, two: { progress: null, result: null } };
  assert.equal(homeworkPreviewSummary('purchased', withNew).action, '1 новое');
});
