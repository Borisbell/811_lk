import { withCatalogPreview } from './catalogStageState';

export function pageNavigationMode(parentCount: number) {
  return parentCount === 0 ? 'none' : parentCount === 1 ? 'back' : 'breadcrumbs';
}

export function parentPageHref(path: string, search: string, base: string) {
  return `${base}${withCatalogPreview(path, search).replace(/^\//, '')}`;
}
