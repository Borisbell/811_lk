import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { landingTeacherImages, landingTeacherImageSize, teacherPanelImages, teacherPanelImageSize } from '../src/components/lectarium/landingTeacherImages.ts';

test('every existing course landing uses the new matching full-resolution portrait', () => {
  const sourceDir = new URL('../../../attached_assets/', import.meta.url);
  const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
  const sources = new Map(readdirSync(sourceDir)
    .filter((name) => name.startsWith('teachers=') && /179361921\d+\.png$/.test(name))
    .map((name) => [digest(readFileSync(new URL(name, sourceDir))), name.normalize('NFC')]));
  const prefixes = {
    'Математика': 'teachers=Матпроф-Надежный-ЕГЭ_',
    'Русский язык': 'teachers=Рус-Купченкова-ЕГЭ_',
    'Информатика': 'teachers=Инфо-Сысовский-ЕГЭ_',
  };
  assert.equal(sources.size, 18);
  assert.deepEqual(Object.keys(landingTeacherImages).sort(), Object.keys(prefixes).sort());
  for (const [subject, path] of Object.entries(landingTeacherImages)) {
    const bytes = readFileSync(new URL(`../public/images/${path}`, import.meta.url));
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
    assert.equal(bytes.readUInt32BE(16), landingTeacherImageSize.width);
    assert.equal(bytes.readUInt32BE(20), landingTeacherImageSize.height);
    assert.ok(sources.get(digest(bytes))?.startsWith(prefixes[subject]), subject);
    assert.ok(!path.startsWith('catalog-teachers/'), 'Catalog artwork remains separate');
  }
});

test('teacher panels use the new tall portraits without replacing hero artwork', () => {
  const sourceDir = new URL('../../../attached_assets/', import.meta.url);
  const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
  const sources = new Map(readdirSync(sourceDir)
    .filter((name) => name.startsWith('teachers=') && /179361949\d+\.png$/.test(name))
    .map((name) => [digest(readFileSync(new URL(name, sourceDir))), name.normalize('NFC')]));
  const prefixes = {
    'Математика': 'teachers=Матпроф-Надежный-ЕГЭ_',
    'Русский язык': 'teachers=Рус-Купченкова-ЕГЭ_',
    'Информатика': 'teachers=Инфо-Сысовский-ЕГЭ_',
  };
  assert.equal(sources.size, 18);
  assert.deepEqual(Object.keys(teacherPanelImages).sort(), Object.keys(prefixes).sort());
  for (const [subject, path] of Object.entries(teacherPanelImages)) {
    const bytes = readFileSync(new URL(`../public/images/${path}`, import.meta.url));
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
    assert.equal(bytes.readUInt32BE(16), teacherPanelImageSize.width);
    assert.equal(bytes.readUInt32BE(20), teacherPanelImageSize.height);
    assert.ok(sources.get(digest(bytes))?.startsWith(prefixes[subject]), subject);
    assert.notEqual(path, landingTeacherImages[subject]);
    assert.ok(!path.startsWith('catalog-teachers/'));
  }
});
