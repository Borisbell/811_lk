import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { coursePath, courseSubjectFromSearch } from '../src/components/lectarium/courseLinks.ts';

// Bundle the existing extensionless TypeScript data imports without adding a test dependency.
const require = createRequire(import.meta.url);
const { build } = createRequire(require.resolve('vite'))('esbuild');
const { outputFiles } = await build({
  entryPoints: [fileURLToPath(new URL('../src/components/lectarium/russianCourseContent.ts', import.meta.url))],
  bundle: true, write: false, format: 'esm', platform: 'node',
  resolveExtensions: ['.ts', '.tsx', '.mjs', '.js', '.json'],
});
const { russianCourseContent: data } = await import(
  `data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`
);

test('course links round-trip all supported subjects and reject unknown URL values', () => {
  for (const subject of ['Математика', 'Русский язык', 'Информатика']) {
    assert.equal(courseSubjectFromSearch(coursePath(subject).split('?')[1]), subject);
  }
  assert.equal(coursePath('Русский язык'), '/course?subject=russian');
  for (const search of ['', '?subject=other', '?subject=__proto__', '?subject=constructor']) {
    assert.equal(courseSubjectFromSearch(search), undefined);
  }
});

test('Russian landing has its own annual hero and source-specific results', () => {
  assert.equal(data.teacher.name, 'Виктория Купченкова');
  assert.equal(data.hero.title, 'Годовой курс ЕГЭ по русскому языку');
  assert.equal(data.hero.hours, 120);
  assert.equal(data.hero.durationMonths, 10);
  assert.deepEqual(data.statistics.map(({ value }) => value), ['89', '84%', '87%']);
  assert.ok(data.statisticsNote.includes('русскому языку'));
  assert.ok(!data.statisticsNote.includes('№1'));
  assert.equal(data.teacher.experience, '9 лет');
  assert.equal(data.teacherFacts[1].value, 'МГПУ');
});

test('benefits, outcomes, teacher quote, curriculum and FAQ are adapted to Russian', () => {
  assert.deepEqual(data.included.map(({ key }) => key), ['materials', 'mocks', 'support', 'career', 'turnkey']);
  assert.equal(data.outcomes.length, 6);
  assert.ok(data.outcomes.some((text) => text.includes('сочинение')));
  assert.equal(
    `${data.teacherQuote.firstLine} ${data.teacherQuote.secondLinePrefix} ${data.teacherQuote.highlight}`,
    data.teacher.approach,
  );
  assert.deepEqual(data.topics.map(({ title }) => title), [
    'Работа с текстом', 'Языковые нормы', 'Орфография',
    'Пунктуация', 'Сочинение', 'Перезагрузка. Финальное повторение',
  ]);
  assert.ok(data.faqs.some(({ question }) => question.includes('сочинение')));
  assert.doesNotMatch(JSON.stringify(data), /Надежный|ЛЭТИ|стереометрия|выводить.*формулы/u);
});
