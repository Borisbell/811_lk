import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { trainingForecast, trainingVariantCount, trainingVariantKey } from '../src/components/lectarium/imported/egePrepModel.ts';

const key = '10-ЕГЭ-Базовая математика-0';
const filters = { grade: '10', exam: 'ЕГЭ', subject: 'Базовая математика' };
const forecast = (progress, selected = filters) => trainingForecast({ ...selected, progress }, 3);
test('demo forecast has all three statuses, including a zero-score completed attempt', () => {
  assert.deepEqual(forecast({}), { grade: 3, score: 67, started: 0, next: 0, status: 'medium' });
  assert.deepEqual(forecast({ [key]: 0 }), { grade: 2, score: 0, started: 1, next: 1, status: 'bad' });
  assert.equal(forecast({ [key]: 2 }).score, 67);
  assert.equal(forecast({ [key]: 3 }).score, 100);
  assert.equal(forecast({ [key]: 1 }).status, 'medium');
  assert.equal(forecast({ [key]: 2 }).grade, 4);
  assert.equal(forecast({ [key]: 3 }).grade, 5);
  assert.equal(forecast({ [key]: 30 }).grade, 5);
});
test('tracks and grades cannot change one another’s forecast or stored progress', () => {
  const progress = { [key]: 3, '10-ЕГЭ-Математика-0': 100 };
  const snapshot = JSON.stringify(progress);
  assert.equal(forecast(progress, { ...filters, subject: 'Профильная математика' }).started, 0);
  assert.equal(forecast(progress, { ...filters, grade: '11' }).started, 0);
  assert.equal(forecast(progress, { ...filters, exam: 'ОГЭ' }).started, 0);
  assert.equal(JSON.stringify(progress), snapshot);
});

test('recommendations use the displayed variant count and the existing shared progress keys', () => {
  assert.equal(trainingVariantKey(filters, 0), key);
  assert.equal(trainingVariantCount('ЕГЭ'), 11);
  assert.equal(trainingVariantCount('ОГЭ'), 8);
  for (const exam of ['ЕГЭ', 'ОГЭ']) {
    const selected = { ...filters, exam };
    const count = trainingVariantCount(exam);
    const progress = Object.fromEntries(Array.from({ length: count - 1 }, (_, i) => [trainingVariantKey(selected, i), 3]));
    const snapshot = JSON.stringify(progress);
    assert.equal(forecast(progress, selected).next, count - 1);
    assert.equal(forecast(progress, selected).started, count - 1);
    assert.equal(JSON.stringify(progress), snapshot);
    progress[trainingVariantKey(selected, count - 1)] = 0;
    assert.equal(forecast(progress, selected).next, 0);
    assert.equal(forecast(progress, selected).started, count);
  }
});

