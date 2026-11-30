import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (name) => readFileSync(new URL(`../src/components/lectarium/imported/${name}`, import.meta.url), 'utf8');
const css = read('imported.css');
const training = read('TrainingScreen.tsx');
const modal = read('ImportedModal.tsx');

test('the second section is named Trainers across shared navigation and both comparison views', () => {
  const shell = read('../AppShell.tsx');
  assert.match(shell, /practiceLabel = 'Тренажёры'/);
  assert.match(shell, /id: 'practice' as const, label: practiceLabel, path: '\/practice'/);
  assert.match(training, /useDocumentTitle\('Тренажёры — Учи\.ру'\)/);
  assert.match(training, /data-testid="text-training-title">Тренажёры<\/h1>/);
  assert.match(training, /id="h-training-practice">Подготовка к экзаменам<\/h2>/);
  assert.doesNotMatch(training, /useTrainingVersion|data-training-version|group-training-version|is-current|currentGames/);
  assert.doesNotMatch(shell + training, /Мо[её] обучение/);
});

test('homework card uses equal content gaps and fills its padded width without a fixed content basis', () => {
  assert.match(css, /\.lr-imp-homework-card \{ padding: var\(--imp-card-padding\);[^}]*gap: var\(--layout-card-gap\); \}/);
  assert.match(css, /\.lr-imp-homework-info \{[^}]*gap: var\(--layout-card-gap\); flex: 1; min-width: 0; \}/);
  assert.match(css, /\.lr-imp-training\.is-new \.lr-imp-homework-info \{ display: grid; grid-template-columns: minmax\(0, 1fr\); align-items: center; row-gap: var\(--imp-s-12\); \}/);
  assert.match(css, /\.lr-imp-training\.is-new \.lr-imp-homework-card \{[^}]*width: min\(100%, calc\(\(var\(--layout-content-width\) - var\(--layout-card-gap\)\) \/ 2\)\)/);
  assert.doesNotMatch(css, /\.lr-imp-homework-(?:info|card) \{[^}]* gap: var\(--imp-s/);
  assert.match(css, /\.lr-imp-homework-image \{ width: 80px; height: 80px; \}/);
  assert.match(css, /\.lr-imp-homework-all \{[^}]*margin-top: var\(--imp-s-8\);/);
  assert.match(css, /\.lr-imported \.lr-imp-homework-all > button \{ padding-inline: 0; \}/);
});

test('default My Learning omits secondary navigation and groups the reference heading and kit actions beside intact artwork', () => {
  assert.doesNotMatch(training, /lr-imp-anchor-shell|nav-training-sections|!isNew/);
  assert.match(css, /\.lr-imp-training \{ --imp-anchor-h: 0px; \}/);
  assert.match(training, /<div className="lr-imp-homework-copy">\s*<h2 className="lr-imp-h2" id="h-training-teacher">Задания от учителя<\/h2>/);
  assert.match(css, /\.lr \.lr-imp-training\.is-new \.lr-imp-homework-info h2 \{ margin: 0; font: var\(--imp-font-heading\); font-family: var\(--h2-bold-font-family\), sans-serif !important; letter-spacing: 0; color: var\(--content-primary\); \}/);
  assert.doesNotMatch(css, /\.lr-imp-homework-info h[23] \{[^}]*font: var\(--imp-font-heading-s\)/);
  assert.match(css, /\.lr-imp-homework-actions \{ display: flex; align-items: center; width: 180px; max-width: 100%; \}/);
  assert.match(css, /\.lr-imp-training\.is-new \.lr-imp-homework-image img \{[^}]*object-fit: contain;/);
  for (const width of [96, 80]) {
    assert.match(css, new RegExp(`\\.lr-imp-training\\.is-new \\.lr-imp-homework-card \\{[^}]*grid-template-columns: ${width}px minmax\\(0, 1fr\\);`));
  }
  assert.match(css, /\.lr-imp-training\.is-new \.lr-imp-homework-info \{ display: contents; \}/);
  assert.match(css, /\.lr-imp-homework-actions \{ grid-column: 1 \/ -1; grid-row: 2; width: 100%; \}/);
  assert.match(training, /<ImpButton variant=\{homework\.pending \? 'brand' : 'secondary'\} size="medium" fullWidth text=\{homework\.action\}/);
  assert.doesNotMatch(training, /text="Все задания"|button-homework-all/);
  assert.match(css, /\.lr-imp-training\.is-new \.lr-imp-homework-card \{[^}]*column-gap: var\(--imp-s-40\);/);
  assert.match(css, /\.lr-imp-training\.is-new \.lr-imp-homework-card \{ grid-template-columns: 80px minmax\(0, 1fr\); column-gap: var\(--imp-s-24\); \}/);
});

