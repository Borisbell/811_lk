import { catalogCourses } from './catalogCourses';

export type CatalogStage = 'before' | 'purchased';
export type CatalogPreviewCount = 1 | 3;
export const CATALOG_STAGE_KEY = 'catalogStage';
export const PARTNER_URL = 'https://lectarium.skillspace.ru/';
/** Presentation fixtures, not purchase records. */
export const previewOwnedIds = ['maths-ege', 'russian-ege', 'informatics-ege'] as const;

/** Presentation IDs only; neither preview fixtures nor this lookup grant access. */
export function catalogOwnedCourseIds(stage: CatalogStage, count: CatalogPreviewCount, purchases: readonly { subject: string }[]) {
  if (stage !== 'purchased') return [];
  const previewIds: readonly string[] = previewOwnedIds.slice(0, count);
  const savedSubjects = new Set(purchases.map((purchase) => purchase.subject));
  return catalogCourses
    .filter((course) => previewIds.includes(course.id) || (course.exam === 'ЕГЭ' && savedSubjects.has(course.subject)))
    .map((course) => course.id);
}

export function parseCatalogStage(search: string): CatalogStage {
  const value = new URLSearchParams(search).get(CATALOG_STAGE_KEY);
  return value === 'purchased' ? value : 'before';
}

export function parseCatalogPreviewCount(search: string): CatalogPreviewCount {
  return new URLSearchParams(search).get('catalogCount') === '1' ? 1 : 3;
}

function catalogHref(params: URLSearchParams, path: string) {
  const query = params.toString();
  const [pathname, hash] = path.split('#');
  return `${pathname}${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`;
}

/** New-user preview uses empty pre-purchase fixtures, never clears saved data. */
export function newUserPreviewHref(search: string, path: string) {
  const params = new URLSearchParams(search);
  params.set(CATALOG_STAGE_KEY, 'new');
  return catalogHref(params, path);
}

/** Change presentation on the current page, keeping its query and anchor. */
export function catalogStageHref(search: string, stage: CatalogStage, path = '/catalog') {
  const params = new URLSearchParams(search);
  if (stage === 'before') params.delete(CATALOG_STAGE_KEY); else params.set(CATALOG_STAGE_KEY, stage);
  return catalogHref(params, path);
}

/** Carry presentation context between screens without granting entitlements. */
export function withCatalogPreview(path: string, search: string) {
  const isNewUser = new URLSearchParams(search).get(CATALOG_STAGE_KEY) === 'new';
  if (parseCatalogStage(search) !== 'purchased' && !isNewUser) return path;
  const [pathname, hash] = path.split('#');
  const [route, query = ''] = pathname.split('?');
  const params = new URLSearchParams(query);
  params.set(CATALOG_STAGE_KEY, isNewUser ? 'new' : 'purchased');
  if (parseCatalogPreviewCount(search) === 1) params.set('catalogCount', '1');
  return `${route}?${params}${hash ? `#${hash}` : ''}`;
}
