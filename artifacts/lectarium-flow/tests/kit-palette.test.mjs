import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const kit = readFileSync(require.resolve('@uchi/ui-kit/styles.css'), 'utf8');
const palette = readFileSync(new URL('../src/styles/kit-palette.css', import.meta.url), 'utf8');
const entry = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
const declarations = (css) => Object.fromEntries(
  [...css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]),
);
const rule = (css, selector) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return declarations(css.match(new RegExp(`${escaped}\\s*\\{([^}]+)\\}`))?.[1] ?? '');
};
const originals = declarations(kit);
const overrides = declarations(palette);
const expected = {
  '--p-space-cadet': '#211849',
  '--p-bright-pink': '#fe5c57',
  '--p-celestial-blue': '#5cb6ff',
  '--p-chili-red': '#fe5c57',
  '--p-majorelle-blue': '#6656f7',
  '--p-magenta': '#ff6ed1',
  '--p-lemonade': '#ffcf24',
  '--p-violet-promo': '#6656f7',
  '--p-green-promo': '#bdf829',
  '--p-anti-flash-white': '#ffffff',
};

test('adapts existing primitives without overriding semantic names or theme selectors', () => {
  for (const [name, value] of Object.entries(overrides)) {
    assert.ok(name.startsWith('--p-'), `Unexpected semantic override: ${name}`);
    assert.ok(name in originals, `Unknown kit primitive: ${name}`);
    if (value.startsWith('#')) assert.equal(value, expected[name]);
  }
  for (const [name, value] of Object.entries(expected)) assert.equal(overrides[name], value);
  assert.deepEqual(rule(palette, '.dark'), {});
  assert.ok(entry.indexOf("@import '@uchi/ui-kit/styles.css'") <
    entry.indexOf("@import './styles/kit-palette.css'"));
});

test('updates every existing translucent variant while retaining its opacity', () => {
  for (const base of Object.keys(expected)) {
    for (const [name, value] of Object.entries(originals)) {
      if (!name.startsWith(`${base}-`)) continue;
      const alpha = value.match(/rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)/)?.[1];
      assert.ok(alpha, `Expected RGBA primitive: ${name}`);
      assert.equal(overrides[name],
        `color-mix(in srgb, var(${base}) ${Math.round(Number(alpha) * 100)}%, transparent)`);
    }
  }
});

test('keeps original semantic aliases in both themes without a separate dark-background override', () => {
  assert.deepEqual(rule(entry, '.dark'), {});
  assert.ok(!entry.includes('--lectarium-brand-deep'));
  for (const dark of [false, true]) {
    const values = {
      ...rule(kit, ':root'), ...rule(palette, ':root'), ...rule(entry, ':root'),
      ...(dark ? { ...rule(kit, '.dark'), ...rule(entry, '.dark') } : {}),
    };
    const resolve = (name) => {
      const value = values[name];
      assert.ok(value, `Missing token: ${name}`);
      const alias = value.match(/^var\((--[\w-]+)\)$/);
      return alias ? resolve(alias[1]) : value.toLowerCase();
    };
    assert.equal(resolve('--button-primary-background'), '#6656f7');
    assert.equal(resolve('--button-brand-background'), '#fe5c57');
    assert.equal(resolve('--content-primary'), dark ? '#ffffff' : '#211849');
    assert.equal(resolve('--background-primary'), dark ? '#211849' : '#ffffff');
    assert.equal(resolve('--error-background'),
      `color-mix(in srgb, var(--p-chili-red) ${dark ? 20 : 7}%, transparent)`);
    assert.equal(resolve('--chip-active'), dark ? 'rgba(255, 255, 255, 0.20)' : '#211849');
    assert.equal(values['--background-primary'], dark ? 'var(--p-space-cadet)' : 'var(--p-anti-flash-white)');
    assert.equal(values['--content-primary'], dark ? 'var(--p-white)' : 'var(--p-space-cadet)');
    assert.equal(resolve('--p-depp-navy'), '#020159');
  }
});

test('course dark bands use Space Cadet rather than an independent brand color', () => {
  const course = readFileSync(new URL('../src/components/lectarium/course-detail.css', import.meta.url), 'utf8');
  assert.equal(rule(course, '.cd-page')['--cd-deep'], 'var(--p-space-cadet)');
  assert.ok(!course.includes('--lectarium-brand-deep'));
});

test('affected primary text and hero descriptions retain accessible contrast', () => {
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const mix = (foreground, background, opacity) =>
    foreground.map((channel, i) => channel * opacity + background[i] * (1 - opacity));
  const luminance = (color) => color
    .map((c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (foreground, background) => {
    const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    return (values[0] + 0.05) / (values[1] + 0.05);
  };
  const ink = rgb(overrides['--p-space-cadet']);
  const white = rgb(originals['--p-white']);
  const lavender = mix(rgb(overrides['--p-majorelle-blue']), white, 0.2);
  for (const [name, foreground, background] of [
    ['light primary text / white cards and buttons', ink, white],
    ['dark primary text', white, ink],
    ['hero heading', ink, lavender],
    ['hero description', mix(ink, lavender, 0.8), lavender],
    ['light secondary text', mix(ink, white, 0.65), white],
    ['lime button text', ink, rgb(overrides['--p-green-promo'])],
  ]) {
    assert.ok(contrast(foreground, background) >= 4.5, `${name}: ${contrast(foreground, background).toFixed(2)}:1`);
  }
});