test('header and remaining in-page navigation share increased responsive item gaps', () => {
  const shared = readFileSync(new URL('../src/components/lectarium/lectarium-redesign.css', import.meta.url), 'utf8');
  assert.match(shared, /--layout-nav-gap: calc\(var\(--spacing\) \* 4\);/);
  assert.match(shared, /@media \(max-width: 800px\) \{\s*\.lr \{ --layout-nav-gap: calc\(var\(--spacing\) \* 2\); \}/);
  assert.match(shared, /\.lr-top-nav \{[^}]*gap: var\(--layout-nav-gap\);/);
  assert.doesNotMatch(css, /\.lr-imp-section-nav/);
  assert.doesNotMatch(shared, /\.lr-top-nav \{[^}]*gap: \d/);
  assert.doesNotMatch(css, /\.lr-imp-section-nav \{[^}]*gap: var\(--imp-s/);
});

test('olympiad metadata matches default catalog typography, secondary color and spacing', () => {
  const olympiads = read('OlympiadScreen.tsx');
  const catalog = readFileSync(new URL('../src/components/lectarium/catalog-grid.css', import.meta.url), 'utf8');
  assert.match(catalog, /\.lr-catalog-facts \{[^}]*gap: 10px;[^}]*margin: 0 0 24px;[^}]*color: var\(--content-secondary\)/);
  assert.match(catalog, /\.lr-catalog--grid \.lr-catalog-facts \{[^}]*font-size: var\(--body-small-regular-font-size\); line-height: var\(--body-small-regular-line-height\)/);
  assert.match(css, /\.lr-imp-olympiad-meta \{[^}]*gap: calc\(var\(--spacing\) \* 2.5\);[^}]*margin: 0 0 var\(--imp-s-24\);[^}]*font: var\(--imp-font-small\); color: var\(--content-secondary\)/);
  assert.match(css, /\.lr-imp-olympiad-info \.lr-imp-card-title \{ margin-bottom: var\(--imp-s-12\); \}/);
  assert.match(css, /\.lr-imp-olympiad-meta li > svg \{ flex: 0 0 20px; margin-top: calc\(var\(--spacing\) \* .5\); color: var\(--content-secondary\); \}/);
  assert.match(olympiads, /<ul className="lr-imp-olympiad-meta" aria-label="Об олимпиаде">/);
  assert.match(olympiads, /<CalendarDays size=\{20\}/);
  assert.match(olympiads, /<BadgeCheck size=\{20\}/);
  assert.doesNotMatch(olympiads, /lr-imp-tag|lr-imp-calendar-slot/);
});

test('developing games fill the common container and share the variants grid at every breakpoint', () => {
  assert.doesNotMatch(css, /\.lr-imp-training\.is-new \.lr-imp-games-grid \{[^}]*max-width:/);
  assert.match(css, /\.lr-imp-variants-grid, \.lr-imp-games-grid \{ display: grid; grid-template-columns: repeat\(4, minmax\(0, 1fr\)\); gap: var\(--layout-card-gap\); \}/);
  for (const columns of [3, 2]) {
    for (const grid of ['variants', 'games']) {
      assert.ok(css.includes(`.lr-imp-${grid}-grid { grid-template-columns: repeat(${columns}, minmax(0, 1fr)); }`));
    }
  }
});

