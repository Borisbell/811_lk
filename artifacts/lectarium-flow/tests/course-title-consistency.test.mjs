import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { catalogCourses, getCatalogCourseTitle } from '../src/components/lectarium/catalogCourses.ts';

test('all detailed courses use the catalog title including the teacher', () => {
  for (const subject of ['Математика', 'Русский язык', 'Информатика']) {
    const course = catalogCourses.find((item) => item.exam === 'ЕГЭ' && item.subject === subject);
    assert.ok(course, subject);
    assert.ok(getCatalogCourseTitle(course).includes('ЕГЭ'));
    assert.ok(getCatalogCourseTitle(course).includes('с '));
  }
  const landing = readFileSync(new URL('../src/components/lectarium/CourseLandingPage.tsx', import.meta.url), 'utf8');
  assert.match(landing, /course\.exam === 'ЕГЭ' && course\.subject === subject/);
  assert.match(landing, /const courseTitle = catalogCourse \? getCatalogCourseTitle\(catalogCourse\) : title/);
  assert.match(landing, /<h1>.*courseTitle\.slice\(0, teacherStart\).*cd-hero-title-teacher/);
  assert.doesNotMatch(landing, /data\?\.hero\?\.title \?\? title/);
});

test('hero keeps the large responsive type scale and makes room instead of shrinking it', () => {
  const css = readFileSync(new URL('../src/components/lectarium/course-detail.css', import.meta.url), 'utf8');
  assert.match(css, /\.cd-hero h1 \{[^}]*font: var\(--cd-font-oceanic-h2\)/);
  assert.match(css, /\.cd-hero-copy \{[^}]*width: 60%;[^}]*max-width: 720px/);
  assert.match(css, /@media \(max-width: 1100px\) \{[\s\S]*?\.cd-hero-copy \{ width: 100%;/);
  assert.match(css, /\.cd-hero-title-teacher \{ display: block; \}/);
});

test('decorative stickers stay in the portrait region instead of covering the wider title', () => {
  const css = readFileSync(new URL('../src/components/lectarium/course-detail.css', import.meta.url), 'utf8');
  assert.match(css, /\.cd-hero-stickers \{[^}]*inset: 0 0 0 60%/);
  assert.match(css, /\.cd-hero-sticker \{[^}]*width: clamp\(64px, 8vw, 104px\)/);
  assert.match(css, /\.cd-hero-sticker-1 \{ left: 0; top: 55%/);
  assert.match(css, /\.cd-hero-sticker-3 \{ left: 8%; top: 3%/);
  assert.match(css, /@media \(max-width: 1100px\) \{\s*\.cd-hero-stickers \{ inset: auto 0 0; height: var\(--cd-hero-photo-height\);/);
});
