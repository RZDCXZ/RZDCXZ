import { FONT_MONO, FONT_SANS, escapeXml, getTheme } from './themes.mjs';

const CAPABILITY_COLUMNS = [
  {
    title: 'Full-Stack Web',
    subtitle: 'UI & App Architecture',
    accentKey: 'accent',
    items: ['TypeScript', 'React', 'Next.js', 'Astro', 'Tailwind CSS', 'Playwright'],
  },
  {
    title: 'Backend & Data',
    subtitle: 'APIs, Auth & Persistence',
    accentKey: 'indigo',
    items: ['Node.js', 'NestJS', 'PostgreSQL', 'TypeORM', 'Supabase', 'REST / WS'],
  },
  {
    title: 'AI & Agent',
    subtitle: 'RAG, Evals & Tooling',
    accentKey: 'warm',
    items: ['RAG Systems', 'Offline Evals', 'LLM Agents', 'Tool Calling', 'Codex CLI', 'Prompt Ops'],
  },
  {
    title: 'Mobile & Infra',
    subtitle: 'Cross-Platform & DevOps',
    accentKey: 'green',
    items: ['React Native', 'Expo', 'Mini-Program', 'Docker', 'GH Actions', 'CI / CD'],
  },
];

export function renderStackSvg(mode) {
  const t = getTheme(mode);

  const cardWidth = 266;
  const cardGap = 18;
  const startX = 36;

  const columnsMarkup = CAPABILITY_COLUMNS.map((col, colIdx) => {
    const x = startX + colIdx * (cardWidth + cardGap);
    const colAccent = t[col.accentKey];
    const itemsMarkup = col.items
      .map((item, itemIdx) => {
        const row = Math.floor(itemIdx / 2);
        const colPos = itemIdx % 2;
        const px = 16 + colPos * 120;
        const py = 74 + row * 38;
        return `
        <g transform="translate(${px} ${py})">
          <rect width="112" height="28" rx="7" fill="${t.pillBg}" stroke="${t.pillBorder}" stroke-width="1"/>
          <text x="56" y="18" text-anchor="middle" fill="${t.pillText}" font-family="${FONT_MONO}" font-size="11.5" font-weight="600">${escapeXml(item)}</text>
        </g>`;
      })
      .join('');

    return `
    <g transform="translate(${x} 66)">
      <rect width="${cardWidth}" height="186" rx="16" fill="${t.cardBg}" stroke="${t.cardBorder}" stroke-width="1.2"/>
      <rect x="16" y="14" width="44" height="4" rx="2" fill="${colAccent}" class="bar-pulse delay-${colIdx}"/>
      <circle cx="${cardWidth - 22}" cy="22" r="4" fill="${colAccent}" class="dot-pulse delay-${colIdx}"/>
      <text x="16" y="42" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="16" font-weight="700">${escapeXml(col.title)}</text>
      <text x="16" y="60" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="11">${escapeXml(col.subtitle)}</text>
      ${itemsMarkup}
    </g>`;
  }).join('');

  return `<svg width="1200" height="280" viewBox="0 0 1200 280" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="stack-title stack-desc">
  <title id="stack-title">Technical Capabilities Matrix</title>
  <desc id="stack-desc">Four-pillar technical capability matrix covering Full-Stack Web, Backend and Data, AI and Agent, and Mobile and Infra.</desc>
  <defs>
    <linearGradient id="stack-bg-${mode}" x1="0" y1="0" x2="1200" y2="280" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bgStart}"/>
      <stop offset="100%" stop-color="${t.bgEnd}"/>
    </linearGradient>
    <linearGradient id="stack-flow-${mode}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accentBright}" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="${t.warm}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="stack-clip-${mode}">
      <rect width="1200" height="280" rx="22"/>
    </clipPath>
  </defs>
  <style>
    @keyframes dotPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.28; }
    }
    @keyframes barGlow {
      0%, 100% { opacity: 0.95; }
      50% { opacity: 0.45; }
    }
    @keyframes lineFlow {
      0% { transform: translateX(-260px); }
      100% { transform: translateX(1240px); }
    }
    .dot-pulse { animation: dotPulse 2.8s ease-in-out infinite; }
    .bar-pulse { animation: barGlow 2.8s ease-in-out infinite; }
    .delay-0 { animation-delay: 0s; }
    .delay-1 { animation-delay: 0.55s; }
    .delay-2 { animation-delay: 1.1s; }
    .delay-3 { animation-delay: 1.65s; }
    .flow-beam { animation: lineFlow 6.4s linear infinite; }
  </style>

  <g clip-path="url(#stack-clip-${mode})">
    <rect width="1200" height="280" fill="url(#stack-bg-${mode})"/>
    <rect x="36" y="48" width="1128" height="1" fill="${t.cardBorder}"/>
    <rect class="flow-beam" x="0" y="47.5" width="240" height="2" fill="url(#stack-flow-${mode})"/>
  </g>

  <!-- Section header -->
  <circle cx="44" cy="30" r="4.5" fill="${t.accent}" class="dot-pulse"/>
  <text x="58" y="34.5" fill="${t.textPrimary}" font-family="${FONT_MONO}" font-size="13.5" font-weight="700" letter-spacing="1.2">TECHNICAL CAPABILITIES</text>
  <text x="1164" y="34.5" text-anchor="end" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="11.5" letter-spacing="0.8">SYSTEMS · WEB · AI · MOBILE</text>

  <!-- Four capability columns -->
  ${columnsMarkup}

  <rect x="1" y="1" width="1198" height="278" rx="21" stroke="${t.outerBorder}" stroke-width="1.5"/>
</svg>
`;
}
