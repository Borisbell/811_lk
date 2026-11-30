import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Root, Trigger } from '@radix-ui/react-dropdown-menu';
import { Chip, ChipGroup, Checkbox } from '@uchi/ui-kit';

test('kit Chip forwards dropdown trigger attributes and supports a DOM ref', () => {
  assert.equal(Chip.$$typeof, Symbol.for('react.forward_ref'));
  const html = renderToStaticMarkup(h(Root, null,
    h(Trigger, { asChild: true },
      h(Chip, { label: 'Класс', className: 'lr-catalog-tool', 'aria-pressed': undefined }))));
  assert.match(html, /<button/);
  assert.match(html, /type="button"/);
  assert.match(html, /aria-haspopup="menu"/);
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /data-state="closed"/);
  assert.doesNotMatch(html, /aria-pressed/);
});

test('kit ChipGroup exposes selected and empty filter states accessibly', () => {
  const buttons = (selected) => renderToStaticMarkup(h(ChipGroup, {
    chips: ['ЕГЭ', 'ОГЭ'], selected,
  })).match(/<button[^>]*>/g);
  const [ege, oge] = buttons('ЕГЭ');
  assert.match(ege, /data-active="true"/);
  assert.match(ege, /aria-pressed="true"/);
  assert.match(oge, /data-active="false"/);
  assert.match(oge, /aria-pressed="false"/);
  for (const button of buttons(null)) assert.match(button, /aria-pressed="false"/);
});

test('kit Checkbox forwards menu semantics and renders a rich subject label', () => {
  assert.equal(Checkbox.$$typeof, Symbol.for('react.forward_ref'));
  const html = renderToStaticMarkup(h(Checkbox, {
    checked: true, role: 'menuitemcheckbox', tabIndex: -1,
    'data-state': 'checked', 'data-highlighted': '',
    label: h('span', null, 'Математика'),
  }));
  assert.match(html, /role="menuitemcheckbox"/);
  assert.match(html, /aria-checked="true"/);
  assert.match(html, /tabindex="-1"/);
  assert.match(html, /data-state="checked"/);
  assert.match(html, /data-highlighted=""/);
  assert.match(html, /Математика/);
  assert.match(html, /var\(--button-brand-background\)/);
});
