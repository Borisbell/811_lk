import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { SCHOOL_PRODUCTS } from '../src/components/lectarium/schoolProducts';
import { BUNDLE, PRICING_PRODUCTS, canCheckout, selectedProducts, selectionMonthlyRub, selectionTotalKopecks, toggleProduct } from '../src/components/lectarium/gamesPricingModel';
import { quizQuestions } from '../src/components/lectarium/imported/quizData';

const titles = [
  'Алгебра', 'Русский язык', 'Английский язык', 'Новая математика', 'Учебник', 'Биология',
  'Литература', 'Химия', 'География', 'Физика', 'Обществознание', 'Программирование',
];

test('trainers, payment choices and bundle contents share the approved twelve products', () => {
  assert.deepEqual(SCHOOL_PRODUCTS.map(product => product.title), titles);
  assert.equal(new Set(SCHOOL_PRODUCTS.map(product => product.id)).size, 12);
  assert.deepEqual(PRICING_PRODUCTS.map(product => product.title), titles);
  assert.deepEqual(BUNDLE.benefits, titles);
  assert.match(BUNDLE.description, /12 учебных продуктов/);
  assert.doesNotMatch(titles.join(' '), /Успею|Планирование|Магическая|Заврики|динозавр/);
  const trainingData = readFileSync(new URL('../src/components/lectarium/imported/trainingData.ts', import.meta.url), 'utf8');
  assert.match(trainingData, /newGames: CompareGame\[\] = SCHOOL_PRODUCTS\.map/);
  assert.doesNotMatch(trainingData, /game-magic-math|game-uspeyu-vsyo|game-programming/);
  for (const product of SCHOOL_PRODUCTS) {
    assert.ok(existsSync(new URL(`../public/images/${product.artwork}`, import.meta.url)), product.artwork);
  }
  assert.doesNotMatch(trainingData, /getSubjectIconImage|artworkLayouts/);
});

test('school tiles use only the twelve full-sized uploaded illustrations anchored to the bottom-right corner', () => {
  const directory = new URL('../public/images/school-tiles/', import.meta.url);
  assert.deepEqual(readdirSync(directory).sort(), SCHOOL_PRODUCTS.map(product => product.artwork.split('/').at(-1)).sort());
  assert.equal(new Set(SCHOOL_PRODUCTS.map(product => product.artwork)).size, 12);
  for (const product of SCHOOL_PRODUCTS) {
    assert.match(product.artwork, /^school-tiles\//);
    const png = readFileSync(new URL(`../public/images/${product.artwork}`, import.meta.url));
    assert.equal(png.readUInt32BE(16), 488);
    assert.equal(png.readUInt32BE(20), 488);
  }
  const css = readFileSync(new URL('../src/components/lectarium/imported/imported.css', import.meta.url), 'utf8');
  assert.match(css, /\.lr-imp-game-card\.is-compare > img \{ right: 0; bottom: 0; width: 80%; height: 80%; object-fit: contain; object-position: right bottom;/);
  const page = readFileSync(new URL('../src/components/lectarium/imported/TrainingScreen.tsx', import.meta.url), 'utf8');
  assert.match(page, /<img src=\{g.src\} alt="" \/>/);
  assert.doesNotMatch(page, /g\.w|g\.left|g\.top/);
});

test('every new product can be selected alone or together and contributes its exact sample amount', () => {
  const all = SCHOOL_PRODUCTS.map(product => product.id);
  assert.equal(canCheckout(all), true);
  assert.equal(selectedProducts(all).length, 12);
  assert.equal(selectionMonthlyRub(all), SCHOOL_PRODUCTS.reduce((sum, product) => sum + product.monthlyRub, 0));
  for (const product of SCHOOL_PRODUCTS) {
    const selection = toggleProduct([], product.id);
    assert.equal(canCheckout(selection), true);
    assert.equal(selectionTotalKopecks(selection, 'year'), product.monthlyRub * 1200);
    assert.deepEqual(toggleProduct(selection, product.id), []);
  }
  assert.deepEqual(selectedProducts(['planning' as never]), []);
});

test('payment uses only the twelve selected subject icons, with decorative accessible markup', () => {
  const directory = new URL('../public/images/school-icons/', import.meta.url);
  assert.deepEqual(readdirSync(directory).sort(), SCHOOL_PRODUCTS.map(product => product.icon.split('/').at(-1)).sort());
  assert.equal(new Set(SCHOOL_PRODUCTS.map(product => product.icon)).size, 12);
  for (const product of PRICING_PRODUCTS) {
    const png = readFileSync(new URL(`../public/images/${product.icon}`, import.meta.url));
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.ok(png.readUInt32BE(16) >= 24);
    assert.ok(png.readUInt32BE(20) >= 24);
  }
  const page = readFileSync(new URL('../src/components/lectarium/GamesPricingScreen.tsx', import.meta.url), 'utf8');
  assert.match(page, /className="gp-product-icon" src=\{`\$\{import\.meta\.env\.BASE_URL\}images\/\$\{x\.icon\}`\}/);
  assert.match(page, /width=\{24\} height=\{24\} alt="" aria-hidden="true"/);
});

test('each subject tile opens a solvable subject-relevant trial rather than an unrelated math fallback', () => {
  const math = quizQuestions('Математика')[0].q;
  for (const product of SCHOOL_PRODUCTS) {
    const questions = quizQuestions(product.subject);
    assert.ok(questions.length);
    for (const question of questions) {
      assert.ok(question.correct >= 0 && question.correct < question.a.length);
      assert.ok(question.explain);
    }
    if (product.subject !== 'Математика') assert.notEqual(questions[0].q, math);
  }
  assert.match(quizQuestions('Программирование')[0].q, /проекте/);
});

test('payment descriptions, visible counts and bundle review are derived, not stale hardcoded contents', () => {
  const page = readFileSync(new URL('../src/components/lectarium/GamesPricingScreen.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(page, /text-bundle-description|text-products-count|учебных продуктов на выбор/);
  assert.match(page, /className="gp-bundle-price">[\s\S]*?className="gp-price"[\s\S]*?isYear && <p className="lr-imp-quiet" data-testid="text-bundle-billing-note">при оплате за год<\/p>[\s\S]*?<\/div>/);
  assert.match(page, /selOk \? `Итого за \$\{p.durationLabel\}` : 'Выберите хотя бы один предмет'/);
  assert.match(page, /review\?\.kind === 'bundle' \? BUNDLE\.benefits/);
  assert.equal((page.match(/text=\{p.purchaseLabel\} variant="brand"/g) || []).length, 2);
  assert.match(page, /text=\{selOk \? `Частями \$\{formatInstallmentPreview\(selTotal\)\}` : 'Частями'\} variant="secondary"/);
});
