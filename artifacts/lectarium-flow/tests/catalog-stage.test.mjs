import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { catalogStageHref, newUserPreviewHref, parseCatalogStage, parseCatalogPreviewCount, previewOwnedIds, withCatalogPreview, catalogOwnedCourseIds } from '../src/components/lectarium/catalogStageState.ts';
import { catalogCourses, filterCatalogCourses } from '../src/components/lectarium/catalogCourses.ts';

test('new user tab uses empty fixtures and survives navigation without losing query or hash', () => {
  assert.equal(parseCatalogStage('?catalogStage=new'), 'before');
  assert.equal(newUserPreviewHref('?catalogStage=purchased&subject=math', '/practice#exam'),
    '/practice?catalogStage=new&subject=math#exam');
  assert.equal(withCatalogPreview('/profile#purchases', '?catalogStage=new'),
    '/profile?catalogStage=new#purchases');
  assert.equal(catalogStageHref('?catalogStage=new', 'before', '/practice'), '/practice');
  assert.equal(catalogStageHref('?catalogStage=new', 'purchased', '/practice'), '/practice?catalogStage=purchased');
  const root = new URL('../src/components/lectarium/', import.meta.url);
  const shell = readFileSync(new URL('AppShell.tsx', root), 'utf8');
  assert.match(shell, /onNewUser=\{\(\) => \{[\s\S]*?setLocation\(newUserPreviewHref/);
  assert.doesNotMatch(shell, /requestOnboardingReplay/);
  assert.match(readFileSync(new URL('CatalogPurchaseStates.tsx', root), 'utf8'), /Новый пользователь/);
});

test('owned courses come first and other offers exclude exact owned IDs without hiding other exam tracks', () => {
  const saved = Object.freeze([Object.freeze({ subject: 'Русский язык' }), Object.freeze({ subject: 'Математика' })]);
  assert.deepEqual(catalogOwnedCourseIds('before', 3, saved), []);
  assert.deepEqual(catalogOwnedCourseIds('purchased', 1, []), ['maths-ege']);
  assert.deepEqual(catalogOwnedCourseIds('purchased', 1, saved), ['maths-ege', 'russian-ege']);
  const ids = catalogOwnedCourseIds('purchased', 3, saved);
  assert.deepEqual(ids, [...previewOwnedIds]);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(filterCatalogCourses('ЕГЭ', [], ids).length, 4);
  assert.equal(filterCatalogCourses('ЕГЭ', [], catalogOwnedCourseIds('purchased', 1, [])).length, 6);
  assert.deepEqual(filterCatalogCourses(null, ['Математика'], ids).map(course => course.id), ['maths-oge']);
  assert.deepEqual(filterCatalogCourses('ЕГЭ', ['Математика'], ids), []);
  assert.equal(filterCatalogCourses('ОГЭ', [], ids).length, 11);
  assert.equal(filterCatalogCourses(null, [], catalogOwnedCourseIds('before', 3, saved)).length, catalogCourses.length);
  assert.deepEqual(catalogOwnedCourseIds('purchased', 1, [{ subject: 'unknown' }]), ['maths-ege']);
});

test('catalog renders owned learning access before other offers and explains filters matching only owned courses', () => {
  const root = new URL('../src/components/lectarium/', import.meta.url);
  const source = readFileSync(new URL('StudentScreens.tsx', root), 'utf8');
  const owned = readFileSync(new URL('CatalogPurchaseStates.tsx', root), 'utf8');
  assert.match(source, /const ownedCourseIds = catalogOwnedCourseIds\(stage, previewCount, purchases\)/);
  assert.match(source, /filterCatalogCourses\(exam, selected, ownedCourseIds\)/);
  assert.match(source, /<OwnedCourses count=\{previewCount\} courseIds=\{ownedCourseIds\}[\s\S]*?id="catalog-all-title" className="lr-cps-all-heading">Другие курсы/);
  assert.match(source, /Курсы по выбранным фильтрам уже есть в «Моих курсах»/);
  assert.doesNotMatch(source, /focusOwned|ownedPreview|Уже доступен — к моим курсам/);
  assert.match(owned, /<h1 id="catalog-title">Мои курсы/);
  assert.match(owned, /href=\{PARTNER_URL\} target="_blank" rel="noopener noreferrer"/);
  assert.match(owned, /Перейти к занятиям<ExternalLink/);
  assert.match(owned, /<ImpButton text="О курсе" variant="secondary"/);
});

test('catalog stage defaults safely and accepts only the requested preview modes', () => {
  for (const query of ['', '?catalogStage=before', '?catalogStage=unknown', '?catalogStage=integrated', '?catalogStage=__proto__']) assert.equal(parseCatalogStage(query), 'before');
  assert.equal(parseCatalogStage('?catalogStage=purchased'), 'purchased');
});

test('purchased preview follows profile, course links and back navigation without modifying saved purchases', () => {
  assert.equal(withCatalogPreview('/profile#purchases', '?catalogStage=purchased'), '/profile?catalogStage=purchased#purchases');
  assert.equal(withCatalogPreview('/catalog', '?catalogStage=purchased&catalogCount=1'), '/catalog?catalogStage=purchased&catalogCount=1');
  assert.equal(withCatalogPreview('/profile#personal', ''), '/profile#personal');
  const target = new URL(withCatalogPreview('/course?course=russian-ege', '?catalogStage=purchased'), 'https://example.test');
  assert.equal(target.searchParams.get('course'), 'russian-ege');
  assert.equal(target.searchParams.get('catalogStage'), 'purchased');
  const profile = readFileSync(new URL('../src/components/lectarium/imported/ImportedProfileScreen.tsx', import.meta.url), 'utf8');
  assert.match(profile, /\{showPurchases \? <PurchaseHistoryTable rows=\{trainerRows\}/);
  assert.match(profile, /<PurchaseHistoryTable rows=\{courseRows\} label="Покупки курсов" \/>/);
  assert.doesNotMatch(profile, /OwnedCourseGrid|CourseCard|Перейти к занятиям/);
  assert.match(profile, /const showPurchases = parseCatalogStage\(search\) === 'purchased'/);
  assert.match(profile, /<section[^>]+id="purchases"/);
  assert.doesNotMatch(profile, /\{showPurchases && <section/);
  assert.match(profile, /Пока покупок нет/);
  assert.match(profile, /text="Выбрать курс"[^>]+onClick=\{\(\) => onNavigate\('\/catalog'\)\}/);
  const shell = readFileSync(new URL('../src/components/lectarium/AppShell.tsx', import.meta.url), 'utf8');
  assert.match(shell, /withCatalogPreview\('\/profile', search\)/);
});

test('profile history shows compact course entries without inventing transaction dates or historical prices', () => {
  const model = readFileSync(new URL('../src/components/lectarium/profilePurchaseHistory.ts', import.meta.url), 'utf8');
  const profile = readFileSync(new URL('../src/components/lectarium/imported/ImportedProfileScreen.tsx', import.meta.url), 'utf8');
  assert.match(model, /entries\.some\(entry => entry\.subject === course\.subject\)/);
  assert.match(model, /previewOwnedIds\.slice\(0, parseCatalogPreviewCount\(search\)\)/);
  assert.match(model, /planName: getCoursePlans\(purchase\.subject\)\.find\(plan => plan\.id === purchase\.planId\)\?\.name/);
  assert.doesNotMatch(model, /localStorage|sessionStorage|recordPurchase|\.price|Date\(/);
  assert.match(profile, /planName: purchase\.planName/);
  assert.match(profile, /text="О курсе" variant="tertiary" size="medium"/);
  assert.match(profile, /infoAction: <ImpButton text="О курсе"/);
  assert.match(profile, /action: purchase\.exampleId \? renewalAction/);
  assert.match(model, /if \(!course \|\| entries\.some/);
  assert.match(model, /exampleId: example\?\.id/);
  assert.match(profile, /data-testid=\{!showPurchases \? 'empty-purchases' : undefined\}/);
  const sharedHistoryBody = profile.slice(profile.indexOf('<div id="imp-demo-billing">'), profile.indexOf('<section className="lr-imp-profile-panel" id="portfolio"'));
  assert.match(sharedHistoryBody, /<PurchaseHistoryTable rows=\{courseRows\} label="Покупки курсов" \/>/);
  assert.match(sharedHistoryBody, /<PurchaseHistoryTable rows=\{trainerRows\} label="Покупки школьных предметов" \/>/);
  assert.match(sharedHistoryBody, /id="h-course-purchases">Курсы подготовки к экзаменам<\/h3>/);
  assert.match(sharedHistoryBody, /id="h-trainer-purchases">Школьные предметы<\/h3>/);
  assert.match(sharedHistoryBody, /data-testid="button-saved-cards"/);
  assert.ok(sharedHistoryBody.indexOf('PurchaseHistoryTable') < sharedHistoryBody.indexOf('button-saved-cards'));
  const details = readFileSync(new URL('../src/components/lectarium/imported/PurchaseDetails.tsx', import.meta.url), 'utf8');
  for (const label of ['Период доступа', 'Доступ до', 'Автопродление', 'Оплачено', 'Дата оплаты']) assert.ok(details.includes(label));
  assert.match(profile, /purchase: \{ \.\.\.purchase, autoRenew: enabled \}/);
  assert.match(profile, /billingExamples\.map\(purchase =>/);
  assert.match(details, /purchase\.autoRenew === undefined \? 'Нет данных'/);
  assert.match(details, /purchase\.paidAmount === undefined \? 'Нет данных'/);
  assert.match(profile, /id="h-purchases">Покупки и сохранённые карты<\/h2>/);
  assert.doesNotMatch(profile, /История покупок и сохранённые карты|Пример из прототипа: не связан|Есть включенные автопродления|lr-imp-demo-badge|button-toggle-demo-billing/);
  const table = readFileSync(new URL('../src/components/lectarium/imported/PurchaseHistoryTable.tsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/components/lectarium/imported/profile.css', import.meta.url), 'utf8');
  assert.match(table, /<table[^>]*aria-label=\{label\} data-testid="list-purchases"/);
  assert.equal((table.match(/<th scope="col">/g) || []).length, 4);
  for (const heading of ['Покупка', 'Доступ', 'Оплата', 'Автопродление']) {
    assert.ok(table.includes(`<th scope="col">${heading}</th>`));
  }
  assert.match(table, /const \[period, end, renewal, amount, paidDate\] = purchaseDetailFields\(row\.purchase\)/);
  for (const field of ['period', 'end', 'renewal', 'amount', 'paidDate']) assert.ok(table.includes(`${field}[1]`));
  assert.match(table, /data-label="Автопродление" className="lr-imp-purchase-table-action"/);
  assert.match(table, /row\.action && <div className="lr-imp-purchase-renewal-action"/);
  assert.match(table, /row\.infoAction && <div className="lr-imp-purchase-info-action"/);
  assert.match(css, /table-layout: fixed/);
  assert.match(css, /\.lr-imp-purchase-action-col \{ width: 26%; \}/);
  assert.match(css, /@media \(max-width: 1100px\)/);
});

test('stage and count changes preserve unrelated course query keys without editing business state', () => {
  const start = '?course=biology-oge&catalogCount=3&source=shared';
  const target = catalogStageHref(start, 'purchased');
  assert.equal(parseCatalogStage(target.split('?')[1]), 'purchased');
  const params = new URL(target, 'https://example.test').searchParams;
  assert.equal(params.get('course'), 'biology-oge');
  assert.equal(params.get('source'), 'shared');
  assert.equal(parseCatalogPreviewCount(params.toString()), 3);
  const before = catalogStageHref(params.toString(), 'before');
  assert.equal(new URL(before, 'https://example.test').searchParams.has('catalogStage'), false);
  assert.equal(new URL(before, 'https://example.test').searchParams.get('course'), 'biology-oge');
});

test('global stage switching stays on every current route and preserves its query and anchor', () => {
  for (const path of ['/catalog', '/catalog-list', '/practice', '/practice/homework', '/games-pricing', '/profile', '/course', '/checkout', '/success', '/olympiad']) {
    const search = '?subject=math&plan=pro&catalogCount=1&source=shared';
    const after = new URL(catalogStageHref(search, 'purchased', `${path}#section`), 'https://example.test');
    assert.equal(after.pathname, path);
    assert.equal(after.hash, '#section');
    assert.equal(after.searchParams.get('catalogStage'), 'purchased');
    for (const [key, value] of new URLSearchParams(search)) assert.equal(after.searchParams.get(key), value);
    const before = new URL(catalogStageHref(after.search, 'before', `${path}${after.hash}`), 'https://example.test');
    assert.equal(before.pathname, path);
    assert.equal(before.hash, '#section');
    assert.equal(before.searchParams.has('catalogStage'), false);
    for (const [key, value] of new URLSearchParams(search)) assert.equal(before.searchParams.get(key), value);
    const nextPage = new URL(withCatalogPreview('/profile#portfolio', after.search), 'https://example.test');
    assert.equal(nextPage.pathname, '/profile');
    assert.equal(nextPage.hash, '#portfolio');
    assert.equal(nextPage.searchParams.get('catalogStage'), 'purchased');
    assert.equal(nextPage.searchParams.get('catalogCount'), '1');
  }
});

test('demo fixtures reference real supported EGE courses and support both collection sizes', () => {
  assert.equal(parseCatalogPreviewCount(''), 3);
  assert.equal(parseCatalogPreviewCount('?catalogCount=1'), 1);
  assert.equal(parseCatalogPreviewCount('?catalogCount=3'), 3);
  assert.equal(parseCatalogPreviewCount('?catalogCount=100'), 3);
  for (const id of previewOwnedIds) assert.equal(catalogCourses.find((course) => course.id === id)?.exam, 'ЕГЭ');
  assert.equal(previewOwnedIds.slice(0, 1).length, 1);
  assert.equal(previewOwnedIds.slice(0, 3).length, 3);
});

test('comparison is shared across pages, URL-driven and never grants or records purchases', () => {
  const root = new URL('../src/components/lectarium/', import.meta.url);
  const screen = readFileSync(new URL('StudentScreens.tsx', root), 'utf8');
  const shell = readFileSync(new URL('AppShell.tsx', root), 'utf8');
  const component = readFileSync(new URL('CatalogPurchaseStates.tsx', root), 'utf8');
  const model = readFileSync(new URL('catalogStageState.ts', root), 'utf8');
  assert.match(screen, /const stage = parseCatalogStage\(search\)/);
  assert.doesNotMatch(screen, /CatalogStageSwitcher|lr-cps-spacer/);
  assert.match(shell, /<CatalogStageSwitcher stage=\{stage\}/);
  assert.match(shell, /setLocation\(catalogStageHref\(search, next, `\$\{location\}\$\{window.location.hash\}`\), \{ replace: true \}\)/);
  assert.equal((shell.match(/<CatalogStageSwitcher /g) || []).length, 1);
  assert.match(shell, /className="lr-cps-spacer" aria-hidden="true"/);
  assert.doesNotMatch(component + model, /localStorage|sessionStorage|recordPurchase|setPurchases/);
  assert.match(component, /target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(component, /integrated|С интеграцией|ProgressBar|ProgrammeList|dialog-lesson-preview|dialog-programme|Следующий урок/);
  assert.match(component, /id: 'before', label: 'До покупки'/);
  assert.match(component, /id: 'purchased', label: 'После покупки'/);
  assert.match(component, /previewOwned\.slice\(0, count\)/);
  const css = readFileSync(new URL('catalog-purchase-states.css', root), 'utf8');
  assert.match(css, /lr-cps-owned-head \.lr-page-title h1 \{[^}]*--design-oceanic-h2-size/);
  assert.doesNotMatch(css, /lr-cps-(progress|programme|modal|player|lesson|bar)|last-child/);
  assert.doesNotMatch(component, /Пример данных|ChipGroup|onCountChange/);
  assert.doesNotMatch(css, /data-count|auto-fill|auto-fit/);
  assert.match(css, /grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
});

test('owned catalog shares functional-page spacing and typography without changing the marketing catalog', () => {
  const root = new URL('../src/components/lectarium/', import.meta.url);
  const css = readFileSync(new URL('catalog-purchase-states.css', root), 'utf8');
  const screen = readFileSync(new URL('StudentScreens.tsx', root), 'utf8');
  assert.match(screen, /stage !== 'before' \? ' lr-catalog--owned' : ''/);
  assert.match(css, /\.lr-catalog--owned \{ padding-top: var\(--layout-page-top\); \}/);
  assert.match(css, /\.lr-cps-owned-head \.lr-page-title \{ margin: 0; \}/);
  assert.match(css, /\.lr-cps-owned-head \{[^}]*margin-bottom: var\(--imp-title-gap\)/);
  assert.match(css, /\.lr-cps-owned \{ margin-bottom: var\(--imp-section-gap\)/);
  assert.match(css, /\.lr-cps-all-heading \{[^}]*--design-oceanic-h3-size/);
  assert.match(css, /\.lr-cps-card \{[^}]*padding: var\(--imp-card-padding\)/);
  assert.match(css, /@media \(max-width: 600px\) \{\s*\.lr-cps-owned \{ margin-bottom: var\(--imp-s-32\)/);
});

test('purchased course cards keep compact typography, shared geometry and secondary kit action', () => {
  const root = new URL('../src/components/lectarium/', import.meta.url);
  const css = readFileSync(new URL('catalog-purchase-states.css', root), 'utf8');
  const homeworkCss = readFileSync(new URL('imported/imported.css', root), 'utf8');
  const component = readFileSync(new URL('CatalogPurchaseStates.tsx', root), 'utf8');
  const rule = (text, selector) => text.slice(text.indexOf(selector)).split('}')[0];
  const ownedTitle = rule(css, '.lr .lr-cps-title {');
  const homeworkTitle = rule(homeworkCss, '.lr .lr-imp-training.is-new .lr-imp-homework-info h2 {');
  for (const declaration of [
    'font: var(--design-font-card-title)',
    'letter-spacing: var(--design-oceanic-letter-spacing)',
    'color: var(--content-primary)',
  ]) {
    assert.ok(ownedTitle.includes(declaration));
  }
  assert.ok(homeworkTitle.includes('font: var(--imp-font-heading)'));
  assert.ok(homeworkTitle.includes('font-family: var(--h2-bold-font-family), sans-serif !important'));
  for (const declaration of ['padding: var(--imp-card-padding)', 'border-radius: var(--imp-radius-panel)']) {
    assert.ok(rule(css, '.lr-cps-card {').includes(declaration));
    assert.ok(rule(homeworkCss, '.lr-imp-homework-card {').includes(declaration));
  }
  assert.match(css, /\.lr-cps-card \{[^}]*gap: var\(--imp-s-12\)/);
  assert.match(css, /\.lr-cps-card-head \{[^}]*gap: var\(--imp-s-40\)/);
  assert.match(css, /\.lr-cps-card-head \{ gap: var\(--imp-s-24\)/);
  assert.match(css, /\.lr-cps-actions \{[^}]*gap: var\(--layout-card-gap\)/);
  assert.match(css, /\.lr-cps-actions \{ gap: var\(--imp-s-8\)/);
  assert.match(css, /\.lr-cps-external \{[^}]*min-height: 44px; padding: 13px 16px; border-radius: 17px/);
  assert.match(component, /<ImpButton text="О курсе" variant="secondary" size="medium"/);
  assert.match(component, /Перейти к занятиям<ExternalLink/);
  assert.doesNotMatch(component, /AccessDemoControl|fixtureStatus|onSetAccess|lr-cps-status|Готовим доступ|Можно начинать обучение/);
  assert.doesNotMatch(css, /lr-cps-(?:status|badge|demo)\b/);
});
