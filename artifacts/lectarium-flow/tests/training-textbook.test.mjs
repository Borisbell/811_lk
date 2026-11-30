import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (file) => readFileSync(new URL(`../src/components/lectarium/imported/${file}`, import.meta.url), 'utf8');

test('textbook is separate from the practice grid and opens reading instead of a scored quiz', () => {
  const screen = read('TrainingScreen.tsx');
  assert.match(screen, /practiceGames = newGames\.filter\(\(game\) => game\.subject !== 'Учебник'\)/);
  assert.match(screen, /practiceGames\.map/);
  assert.match(screen, /<TextbookCard artwork=\{textbook\.src\} onOpen=\{\(\) => setView\(\{ kind: 'textbook' \}\)\}/);
  assert.ok(screen.indexOf('<TextbookCard') > screen.indexOf('id="imp-games-grid"'));
  assert.match(screen, /view\?\.kind === 'textbook' && <TextbookBody/);
  assert.doesNotMatch(read('TextbookCard.tsx'), /startQuiz|onComplete|progressKey/);
});

test('theory card keeps the existing illustration on the right with shared typography and kit controls', () => {
  const card = read('TextbookCard.tsx');
  assert.match(card, /<Surface className="lr-imp-textbook-card"/);
  assert.match(card, /Теория по школьным предметам: правила, формулы и примеры/);
  assert.match(card, /<ImpButton variant="secondary" size="medium" text="Открыть учебник"/);
  assert.match(card, /<img src=\{artwork\}/);
  const css = read('imported.css');
  assert.match(css, /\.lr-imp-textbook-card \{[^}]*grid-template-columns: minmax\(0, 1fr\) 120px/);
  assert.match(css, /\.lr-imp-textbook-card \{ grid-template-columns: minmax\(0, 1fr\) 72px/);
  assert.match(css, /\.lr-imp-textbook-card \{[^}]*overflow: hidden/);
  assert.match(css, /\.lr-imp-textbook-card > img \{[^}]*margin-right: calc\(-1 \* var\(--imp-card-padding\)\);[^}]*margin-bottom: calc\(-1 \* var\(--imp-card-padding\)\);[^}]*object-position: right bottom/);
});
