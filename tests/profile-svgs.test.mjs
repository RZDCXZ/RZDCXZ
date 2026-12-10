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
    assert.match(svg, /\.eye-left\s*\{\s*transform-origin:\s*80px 90px;/, 'left eye origin must match rect local center (64+16, 74+16)');
    assert.match(svg, /\.eye-right\s*\{\s*transform-origin:\s*164px 90px;/, 'right eye origin must match rect local center (148+16, 74+16)');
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

import { aggregateStats } from '../scripts/lib/github-stats.mjs';
import { renderStatsSvg } from '../scripts/lib/render-stats.mjs';

test('aggregateStats computes totals, streaks, 12-month series, and top 5 languages', () => {
  const weeks = Array.from({ length: 14 }, (_, wIdx) => ({
    contributionDays: Array.from({ length: 7 }, (_, dIdx) => {
      const dayNumber = wIdx * 7 + dIdx;
      const isActive = dayNumber >= 92 && dayNumber <= 96; // 5-day streak ending yesterday
      const earlierStreak = dayNumber >= 20 && dayNumber <= 27; // 8-day longest streak
      const count = isActive ? 3 : earlierStreak ? 2 : 0;
      const month = String((wIdx % 12) + 1).padStart(2, '0');
      const day = String(dIdx + 1).padStart(2, '0');
      return { date: `2026-${month}-${day}`, contributionCount: count };
    }),
  }));

  const rawUser = {
    repositories: {
      totalCount: 20,
      nodes: [
        {
          name: 'app-a',
          stargazerCount: 3,
          languages: {
            edges: [
              { size: 8000, node: { name: 'TypeScript', color: '#3178c6' } },
              { size: 1500, node: { name: 'PLpgSQL', color: '#336790' } },
              { size: 200, node: { name: 'Astro', color: '#ff5a03' } },
            ],
          },
        },
        {
          name: 'app-b',
          stargazerCount: 4,
          languages: {
            edges: [
              { size: 1000, node: { name: 'TypeScript', color: '#3178c6' } },
              { size: 500, node: { name: 'JavaScript', color: '#f1e05a' } },
              { size: 300, node: { name: 'CSS', color: '#663399' } },
              { size: 50, node: { name: 'Dockerfile', color: '#384d54' } },
            ],
          },
        },
      ],
    },
    contributionsCollection: {
      contributionCalendar: {
        totalContributions: 502,
        weeks,
      },
    },
  };

  const stats = aggregateStats(rawUser);
  assert.equal(stats.totalContributions, 502);
  assert.equal(stats.publicRepos, 20);
  assert.equal(stats.totalStars, 7);
  assert.equal(stats.currentStreak, 5);
  assert.equal(stats.longestStreak, 8);
  assert.equal(stats.monthlySeries.length, 12);
  assert.equal(stats.topLanguages.length, 5);
  assert.equal(stats.topLanguages[0].name, 'TypeScript');
  assert.ok(stats.topLanguages[0].percent > stats.topLanguages[1].percent);
});

test('renderStatsSvg handles zero contributions, empty repos, tiny percentages, and XML-unsafe language names', () => {
  const zeroStats = aggregateStats({
    repositories: { totalCount: 0, nodes: [] },
    contributionsCollection: {
      contributionCalendar: {
        totalContributions: 0,
        weeks: [{ contributionDays: [{ date: '2026-12-10', contributionCount: 0 }] }],
      },
    },
  });

  for (const mode of ['light', 'dark']) {
    const svg = renderStatsSvg(zeroStats, mode);
    assertCamoSafeSvg(svg, `stats-zero-${mode}`);
    assert.match(svg, /viewBox="0 0 1200 280"/);
    assert.match(svg, /No public language data/);
  }

  const edgeStats = {
    totalContributions: 3941,
    publicRepos: 24,
    totalStars: 12,
    currentStreak: 14,
    longestStreak: 42,
    monthlySeries: [10, 40, 25, 80, 120, 60, 95, 110, 150, 180, 210, 165],
    topLanguages: [
      { name: 'TypeScript', color: '#3178c6', percent: 99.9 },
      { name: 'C&C++ <Core>', color: '#f34b7d', percent: 0.1 },
    ],
  };

  for (const mode of ['light', 'dark']) {
    const svg = renderStatsSvg(edgeStats, mode);
    assertCamoSafeSvg(svg, `stats-edge-${mode}`);
    assert.ok(svg.includes('3,941'), 'formats large numbers with commas');
    assert.ok(svg.includes('C&amp;C++ &lt;Core&gt;'), 'escapes XML special characters in language names');
    assert.ok(svg.includes('0.1%'), 'renders tiny percentage label');
    assert.ok(svg.includes('12-MONTH CONTRIBUTION CADENCE'), 'displays 12-month cadence label');
    assert.doesNotMatch(svg, /scaleX\(0\.08\)/, 'must not shrink bars to 8% at frame 0');
  }
});
