import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const base = new URL('../src/components/lectarium/', import.meta.url);
const read = (file) => readFileSync(new URL(file, base), 'utf8');

test('course pages use the requested learning, expert and user terminology', () => {
  const learning = read('CourseLearningTabs.tsx');
  const detail = read('CourseDetail.tsx');
  const math = read('annualMathContent.ts');
  const russian = read('russianCourseContent.ts');
  const tariffs = read('tariffComparison.ts');
  const plans = read('coursePlans.ts');

  assert.match(learning, /tab: 'Мини-занятия'/);
  assert.match(learning, /одно мини-занятие/);
  assert.match(learning, /После занятия/);
  assert.doesNotMatch(learning, /мини-урок|преподавател|После урока/iu);
  assert.match(detail, /Об эксперте/);
  assert.match(detail, /Средний результат пользователя/);
  assert.match(detail, /Что вам доступно/);
  assert.doesNotMatch(detail, /О преподавателе|Программа курса|Средний результат ученика/iu);
  assert.match(math, /пользователей поступают на бюджет/);
  assert.match(math, /Мини-занятия, конспекты/);
  assert.match(math, /Автор собственной методики, которую используют школы/);
  assert.doesNotMatch(math, /используют другие школы/);
  assert.match(russian, /доля пользователей, поступающих на бюджет/);
  assert.match(russian, /Средний результат пользователя/);
  assert.match(tariffs, /Теоретические мини-занятия в видеоформате и тесты/);
  assert.match(tariffs, /Закрытый канал с экспертом/);
  assert.match(plans, /Занятия с экспертом/);
});

test('consultation legal copy appears below the phone field and links the user document', () => {
  const consultation = read('CourseConsultation.tsx');
  assert.match(consultation, /Нажимая "Записаться", я соглашаюсь на передачу данных\. Оставляя номер телефона, я принимаю/);
  assert.match(consultation, /href="https:\/\/static\.uchi\.ru\/files\/ultima_frontend\/math_landing\/modal\/offert\.pdf"[^>]*>пользовательскую документацию<\/a>/);
  assert.ok(consultation.indexOf('className="cd-consult-legal"') > consultation.indexOf('className="cd-consult-control'));
});
