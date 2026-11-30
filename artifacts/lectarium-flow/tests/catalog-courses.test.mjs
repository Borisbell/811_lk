import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { catalogCourses, catalogGrades, catalogExamForGrade, catalogGradeForExam, hasNonDefaultCatalogFilters, filterCatalogCourses, getCatalogCourseTitle } from '../src/components/lectarium/catalogCourses.ts';
import { getTeacherShortName } from '../src/components/lectarium/teacherNames.ts';

test('teacher blocks and catalog titles use consistent short display names without changing surnames', () => {
  assert.equal(getTeacherShortName('Дмитрий Надежный'), 'Дима Надежный');
  assert.equal(getTeacherShortName('Виктория Купченкова'), 'Вика Купченкова');
  assert.equal(getTeacherShortName('Виктор Сысовский'), 'Витя Сысовский');
  assert.equal(getTeacherShortName('Екатерина Грицай'), 'Катя Грицай');
  assert.equal(getTeacherShortName('Аделя Каримова'), 'Аделя Каримова');
  assert.equal(getTeacherShortName('Дмитрием Надежным'), 'Димой Надежным');
});

test('clear is hidden for default EGE and empty filters, but shown for other choices', () => {
  assert.equal(hasNonDefaultCatalogFilters('ЕГЭ', [], 10, 10), false);
  assert.equal(hasNonDefaultCatalogFilters('ЕГЭ', [], 11, 11), false);
  assert.equal(hasNonDefaultCatalogFilters('ЕГЭ', [], 10, 9), false);
  assert.equal(hasNonDefaultCatalogFilters(null, [], null, 10), false);
  assert.equal(hasNonDefaultCatalogFilters('ОГЭ', [], 9, 10), true);
  assert.equal(hasNonDefaultCatalogFilters('ЕГЭ', ['Математика'], 10, 10), true);
  assert.equal(hasNonDefaultCatalogFilters(null, ['Русский язык'], null, 10), true);
  assert.equal(hasNonDefaultCatalogFilters('ЕГЭ', [], 11, 10), true);
  assert.equal(hasNonDefaultCatalogFilters('ЕГЭ', [], 10, 11), true);
});

test('class choices select the matching exam track without inventing grade-specific courses', () => {
  assert.deepEqual(catalogGrades, [8, 9, 10, 11]);
  for (const grade of [8, 9]) {
    assert.equal(catalogExamForGrade(grade), 'ОГЭ');
    assert.equal(filterCatalogCourses(catalogExamForGrade(grade), []).length, 11);
  }
  for (const grade of [10, 11]) {
    assert.equal(catalogExamForGrade(grade), 'ЕГЭ');
    assert.equal(filterCatalogCourses(catalogExamForGrade(grade), []).length, 7);
  }
  for (const grade of [7, 12, NaN]) assert.equal(catalogExamForGrade(grade), null);
});

test('exam switching preserves compatible classes and clearing removes the class choice', () => {
  assert.equal(catalogGradeForExam('ЕГЭ', 11), 11);
  assert.equal(catalogGradeForExam('ОГЭ', 8), 8);
  assert.equal(catalogGradeForExam('ЕГЭ', 9), 10);
  assert.equal(catalogGradeForExam('ОГЭ', 10), 9);
  assert.equal(catalogGradeForExam('ЕГЭ', null), 10);
  assert.equal(catalogGradeForExam(null, 11), null);
});

test('catalog has exactly 18 distinct courses and portraits, split by the supplied exams', () => {
  assert.equal(catalogCourses.length, 18);
  assert.equal(new Set(catalogCourses.map((c) => c.id)).size, 18);
  assert.equal(new Set(catalogCourses.map((c) => c.image)).size, 18);
  assert.equal(filterCatalogCourses(null, []).length, 18);
  assert.equal(filterCatalogCourses('ЕГЭ', []).length, 7);
  assert.equal(filterCatalogCourses('ОГЭ', []).length, 11);
});

