import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { catalogCourses } from '../src/components/lectarium/catalogCourses.ts';
import { catalogCardContent, getCatalogCardContent } from '../src/components/lectarium/catalogCardContent.ts';

test('every catalog portrait has exactly three non-empty sourced highlight rows', () => {
  assert.deepEqual(Object.keys(catalogCardContent).sort(), catalogCourses.map(course => course.id).sort());
  for (const course of catalogCourses) {
    const content = getCatalogCardContent(course.id);
    for (const field of ['volume', 'format', 'highlight']) {
      assert.ok(content[field].trim(), `${course.id}: missing ${field}`);
      assert.ok(content[field].length < 70, `${course.id}: ${field} is not concise`);
    }
    assert.ok(content.source.startsWith(`https://lectarium.ru/${course.exam === 'ЕГЭ' ? 'ege' : 'oge'}/`));
    assert.doesNotMatch(content.highlight, /гаранти|проверк|куратор|репетитор|90\+/i);
  }
  assert.throws(() => getCatalogCardContent('unknown'), /Missing catalog card content/);
});

test('formats stay exam-specific and unverified durations are not copied across courses', () => {
  for (const course of catalogCourses) {
    const content = getCatalogCardContent(course.id);
    assert.match(content.volume, /120 часов/);
    if (course.exam === 'ОГЭ') {
      assert.equal(content.format, 'Онлайн-занятия по 1,5–2 часа');
      assert.doesNotMatch(content.volume, /месяц/);
    } else {
      assert.equal(content.format, 'Мини-занятия и практические вебинары');
    }
    if (/месяц/.test(content.volume)) assert.equal(content.durationSource, 'https://lectarium.ru/courses');
  }
  assert.equal(getCatalogCardContent('literature-ege').volume, '120 часов подготовки');
  assert.equal(getCatalogCardContent('russian-ege').highlight, 'Сочинение, орфография и пунктуация');
  assert.equal(getCatalogCardContent('informatics-ege').highlight, 'Python с нуля и экзаменационные задачи');
});

test('both catalog layouts receive highlights while profile cards keep their separate content', () => {
  const screens = readFileSync(new URL('../src/components/lectarium/StudentScreens.tsx', import.meta.url), 'utf8');
  const card = readFileSync(new URL('../src/components/lectarium/CourseCard.tsx', import.meta.url), 'utf8');
  assert.match(screens, /catalogContent=\{getCatalogCardContent\(course.id\)\}/);
  assert.match(card, /catalogContent && catalog \? \(/);
  assert.match(card, /<ul className="lr-catalog-facts"/);
  assert.match(card, /<p className="lr-description">/);
});

test('catalog facts use the secondary token and teacher names cannot wrap or hyphenate', () => {
  const css = readFileSync(new URL('../src/components/lectarium/catalog-grid.css', import.meta.url), 'utf8');
  const card = readFileSync(new URL('../src/components/lectarium/CourseCard.tsx', import.meta.url), 'utf8');
  const screens = readFileSync(new URL('../src/components/lectarium/StudentScreens.tsx', import.meta.url), 'utf8');
  assert.match(css, /\.lr-catalog \.lr-catalog-facts \{[^}]*color: var\(--content-secondary\)/);
  assert.match(css, /\.lr-catalog \.lr-course-teacher-name \{[^}]*white-space: nowrap; hyphens: none; overflow-wrap: normal/);
  assert.match(card, /<span className="lr-course-teacher-name">\{teacherName\}<\/span>/);
  assert.match(screens, /teacherName=\{getTeacherShortName\(course.teacherInstrumental\)\}/);
});

test('grid cards crop the bottom third of portraits at full width and use smaller typography tokens', () => {
  const css = readFileSync(new URL('../src/components/lectarium/catalog-grid.css', import.meta.url), 'utf8');
  assert.equal(434 / 651, 2 / 3);
  assert.match(css, /\.lr-catalog \.lr-catalog--grid \.lr-course-art\.course-cover \{[^}]*aspect-ratio: 653 \/ 434/);
  assert.match(css, /\.lr-catalog \.lr-catalog--grid \.lr-course-art\.course-cover img \{[^}]*height: 100%; object-fit: cover; object-position: center top/);
  assert.match(css, /\.lr-catalog \.lr-catalog--grid \.lr-recommend-body \.lr-course-title \{[^}]*font: var\(--design-font-card-title\)/);
  assert.match(css, /\.lr-catalog \.lr-catalog--grid \.lr-catalog-facts \{[^}]*font-size: var\(--body-small-regular-font-size\); line-height: var\(--body-small-regular-line-height\)/);
});