test('new developing games use only the shared title-and-illustration template, without legacy extras', () => {
  const data = read('trainingData.ts');
  const games = data.slice(data.indexOf('export const newGames:'), data.indexOf('export const olympiads'));
  assert.match(games, /SCHOOL_PRODUCTS\.map/);
  assert.doesNotMatch(games, /sprite:|game-programming|game-magic-math/);
  assert.match(training, /className="lr-imp-game-card is-compare"/);
  assert.match(training, /<h3>\{g.title \?\? g.name\}<\/h3>/);
  assert.doesNotMatch(training, /currentGames|button-show-games|button-game-promo|PromoArt/);
});

test('imported sections share semantic palette and heading roles, not a second literal palette', () => {
  const styles = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(styles, /#[\da-f]{3,8}\b|\brgba?\(/i);
  for (const token of ['--content-primary', '--content-secondary', '--background-surface', '--button-brand-background', '--design-oceanic-h1-size', '--spacing']) {
    assert.ok(styles.includes(`var(${token})`), token);
  }
  assert.doesNotMatch(styles, /(?:^|})\s*(?:body|html|:root|\.dark)\s*[{,]/);
});

test('training uses actual kit filters, surfaces and progress without overriding kit root geometry', () => {
  assert.match(training, /import \{[^}]*Chip[^}]*ProgressBar[^}]*Surface[^}]*\} from '@uchi\/ui-kit'/);
  for (const component of ['Chip', 'ProgressBar', 'Surface']) assert.ok(training.includes(`<${component}`), component);
  assert.doesNotMatch(training, /<ProgressBar[^>]*className=/);
  assert.match(training, /aria-valuemax=\{300\}/);
  assert.match(css, /\.lr-imp-progress > div \{ background: var\(--progress-track\); \}/);
});

test('button adapter retains kit controls, native semantics and focus restoration', () => {
  assert.match(modal, /import \{ ButtonLarge, ButtonMedium \} from '@uchi\/ui-kit'/);
  assert.match(modal, /const Kit = size === 'medium' \? ButtonMedium : ButtonLarge/);
  assert.doesNotMatch(modal, /<Kit[^>]*className=/);
  assert.match(modal, /button\.type = type/);
  for (const attribute of ['aria-expanded', 'aria-controls', 'aria-label']) assert.ok(modal.includes(`'${attribute}'`), attribute);
  assert.match(modal, /disabled=\{disabled\}/);
  assert.match(modal, /onCloseAutoFocus=/);
  assert.match(modal, /trigger\.focus\(\{ preventScroll: true \}\)/);
});

test('olympiad headings do not skip from the page title to h3', () => {
  const olympiads = read('OlympiadScreen.tsx');
  assert.match(olympiads, /<h1\b/);
  assert.match(olympiads, /<h2\b/);
  assert.doesNotMatch(olympiads, /<h3\b/);
});