test('each served portrait is the supplied file for that subject, teacher and exam', () => {
  const sourceDir = new URL('../../../attached_assets/', import.meta.url);
  const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
  const sources = new Map(readdirSync(sourceDir)
    .filter((name) => name.startsWith('teachers=') && /179361871\d+\.png$/.test(name))
    .map((name) => [digest(readFileSync(new URL(name, sourceDir))), name.normalize('NFC')]));
  const prefixes = {
    'Русский язык': 'Рус', 'Информатика': 'Инфо', 'Английский язык': 'Англ',
    'История': 'Ист', 'Литература': 'Лит', 'Обществознание': 'Общ',
    'Биология': 'Био', 'География': 'Гео', 'Физика': 'Физ', 'Химия': 'Хим',
  };
  assert.equal(sources.size, 18);
  for (const course of catalogCourses) {
    const bytes = readFileSync(new URL(`../public/images/catalog-teachers/${course.image}`, import.meta.url));
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
    assert.equal(bytes.readUInt32BE(16), 653, `${course.id}: original width`);
    assert.equal(bytes.readUInt32BE(20), 651, `${course.id}: original height`);
    const prefix = course.subject === 'Математика' ? (course.exam === 'ЕГЭ' ? 'Матпроф' : 'Мат') : prefixes[course.subject];
    const surname = course.teacher.split(' ').at(-1);
    assert.ok(sources.get(digest(bytes))?.startsWith(`teachers=${prefix}-${surname}-${course.exam}_`), course.id);
  }
});

test('subject and exam filters intersect without collapsing EGE and OGE into one course', () => {
  assert.deepEqual(filterCatalogCourses(null, ['Математика']).map((c) => c.id), ['maths-ege', 'maths-oge']);
  assert.deepEqual(filterCatalogCourses('ОГЭ', ['Математика']).map((c) => c.id), ['maths-oge']);
  assert.equal(filterCatalogCourses(null, ['Русский язык', 'Английский язык']).length, 4);
  assert.equal(filterCatalogCourses('ЕГЭ', ['География']).length, 0);
  assert.equal(filterCatalogCourses('ОГЭ', ['География']).length, 1);
});

test('catalog titles use short teacher names while preserving surnames and formal source names', () => {
  const title = (id) => getCatalogCourseTitle(catalogCourses.find((course) => course.id === id));
  assert.equal(title('maths-ege'), 'ЕГЭ по профильной математике с Димой Надежным');
  assert.equal(title('russian-ege'), 'ЕГЭ по русскому языку с Викой Купченковой');
  assert.equal(title('informatics-ege'), 'ЕГЭ по информатике с Витей Сысовским');
  assert.equal(title('english-ege'), 'ЕГЭ по английскому языку с Аделей Каримовой');
  assert.equal(title('physics-oge'), 'ОГЭ по физике с Соней Бурулевой');
  assert.equal(title('biology-oge'), 'ОГЭ по биологии с Катей Грицай');
  assert.equal(title('literature-ege'), 'ЕГЭ по литературе с Крис Трифоновой');
  assert.equal(catalogCourses.find((course) => course.id === 'maths-ege').teacher, 'Дмитрий Надежный');
  for (const course of catalogCourses) {
    const surname = course.teacherInstrumental.slice(course.teacherInstrumental.indexOf(' ') + 1);
    assert.ok(course.teacher.includes(' '), course.id);
    assert.ok(getCatalogCourseTitle(course).endsWith(` ${surname}`), course.id);
    assert.ok(getCatalogCourseTitle(course).startsWith(`${course.exam} ${course.subjectPhrase} с `), course.id);
    assert.ok(!getCatalogCourseTitle(course).includes('Курс'), course.id);
    assert.ok(!getCatalogCourseTitle(course).includes('Годовой'), course.id);
  }
});
