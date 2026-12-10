import test from 'node:test';
import assert from 'node:assert/strict';

import { THEMES, escapeXml, getTheme } from '../scripts/lib/themes.mjs';
import { renderHeroSvg } from '../scripts/lib/render-hero.mjs';
import { renderStackSvg } from '../scripts/lib/render-stack.mjs';

function assertCamoSafeSvg(svg, label) {
  assert.match(svg.trim(), /^<svg\b[\s\S]*<\/svg>$/, `${label}: must be a complete SVG element`);
  assert.doesNotMatch(svg, /<script\b/i, `${label}: must not contain <script>`);
  assert.doesNotMatch(svg, /@import\b/i, `${label}: must not contain external @import`);
  assert.doesNotMatch(svg, /<foreignObject\b/i, `${label}: must not contain <foreignObject>`);
  assert.match(svg, /<style>[\s\S]*@keyframes\b[\s\S]*<\/style>/, `${label}: must define inline CSS @keyframes`);
  assert.doesNotMatch(svg, /\b(NaN|Infinity|undefined)\b/, `${label}: must not leak invalid numeric/JS tokens`);
}

test('escapeXml escapes XML special characters safely', () => {
  assert.equal(
    escapeXml(`A & B <tag attr="1" alt='2'>`),
    'A &amp; B &lt;tag attr=&quot;1&quot; alt=&apos;2&apos;&gt;'
  );
  assert.equal(escapeXml(null), '');
  assert.equal(escapeXml(42), '42');
});

test('getTheme returns distinct light and dark palettes and rejects unknown mode', () => {
  const light = getTheme('light');
  const dark = getTheme('dark');
  assert.equal(light.bgStart, '#F6F9FC');
  assert.equal(dark.bgStart, '#071324');
  assert.notEqual(light.textPrimary, dark.textPrimary);
  assert.equal(THEMES.light, light);
  assert.throws(() => getTheme('sepia'), /Unknown theme mode/);
});

test('renderHeroSvg produces valid animated Camo-safe SVG for both themes', () => {
  for (const mode of ['light', 'dark']) {
    const svg = renderHeroSvg(mode);
    assertCamoSafeSvg(svg, `hero-${mode}`);
    assert.match(svg, /viewBox="0 0 1200 360"/);
    assert.match(svg, /Evan Wang/);
    assert.match(svg, /@RZDCXZ/);
    assert.match(svg, /Full-Stack &amp; AI Engineer/);
    assert.match(svg, mode === 'light' ? /#F6F9FC/ : /#071324/);
  }
});

test('renderStackSvg produces 4-column animated tech matrix for both themes', () => {
  for (const mode of ['light', 'dark']) {
    const svg = renderStackSvg(mode);
    assertCamoSafeSvg(svg, `stack-${mode}`);
    assert.match(svg, /viewBox="0 0 1200 280"/);
    for (const domain of ['Full-Stack Web', 'Backend &amp; Data', 'AI &amp; Agent', 'Mobile &amp; Infra']) {
      assert.ok(svg.includes(domain), `stack-${mode} missing domain ${domain}`);
    }
    for (const tech of ['TypeScript', 'Next.js', 'NestJS', 'PostgreSQL', 'RAG', 'Expo', 'Docker']) {
      assert.ok(svg.includes(tech), `stack-${mode} missing tech ${tech}`);
    }
  }
});
