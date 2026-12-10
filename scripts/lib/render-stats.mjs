import { FONT_MONO, FONT_SANS, escapeXml, getTheme } from './themes.mjs';

function formatNumber(n) {
  const num = Number(n);
  if (!Number.isFinite(num)) return '0';
  return Math.round(num).toLocaleString('en-US');
}

function buildChartPaths(weeklySeries) {
  const series = Array.isArray(weeklySeries) && weeklySeries.length >= 2 ? weeklySeries : Array(12).fill(0);
  const maxVal = Math.max(...series, 0);
  const left = 22;
  const right = 530;
  const top = 112;
  const bottom = 166;
  const stepX = (right - left) / (series.length - 1);

  const points = series.map((rawVal, idx) => {
    const val = Number.isFinite(rawVal) && rawVal > 0 ? rawVal : 0;
    const x = Number((left + idx * stepX).toFixed(1));
    const ratio = maxVal > 0 ? val / maxVal : 0;
    const y = Number((bottom - ratio * (bottom - top)).toFixed(1));
    return { x, y, val };
  });

  const linePath = points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${bottom} L ${points[0].x} ${bottom} Z`;

  return { points, linePath, areaPath, lastPoint: points[points.length - 1], maxVal };
}

function buildStackedSegments(languages, totalWidth) {
  if (!languages.length) return [];
  const minSeg = 8;
  const rawPercents = languages.map((l) => (Number.isFinite(l.percent) && l.percent > 0 ? l.percent : 0.1));
  const sumPercent = rawPercents.reduce((a, b) => a + b, 0) || 1;
  const normalized = rawPercents.map((p) => p / sumPercent);

  const widths = normalized.map((ratio) => Math.max(minSeg, ratio * totalWidth));
  const widthSum = widths.reduce((a, b) => a + b, 0);
  const scale = widthSum > totalWidth ? totalWidth / widthSum : 1;

  let cursor = 0;
  return languages.map((lang, idx) => {
    const isLast = idx === languages.length - 1;
    const w = isLast
      ? Math.max(2, Number((totalWidth - cursor).toFixed(1)))
      : Math.max(2, Number((widths[idx] * scale).toFixed(1)));
    const seg = { x: Number(cursor.toFixed(1)), width: w, color: lang.color || '#64748B' };
    cursor += w;
    return seg;
  });
}

export function renderStatsSvg(stats, mode) {
  const t = getTheme(mode);
  const safeStats = stats || {};
  const languages = Array.isArray(safeStats.topLanguages) ? safeStats.topLanguages.slice(0, 5) : [];
  const chart = buildChartPaths(safeStats.weeklySeries);

  const kpis = [
    { label: 'YEARLY CONTRIBS', value: formatNumber(safeStats.totalContributions ?? 0), accent: t.accent },
    { label: 'PUBLIC REPOS', value: formatNumber(safeStats.publicRepos ?? 0), accent: t.indigo },
    { label: 'BEST STREAK', value: `${formatNumber(safeStats.longestStreak ?? 0)}d`, accent: t.warm },
  ];

  const kpiMarkup = kpis
    .map((kpi, idx) => {
      const x = 20 + idx * 176;
      return `
      <g transform="translate(${x} 16)">
        <rect width="162" height="66" rx="12" fill="${t.cardBgSubtle}" stroke="${t.cardBorder}" stroke-width="1"/>
        <circle cx="14" cy="18" r="3" fill="${kpi.accent}"/>
        <text x="24" y="21.5" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10" font-weight="600" letter-spacing="0.6">${escapeXml(kpi.label)}</text>
        <text x="14" y="52" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="25" font-weight="800">${escapeXml(kpi.value)}</text>
      </g>`;
    })
    .join('');

  const stackedTotalW = 510;
  const segments = buildStackedSegments(languages, stackedTotalW);
  const stackedBarMarkup = segments.length
    ? `
      <g clip-path="url(#lang-bar-clip-${mode})">
        ${segments
          .map(
            (seg) =>
              `<rect x="${seg.x}" y="0" width="${seg.width}" height="10" fill="${escapeXml(seg.color)}"/>`
          )
          .join('')}
      </g>`
    : `<rect x="0" y="0" width="${stackedTotalW}" height="10" rx="5" fill="${t.trackBg}"/>`;

  const langListMarkup = languages.length
    ? languages
        .map((lang, idx) => {
          const y = 66 + idx * 24;
          const pct = Number.isFinite(lang.percent) ? lang.percent : 0;
          const pctLabel = `${pct.toFixed(1)}%`;
          const barTrackW = 248;
          const barW = Math.min(barTrackW, Math.max(6, Number(((pct / 100) * barTrackW).toFixed(1))));
          return `
          <g transform="translate(22 ${y})">
            <circle cx="5" cy="9" r="4" fill="${escapeXml(lang.color || '#64748B')}"/>
            <text x="18" y="13" fill="${t.textPrimary}" font-family="${FONT_MONO}" font-size="12" font-weight="600">${escapeXml(lang.name)}</text>
            <rect x="176" y="4" width="${barTrackW}" height="9" rx="4.5" fill="${t.trackBg}"/>
            <rect x="176" y="4" width="${barW}" height="9" rx="4.5" fill="${escapeXml(lang.color || t.accent)}" class="lang-grow lg-${idx}"/>
            <text x="510" y="13" text-anchor="end" fill="${t.textSecondary}" font-family="${FONT_MONO}" font-size="11.5" font-weight="600">${escapeXml(pctLabel)}</text>
          </g>`;
        })
        .join('')
    : `<text x="277" y="124" text-anchor="middle" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="13">No public language data</text>`;

  return `<svg width="1200" height="280" viewBox="0 0 1200 280" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="stats-title stats-desc">
  <title id="stats-title">GitHub Engineering Pulse &amp; Language Footprint</title>
  <desc id="stats-desc">Live GitHub contribution metrics, 12-week activity sparkline, and public repository language distribution.</desc>
  <defs>
    <linearGradient id="stats-bg-${mode}" x1="0" y1="0" x2="1200" y2="280" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bgStart}"/>
      <stop offset="100%" stop-color="${t.bgEnd}"/>
    </linearGradient>
    <linearGradient id="spark-fill-${mode}" x1="0" y1="108" x2="0" y2="170" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0.01"/>
    </linearGradient>
    <linearGradient id="spark-stroke-${mode}" x1="22" y1="0" x2="530" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.indigo}"/>
      <stop offset="55%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${t.warm}"/>
    </linearGradient>
    <clipPath id="stats-clip-${mode}">
      <rect width="1200" height="280" rx="22"/>
    </clipPath>
    <clipPath id="lang-bar-clip-${mode}">
      <rect x="0" y="0" width="${stackedTotalW}" height="10" rx="5"/>
    </clipPath>
  </defs>
  <style>
    @keyframes sparkDraw {
      0% { stroke-dashoffset: 620; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes beaconPing {
      0% { transform: scale(0.7); opacity: 0.9; }
      75%, 100% { transform: scale(2.4); opacity: 0; }
    }
    @keyframes barGrow {
      0% { transform: scaleX(0.08); opacity: 0.4; }
      100% { transform: scaleX(1); opacity: 1; }
    }
    @keyframes dotBeat {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.3; }
    }
    .spark-line {
      stroke-dasharray: 620;
      stroke-dashoffset: 0;
      animation: sparkDraw 2.2s cubic-bezier(0.22, 1, 0.36, 1) 1;
    }
    .beacon-ring {
      transform-box: fill-box;
      transform-origin: center;
      animation: beaconPing 2.4s cubic-bezier(0, 0, 0.2, 1) infinite;
    }
    .lang-grow {
      transform-box: fill-box;
      transform-origin: left center;
      animation: barGrow 1.1s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .lg-0 { animation-delay: 0.08s; }
    .lg-1 { animation-delay: 0.18s; }
    .lg-2 { animation-delay: 0.28s; }
    .lg-3 { animation-delay: 0.38s; }
    .lg-4 { animation-delay: 0.48s; }
    .live-dot { animation: dotBeat 2.2s ease-in-out infinite; }
  </style>

  <g clip-path="url(#stats-clip-${mode})">
    <rect width="1200" height="280" fill="url(#stats-bg-${mode})"/>
    <rect x="36" y="48" width="1128" height="1" fill="${t.cardBorder}"/>
  </g>

  <!-- Section header -->
  <circle cx="44" cy="30" r="4.5" fill="${t.green}" class="live-dot"/>
  <text x="58" y="34.5" fill="${t.textPrimary}" font-family="${FONT_MONO}" font-size="13.5" font-weight="700" letter-spacing="1.2">ENGINEERING PULSE &amp; CODEBASE</text>
  <text x="1164" y="34.5" text-anchor="end" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="11.5" letter-spacing="0.8">AUTO-SYNCED VIA GITHUB ACTIONS</text>

  <!-- Left Panel: Engineering Pulse + 12-week Sparkline -->
  <g transform="translate(36 64)">
    <rect width="554" height="190" rx="16" fill="${t.cardBg}" stroke="${t.cardBorder}" stroke-width="1.2"/>
    ${kpiMarkup}

    <!-- Sparkline header -->
    <text x="22" y="102" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10.5" font-weight="600" letter-spacing="0.6">12-WEEK CONTRIBUTION CADENCE</text>
    <text x="530" y="102" text-anchor="end" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10.5">PEAK ${escapeXml(formatNumber(chart.maxVal))}/WK</text>

    <!-- Baseline + Sparkline area & line -->
    <line x1="22" y1="166" x2="530" y2="166" stroke="${t.cardBorder}" stroke-width="1" stroke-dasharray="3 4"/>
    <path d="${chart.areaPath}" fill="url(#spark-fill-${mode})"/>
    <path d="${chart.linePath}" stroke="url(#spark-stroke-${mode})" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none" class="spark-line"/>
    <circle cx="${chart.lastPoint.x}" cy="${chart.lastPoint.y}" r="5.5" fill="${t.warm}" class="beacon-ring"/>
    <circle cx="${chart.lastPoint.x}" cy="${chart.lastPoint.y}" r="4" fill="${t.warm}" stroke="${t.cardBg}" stroke-width="1.8"/>
  </g>

  <!-- Right Panel: Top Languages -->
  <g transform="translate(610 64)">
    <rect width="554" height="190" rx="16" fill="${t.cardBg}" stroke="${t.cardBorder}" stroke-width="1.2"/>
    <text x="22" y="32" fill="${t.textPrimary}" font-family="${FONT_MONO}" font-size="12" font-weight="700" letter-spacing="0.8">TOP LANGUAGES</text>
    <text x="532" y="32" text-anchor="end" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10.5">PUBLIC REPOS · NON-FORK</text>

    <g transform="translate(22 44)">
      ${stackedBarMarkup}
    </g>

    ${langListMarkup}
  </g>

  <rect x="1" y="1" width="1198" height="278" rx="21" stroke="${t.outerBorder}" stroke-width="1.5"/>
</svg>
`;
}