test('variant actions use kit ButtonSmall within a noninteractive card', () => {
  const button = read('VariantButton.tsx');
  assert.match(button, /import \{ ButtonSmall \} from '@uchi\/ui-kit'/);
  assert.match(button, /<ButtonSmall text="" type="Secondary"/);
  assert.doesNotMatch(button, /<ButtonSmall[^>]*className=/);
  assert.match(button, /button\.setAttribute\('aria-label'/);
  assert.match(training, /<article key=\{i\} className="lr-imp-variant"/);
  assert.match(training, /<VariantButton/);
  assert.doesNotMatch(training, /<button[^>]*className="lr-imp-variant"/);
  assert.match(css, /\.lr-imp-variant-open button \{ width: 32px; min-width: 32px; height: 32px; padding: 0; gap: 0;/);
});

test('card gaps match the catalog without viewport-specific overrides', () => {
  const catalog = readFileSync(new URL('../src/components/lectarium/catalog-grid.css', import.meta.url), 'utf8');
  assert.match(catalog, /\.lr-catalog--grid \{[^}]*gap: var\(--layout-card-gap\)/);
  for (const selector of ['lr-imp-variants-grid', 'lr-imp-games-grid', 'lr-imp-olympiads-grid']) {
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, selectors]) => selectors.includes(`.${selector}`));
    const gaps = rules.flatMap(([, , declarations]) => [...declarations.matchAll(/(?:^|;)\s*(?:gap|row-gap|column-gap):\s*([^;]+)/g)].map(([, value]) => value.trim()));
    assert.ok(gaps.length > 0, selector);
    assert.ok(gaps.every((value) => value === 'var(--layout-card-gap)'), `${selector}: ${gaps.join(', ')}`);
  }
});

test('page widths and gutters share the catalog layout without imported inset containers', () => {
  const shared = readFileSync(new URL('../src/components/lectarium/lectarium-redesign.css', import.meta.url), 'utf8');
  assert.match(shared, /--lr-content-width: var\(--layout-content-width\)/);
  assert.match(shared, /--lr-page-gutter: var\(--layout-page-gutter\)/);
  assert.doesNotMatch(shared, /--lr-content-width: 1060px/);
  assert.match(css, /\.lr-imp-page \{[^}]*max-width: var\(--layout-content-width\)/);
  assert.doesNotMatch(css, /\.lr-imp-page \{[^}]*margin-(?:left|right):/);
  assert.match(css, /\.lr-imp-training\.is-new \.lr-imp-training-panel \{ margin-inline: 0; padding: 0;/);
  assert.doesNotMatch(css, /repeat\(4, 248px\)/);
});

test('page headings use catalog top spacing without stacked imported padding', () => {
  const shared = readFileSync(new URL('../src/components/lectarium/lectarium-redesign.css', import.meta.url), 'utf8');
  assert.match(shared, /\.lr-main \{[^}]*padding: var\(--layout-page-top\)/);
  assert.doesNotMatch(shared, /\.lr-main \{[^}]*padding(?:-block|-top)?: (?:clamp|30px|24px)/);
  for (const selector of ['training', 'olympiads', 'profile']) {
    const rules = [...css.matchAll(new RegExp(`\\.lr-imp-${selector}-page \\{([^}]+)\\}`, 'g'))];
    assert.ok(rules.length > 0);
    for (const [, declarations] of rules) {
      assert.doesNotMatch(declarations, /padding-top:/);
      if (/padding:/.test(declarations)) assert.match(declarations, /padding: 0 0 /);
    }
  }
});

test('default My Learning title-to-card spacing matches Olympiads without shrinking subsequent section gaps', () => {
  assert.match(css, /--imp-title-gap: var\(--imp-s-32\);/);
  assert.match(css, /--imp-title-gap: var\(--imp-s-24\);/);
  assert.match(css, /\.lr-imp-olympiads-page \.lr-imp-h1 \{ margin-bottom: var\(--imp-s-32\); \}/);
  assert.match(css, /\.lr-imp-olympiads-page \.lr-imp-h1 \{ margin-bottom: var\(--imp-s-24\); \}/);
  assert.match(css, /\.lr-imp-training\.is-new \.lr-imp-training-intro \{ margin-bottom: calc\(var\(--imp-title-gap\) - var\(--imp-section-gap\)\); \}/);
  assert.match(css, /\.lr-imp-training\.is-new \.lr-imp-training-intro \{ margin-bottom: calc\(var\(--imp-title-gap\) - var\(--imp-s-32\)\); \}/);
  assert.match(css, /\.lr-imp-training-page \{[^}]*gap: var\(--imp-section-gap\); \}/);
});

