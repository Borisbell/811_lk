import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { withCatalogPreview } from '../src/components/lectarium/catalogStageState';

const root = new URL('../src/components/lectarium/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');

test('the shared header opens the profile directly with the same selected navigation treatment', () => {
  const shell = read('AppShell.tsx');
  assert.match(shell, /<a data-testid="nav-profile" className=\{`lr-top-nav-item \$\{active === 'profile' \? 'active' : ''\}`\}/);
  assert.match(shell, /aria-current=\{active === 'profile' \? 'page' : undefined\}/);
  assert.match(shell, /onNavigate\('\/profile'\)/);
  assert.match(shell, /withCatalogPreview\('\/profile', search\)/);
  assert.match(shell, /event\.metaKey \|\| event\.ctrlKey \|\| event\.shiftKey \|\| event\.altKey/);
  assert.doesNotMatch(shell, /DropdownMenu|ChevronDown|profileMenuOpen|link-profile-|profileLinks|button-logout/);
  assert.equal(withCatalogPreview('/profile', 'catalogStage=purchased'), '/profile?catalogStage=purchased');
  assert.equal(withCatalogPreview('/profile', ''), '/profile');
});

test('exit stays available on the profile page without removing sections or changing demo-session behavior', () => {
  const profile = read('imported/ImportedProfileScreen.tsx');
  for (const id of ['personal', 'purchases', 'portfolio']) assert.ok(profile.includes(`id="${id}"`));
  assert.match(profile, /<ImpButton variant="tertiary" size="medium" data-testid="button-logout" onClick=\{\(\) => onNavigate\('\/logout'\)\}/);
  assert.match(profile, /<a className="lr-imp-profile-terms-link" data-testid="link-terms" href="https:\/\/static\.uchi\.ru\/files\/ultima_frontend\/math_landing\/modal\/offert\.pdf" target="_blank" rel="noreferrer">/);
  assert.match(profile, /Условия использования сервиса/);
  assert.match(profile, /showPurchases && courseRows\.length > 0[\s\S]*?Сервис предоставляется ООО "ПРЕПРЕП\.РУ"/);
  assert.doesNotMatch(profile + read('imported/profile.css') + read('imported/imported.css'), /lr-imp-terms-button/);
  assert.match(read('imported/profile.css'), /\.lr-imp-profile-footer \{ display: flex; flex-wrap: wrap;/);
  assert.doesNotMatch(read('lectarium-redesign.css'), /lr-profile-menu|lr-profile-chevron|lr-profile-trigger/);
});
