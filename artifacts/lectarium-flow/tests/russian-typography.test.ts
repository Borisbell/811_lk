import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bindRussianWords } from '../src/lib/russian-typography';

test('binds prepositions and conjunctions to the next word', () => {
  assert.equal(bindRussianWords('Подготовка к ЕГЭ и поступлению'), 'Подготовка к\u00a0ЕГЭ и\u00a0поступлению');
  assert.equal(bindRussianWords('Выбери курс или тренажёр'), 'Выбери курс или\u00a0тренажёр');
});
test('handles adjacent connecting words without skipping one', () => {
  assert.equal(bindRussianWords('и в школе'), 'и\u00a0в\u00a0школе');
  assert.equal(bindRussianWords('0 из 300'), '0 из\u00a0300');
});
test('preserves capitalization, quotes and punctuation', () => {
  assert.equal(bindRussianWords('«К цели» — по шагам'), '«К\u00a0цели» — по\u00a0шагам');
  assert.equal(bindRussianWords('но, например'), 'но, например');
});
test('does not modify word fragments or explicit line breaks', () => {
  assert.equal(bindRussianWords('Иван, пора готовиться'), 'Иван, пора готовиться');
  assert.equal(bindRussianWords('информатика\nи\nматематика'), 'информатика\nи\nматематика');
});
test('handles compound prepositions and text-node boundaries', () => {
  assert.equal(bindRussianWords('из-за ошибки'), 'из-за\u00a0ошибки');
  assert.equal(bindRussianWords('Вернуться к '), 'Вернуться к\u00a0');
});
test('applying typography repeatedly is idempotent', () => {
  const once = bindRussianWords('Курсы и тренажёры для подготовки к ЕГЭ');
  assert.equal(bindRussianWords(once), once);
});