test('section headings use larger Oceanic roles while Olympiad titles share the catalog card role', () => {
  assert.match(css, /:is\(\.lr-imp-training, \.lr-imp-olympiads\) \.lr-imp-h1 \{ font: var\(--imp-font-oceanic-h2\); \}/);
  assert.match(css, /\.lr-imported\.lr-imp-training \.lr-imp-h2 \{ font: var\(--imp-font-oceanic-h3\); \}/);
  assert.match(css, /\.lr-imported\.lr-imp-olympiads \.lr-imp-card-title \{ font: var\(--design-font-card-title\); letter-spacing: var\(--design-oceanic-letter-spacing\); \}/);
  assert.match(training, /<h1 className="lr-imp-h1"/);
  assert.match(training, /<h2 className="lr-imp-h2"/);
});

test('night learning pages have more heading space and compact sections, not larger card gaps', () => {
  assert.match(css, /\.lr-shell-imported\.lr-imp-bg-night \.lr-main \{ padding-top: calc\(var\(--layout-page-top\) \* 2\); \}/);
  assert.match(css, /--imp-section-gap: var\(--imp-s-56\);/);
  assert.match(css, /\.lr-imp-training-page \{ padding-bottom:[^}]*gap: var\(--imp-s-32\);/);
  const headingGaps = [...css.matchAll(/\.lr-imp-olympiads-page \.lr-imp-h1 \{ margin-bottom: var\(([^)]+)\); \}/g)].map(([, token]) => token);
  assert.deepEqual(headingGaps, ['--imp-s-32', '--imp-s-24']);
});

test('all learning subheadings and filters share the card gap', () => {
  assert.match(css, /\.lr-imp-training-panel \.lr-imp-h2 \{ margin-bottom: var\(--layout-card-gap\); \}/);
  assert.match(css, /\.lr-imp-filters \{[^}]*margin-bottom: var\(--layout-card-gap\);/);
});

test('catalog filter-to-card spacing equals the card gap without added hero margin', () => {
  const catalog = readFileSync(new URL('../src/components/lectarium/catalog-grid.css', import.meta.url), 'utf8');
  assert.match(catalog, /\.lr-catalog-grid-body \{ margin-top: var\(--layout-card-gap\); \}/);
  assert.match(catalog, /\.lr-catalog-shell \.lr-catalog-hero--stage \{ margin-bottom: 0; \}/);
  assert.doesNotMatch(catalog, /\.lr-catalog-hero--stage \+ \.lr-catalog-grid-body \{ margin-top: 8px; \}/);
});

test('subject tiles, textbook and variants share the same complete kit heading role', () => {
  assert.match(css, /h3\.lr-imp-card-heading,[^{]*\.lr-imp-game-card\.is-compare h3 \{ font: var\(--imp-font-heading\); font-family: var\(--h2-bold-font-family\), sans-serif !important; letter-spacing: 0; \}/);
  assert.match(css, /\.lr \.lr-imported \.lr-imp-textbook-copy h2 \{ font: var\(--imp-font-heading\); font-family: var\(--h2-bold-font-family\), sans-serif !important; letter-spacing: 0; \}/);
  assert.doesNotMatch(css, /\.lr-imp-game-card\.is-compare h3 \{[^}]*font: var\(--imp-font-oceanic/);
  assert.doesNotMatch(css, /14\.516cqw/);
  assert.match(css, /@media \(max-width: 600px\) \{\s*\.lr-imp-training\.is-new \.lr-imp-games-grid \{ grid-template-columns: minmax\(0, 1fr\); \}/);
});

test('editable game tile headings use identical top and left kit spacing', () => {
  assert.match(css, /\.lr \.lr-imported \.lr-imp-game-card\.is-compare h3 \{[^}]*left: var\(--imp-card-padding\); top: var\(--imp-card-padding\); width: calc\(100% - 2 \* var\(--imp-card-padding\)\);/);
  assert.match(css, /--imp-card-padding: var\(--imp-s-24\);/);
});