test('one trainer section has shared filters before the summary and every variant remains visible', () => {
  const source = readFileSync(new URL('../src/components/lectarium/imported/TrainingScreen.tsx', import.meta.url), 'utf8');
  const summary = readFileSync(new URL('../src/components/lectarium/imported/EgePrepBlock.tsx', import.meta.url), 'utf8');
  const section = source.slice(source.indexOf('id="training-practice"'), source.indexOf('id="training-games" aria-labelledby'));
  const filterIndex = section.indexOf('aria-label="Фильтры тренажёров"');
  const summaryIndex = section.indexOf('<EgePrepBlock state={state} stage={catalogStage} onStart={startTrainingVariant} />');
  const gridIndex = section.indexOf('data-testid="grid-variants"');
  assert.ok(filterIndex > 0 && filterIndex < summaryIndex && summaryIndex < gridIndex);
  assert.doesNotMatch(source, /training-statistics|kind: 'stats'|variantsExpanded|show-all-variants/);
  assert.match(section, /Array\.from\(\{ length: variantCount \}/);
  assert.match(section, /onClick=\{\(\) => startTrainingVariant\(i\)\}/);
  assert.match(source, /const variantCount = trainingVariantCount\(state.exam\);/);
  assert.match(source, /trainingVariantKey\(state, i\)/);
  assert.doesNotMatch(summary, /useState|<Chip|<h2|lr-ege-switch/);
  assert.match(summary, /trainingForecast\(state, total\)/);
  assert.match(summary, /onClick=\{\(\) => onStart\(f.next\)\}/);
});
test('supplied PNG illustrations are copied byte-for-byte', () => {
  const files = [
    ['Status=bad,_Color=red_1793886480086.png', 'forecast-status-bad.png'],
    ['Status=good,_Color=green_1793886480087.png', 'forecast-status-good.png'],
    ['Status=medium,_Color=yellow_1793886480087.png', 'forecast-status-medium.png'],
    ['Status=medium,_Color=yellow_1793888325455.png', 'forecast-status-medium.png'],
  ];
  const hash = (url) => createHash('sha256').update(readFileSync(url)).digest('hex');
  for (const [source, dest] of files) {
    assert.equal(hash(new URL(`../../../attached_assets/${source}`, import.meta.url)),
      hash(new URL(`../public/images/practice/${dest}`, import.meta.url)), dest);
  }
});

test('forecast labels and metadata use requested kit typography and semantic colors', () => {
  const css = readFileSync(new URL('../src/components/lectarium/imported/ege-prep.css', import.meta.url), 'utf8');
  for (const selector of ['lr-ege-eyebrow', 'lr-ege-forecast-label']) {
    const rule = css.match(new RegExp(`\\.${selector} \\{([^}]+)\\}`))?.[1];
    assert.ok(rule);
    assert.match(rule, /font: var\(--imp-font-small-bold\);/);
    assert.match(rule, /color: var\(--content-secondary\);/);
  }
  assert.match(css, /\.lr-ege-meta \{ font: var\(--imp-font-small\);/);
  assert.match(css, /\.lr-ege-forecast-info > span \{ font: var\(--imp-font-small\); color: var\(--content-secondary\); grid-area: caption; \}/);
  assert.doesNotMatch(css, /#[\da-f]{3,8}\b|\brgba?\(/i);
});

test('next-step text gaps are larger and override the scoped paragraph margin reset', () => {
  const css = readFileSync(new URL('../src/components/lectarium/imported/ege-prep.css', import.meta.url), 'utf8');
  assert.match(css, /\.lr-ege-next \.lr-ege-eyebrow \{[^}]*margin-bottom: var\(--imp-s-16\);/);
  assert.match(css, /\.lr-ege-next \.lr-ege-meta \{[^}]*margin-top: var\(--imp-s-8\);/);
});

test('recommendation and forecast share one full-width surface, with only the requested yellow edge graphic', () => {
  const css = readFileSync(new URL('../src/components/lectarium/imported/ege-prep.css', import.meta.url), 'utf8');
  const source = readFileSync(new URL('../src/components/lectarium/imported/EgePrepBlock.tsx', import.meta.url), 'utf8');
  const purchased = source.slice(source.indexOf('const total = quizQuestions(state.subject).length;'));
  assert.equal((purchased.match(/<Surface /g) || []).length, 1);
  assert.match(source, /<div className="lr-ege-forecast"/);
  assert.match(source, /'Прогноз балла' : 'Прогноз оценки'/);
  assert.match(source, /lr-ege-label-tail">\{state.exam\}/);
  assert.equal((purchased.match(/<img /g) || []).length, 1);
  assert.match(source, /practiceAsset\('forecast-status-medium.png'\)/);
  assert.doesNotMatch(source, /ege-next-step|backgroundColor|Демо-значение/);
  assert.doesNotMatch(css, /lr-ege-art|lr-ege-row/);
  assert.match(css, /grid-template-areas: "info forecast" "cta forecast"/);
  assert.match(css, /@media \(max-width: 900px\) \{[\s\S]*grid-template-areas: "info" "forecast" "cta"/);
  assert.match(css, /grid-template-areas: "grade label" "grade caption"/);
  assert.match(css, /\.lr-ege-label-tail \{ white-space: nowrap; \}/);
  assert.match(source, /const forecastAttempts = Math.max\(1, f.started\);/);
  assert.match(source, /<span>По \{forecastAttempts\} \{plural\(forecastAttempts\)\}<\/span>/);
});

test('forecast has a rounded kit-purple panel and flush right decoration without changing its text or ordering', () => {
  const root = new URL('../src/components/lectarium/imported/', import.meta.url);
  const css = readFileSync(new URL('ege-prep.css', root), 'utf8');
  const source = readFileSync(new URL('EgePrepBlock.tsx', root), 'utf8');
  const panel = css.match(/\.lr-ege-forecast \{([^}]+)\}/)?.[1];
  assert.ok(panel);
  for (const declaration of [
    'background: var(--button-primary-background)',
    'border-radius: var(--imp-radius-inset)',
    'padding: var(--imp-card-padding)',
    'overflow: hidden',
    '--content-primary: var(--button-primary-content)',
    '--content-secondary: var(--button-primary-content)',
  ]) assert.ok(panel.includes(declaration));
  assert.match(css, /\.lr-ege-status \{ position: absolute; top: 0; right: 0; height: 100%;/);
  assert.doesNotMatch(panel, /border-left/);
  assert.match(source, /text-ege-forecast">\{state.exam === 'ЕГЭ' \? f.score : f.grade\}[\s\S]*?'Прогноз балла' : 'Прогноз оценки'[\s\S]*?Как считается прогноз[\s\S]*?По \{forecastAttempts\} \{plural\(forecastAttempts\)\}/);
  assert.match(source, /<ImpButton variant="brand" text="Продолжить"/);
});

test('exam preparation follows the shared purchase preview without clearing progress or hiding variants', () => {
  const root = new URL('../src/components/lectarium/', import.meta.url);
  const source = readFileSync(new URL('imported/EgePrepBlock.tsx', root), 'utf8');
  const training = readFileSync(new URL('imported/TrainingScreen.tsx', root), 'utf8');
  assert.match(training, /const catalogStage = parseCatalogStage\(useSearch\(\)\);/);
  assert.match(training, /<EgePrepBlock state=\{state\} stage=\{catalogStage\} onStart=\{startTrainingVariant\}/);
  const before = source.slice(source.indexOf("if (stage === 'before')"), source.indexOf('const total = quizQuestions'));
  assert.match(before, /Первый шаг/);
  assert.match(before, /База в порядке\? Проверь готовность к экзамену/);
  assert.match(before, /variant="brand" text="Узнать свою оценку"/);
  assert.match(before, /onClick=\{\(\) => onStart\(0\)\}/);
  assert.doesNotMatch(before, /<br|first-art|exam-first-step/);
  assert.match(before, /className="lr-ege-zero-art" src=\{practiceAsset\('exam-zero-state.png\?v=2'\)\} width=\{1222\} height=\{412\} alt="" aria-hidden="true"/);
  assert.equal(
    createHash('sha256').update(readFileSync(new URL('../../../attached_assets/zero_state_trainings_1794223617933.png', import.meta.url))).digest('hex'),
    createHash('sha256').update(readFileSync(new URL('../public/images/practice/exam-zero-state.png', import.meta.url))).digest('hex'),
  );
  assert.doesNotMatch(before, /forecast|trainingForecast|update\(/);
  assert.match(source, /onClick=\{\(\) => onStart\(f.next\)\}/);
  assert.match(training, /const startTrainingVariant = \(index: number\) => startQuiz\(/);
  assert.match(training, /Array\.from\(\{ length: variantCount \}/);
});

test('before-purchase card shares typography, padding and coral CTA while keeping its new illustration in a separate right-hand grid cell', () => {
  const root = new URL('../src/components/lectarium/imported/', import.meta.url);
  const source = readFileSync(new URL('EgePrepBlock.tsx', root), 'utf8');
  const css = readFileSync(new URL('ege-prep.css', root), 'utf8');
  const before = source.slice(source.indexOf("if (stage === 'before')"), source.indexOf('const total = quizQuestions'));
  assert.match(before, /className="lr-ege-next lr-ege-before"/);
  for (const sharedClass of ['lr-ege-next-info', 'lr-ege-eyebrow', 'lr-ege-title', 'lr-ege-cta']) {
    assert.ok(before.includes(`className="${sharedClass}"`));
  }
  assert.equal((source.match(/<ImpButton variant="brand"/g) || []).length, 2);
  assert.match(css, /\.lr-ege-next\.lr-ege-before \{ grid-template-areas: "info art" "cta art";/);
  assert.match(css, /@media \(max-width: 600px\) \{[\s\S]*grid-template-areas: "info" "cta" "art"/);
  assert.match(css, /\.lr-ege-zero-art \{ grid-area: art;[^}]*object-fit: contain; pointer-events: none;/);
  assert.doesNotMatch(css, /lr-ege-first-art|\.lr-ege-before \.lr-ege-next-info|\.lr-ege-before \.lr-ege-cta/);
  assert.match(css, /\.lr-ege-next \{[^}]*padding: var\(--imp-card-padding\);/);
  assert.match(css, /\.lr-ege-cta \{[^}]*width: calc\(var\(--spacing\) \* 60\); max-width: 100%;/);
});

test('learning cards have no decorative borders while keyboard focus remains visible', () => {
  const css = readFileSync(new URL('../src/components/lectarium/imported/ege-prep.css', import.meta.url), 'utf8');
  const imported = readFileSync(new URL('../src/components/lectarium/imported/imported.css', import.meta.url), 'utf8');
  assert.match(css, /\.lr-ege-next \{[^}]*border: 0;/);
  for (const selector of ['lr-imp-homework-card']) {
    assert.match(imported, new RegExp(`\\.${selector} \\{[^}]*border: 0;`));
  }
  assert.match(imported, /:focus-visible \{ outline: 3px solid/);
});

test('one conditional homework action is inside the card without legacy layout or duplicate archive access', () => {
  const source = readFileSync(new URL('../src/components/lectarium/imported/TrainingScreen.tsx', import.meta.url), 'utf8');
  assert.match(source, /homework\.action && <div className="lr-imp-homework-actions">/);
  assert.doesNotMatch(source, /button-homework-all/);
  assert.doesNotMatch(source, /!isNew|lr-imp-homework-all|button-homework-list-solve/);
  assert.doesNotMatch(source, /kind: 'homework-list'/);
  assert.match(source, /onClick=\{\(\) => onNavigate\('\/practice\/homework'\)\}/);
  const css = readFileSync(new URL('../src/components/lectarium/imported/imported.css', import.meta.url), 'utf8');
  assert.match(css, /\.lr-imp-homework-all \{ display: block; width: fit-content; margin-top: var\(--imp-s-8\); \}/);
  assert.match(css, /\.lr-imported \.lr-imp-homework-all > button \{ padding-inline: 0; \}/);
  assert.doesNotMatch(css, /\.lr-imp-homework-all:hover/);
  const adapter = readFileSync(new URL('../src/components/lectarium/imported/ImportedModal.tsx', import.meta.url), 'utf8');
  assert.match(adapter, /'aria-haspopup': hasPopup/);
});
