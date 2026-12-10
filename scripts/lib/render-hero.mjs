import { FONT_MONO, FONT_SANS, escapeXml, getTheme } from './themes.mjs';

const HERO_PILLS = [
  { label: 'TypeScript Full-Stack', width: 174 },
  { label: 'RAG & AI Agents', width: 142 },
  { label: 'Expo & Mini-App', width: 146 },
  { label: 'End-to-End Systems', width: 158 },
];

export function renderHeroSvg(mode) {
  const t = getTheme(mode);

  let pillX = 0;
  const pillsMarkup = HERO_PILLS.map((pill, idx) => {
    const x = pillX;
    pillX += pill.width + 12;
    return `
      <g transform="translate(${x} 0)" class="pill-fade pill-${idx}">
        <rect width="${pill.width}" height="32" rx="9" fill="${t.pillBg}" stroke="${t.pillBorder}" stroke-width="1.2"/>
        <circle cx="14" cy="16" r="3.2" fill="${idx === 1 ? t.warm : t.accent}"/>
        <text x="26" y="20.5" fill="${t.pillText}" font-family="${FONT_MONO}" font-size="12.5" font-weight="500">${escapeXml(pill.label)}</text>
      </g>`;
  }).join('');

  return `<svg width="1200" height="360" viewBox="0 0 1200 360" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="hero-title hero-desc">
  <title id="hero-title">Evan Wang (@RZDCXZ) — Full-Stack &amp; AI Engineer</title>
  <desc id="hero-desc">Animated developer profile header for Evan Wang featuring retro desktop mascot and core engineering specialties.</desc>
  <defs>
    <linearGradient id="hero-bg-${mode}" x1="0" y1="0" x2="1200" y2="360" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bgStart}"/>
      <stop offset="100%" stop-color="${t.bgEnd}"/>
    </linearGradient>
    <linearGradient id="hero-shell-${mode}" x1="20" y1="10" x2="250" y2="255" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.shellStart}"/>
      <stop offset="100%" stop-color="${t.shellEnd}"/>
    </linearGradient>
    <linearGradient id="hero-beam-${mode}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accentBright}" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="${t.warm}" stop-opacity="0"/>
    </linearGradient>
    <pattern id="hero-grid-${mode}" width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M36 0H0V36" stroke="${t.gridStroke}" stroke-opacity="${t.gridOpacity}" stroke-width="1"/>
    </pattern>
    <filter id="hero-glow-${mode}" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="5" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <clipPath id="hero-clip-${mode}">
      <rect width="1200" height="360" rx="24"/>
    </clipPath>
  </defs>
  <style>
    @keyframes botFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-5px); }
    }
    @keyframes shadowScale {
      0%, 100% { transform: scaleX(1); opacity: ${t.shellShadowOpacity}; }
      50% { transform: scaleX(0.92); opacity: 0.08; }
    }
    @keyframes eyeBlink {
      0%, 44%, 48%, 92%, 96%, 100% { transform: scaleY(1); }
      46%, 94% { transform: scaleY(0.12); }
    }
    @keyframes cursorBlink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0.12; }
    }
    @keyframes ledPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
    @keyframes orbDrift {
      0%, 100% { transform: translate(0px, 0px); }
      50% { transform: translate(-14px, 8px); }
    }
    @keyframes beamSlide {
      0% { transform: translateX(-340px); }
      100% { transform: translateX(1260px); }
    }
    @keyframes eqBar {
      0%, 100% { transform: scaleY(0.38); }
      50% { transform: scaleY(1); }
    }
    .bot-group { animation: botFloat 5.2s ease-in-out infinite; }
    .bot-shadow { transform-origin: 185px 318px; animation: shadowScale 5.2s ease-in-out infinite; }
    .eye-left { transform-origin: 118px 136px; animation: eyeBlink 5.4s ease-in-out infinite; }
    .eye-right { transform-origin: 202px 136px; animation: eyeBlink 5.4s ease-in-out infinite; }
    .blink-cursor { animation: cursorBlink 1.05s steps(1, end) infinite; }
    .led-dot { animation: ledPulse 2.4s ease-in-out infinite; }
    .orb-float { animation: orbDrift 8s ease-in-out infinite; }
    .beam-run { animation: beamSlide 5.8s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
    .eq-1 { transform-origin: 1120px 64px; animation: eqBar 1.6s ease-in-out infinite; }
    .eq-2 { transform-origin: 1130px 64px; animation: eqBar 1.6s ease-in-out 0.28s infinite; }
    .eq-3 { transform-origin: 1140px 64px; animation: eqBar 1.6s ease-in-out 0.56s infinite; }
    .eq-4 { transform-origin: 1150px 64px; animation: eqBar 1.6s ease-in-out 0.84s infinite; }
  </style>

  <g clip-path="url(#hero-clip-${mode})">
    <rect width="1200" height="360" fill="url(#hero-bg-${mode})"/>
    <rect width="1200" height="360" fill="url(#hero-grid-${mode})"/>
    <circle class="orb-float" cx="1055" cy="70" r="190" fill="${t.orbPrimary}" fill-opacity="${t.orbPrimaryOpacity}"/>
    <circle cx="1115" cy="325" r="145" fill="${t.orbWarm}" fill-opacity="${t.orbWarmOpacity}"/>
    <rect class="beam-run" x="0" y="0" width="320" height="3" fill="url(#hero-beam-${mode})"/>
  </g>

  <!-- Mascot ground shadow -->
  <ellipse class="bot-shadow" cx="185" cy="318" rx="92" ry="12" fill="${t.shellShadow}" opacity="${t.shellShadowOpacity}"/>

  <!-- Retro Mono Computer Mascot -->
  <g class="bot-group">
    <g transform="translate(65 44)">
      <rect x="6" y="10" width="244" height="248" rx="48" fill="${t.shellShadow}" fill-opacity="${t.shellShadowOpacity}"/>
      <rect x="0" y="0" width="244" height="248" rx="48" fill="url(#hero-shell-${mode})" stroke="${t.outerBorder}" stroke-opacity="0.55" stroke-width="1.5"/>
      <rect x="24" y="24" width="196" height="150" rx="28" fill="${t.screenBg}"/>
      <rect x="31" y="31" width="182" height="136" rx="22" stroke="${t.screenEye}" stroke-opacity="0.22" stroke-width="1.5"/>
      <!-- Glowing blinking eyes -->
      <rect class="eye-left" x="64" y="74" width="32" height="32" rx="8" fill="${t.screenEye}" filter="url(#hero-glow-${mode})"/>
      <rect class="eye-right" x="148" y="74" width="32" height="32" rx="8" fill="${t.screenEye}" filter="url(#hero-glow-${mode})"/>
      <!-- Screen terminal prompt line -->
      <rect x="64" y="124" width="80" height="10" rx="5" fill="${t.screenEye}" fill-opacity="0.65"/>
      <rect class="blink-cursor" x="154" y="124" width="24" height="10" rx="3" fill="${t.warmGlow}" filter="url(#hero-glow-${mode})"/>
      <!-- Chassis details & breathing LED -->
      <rect x="44" y="196" width="96" height="12" rx="6" fill="#0F172A" fill-opacity="0.16"/>
      <rect x="44" y="216" width="62" height="7" rx="3.5" fill="#0F172A" fill-opacity="0.12"/>
      <circle cx="198" cy="204" r="14" fill="#0F172A" fill-opacity="0.86"/>
      <circle class="led-dot" cx="198" cy="204" r="5.5" fill="${t.warmGlow}" filter="url(#hero-glow-${mode})"/>
    </g>
  </g>

  <!-- Subtle animated equalizer telemetry top-right -->
  <g opacity="0.82">
    <rect class="eq-1" x="1117" y="42" width="5" height="22" rx="2.5" fill="${t.accent}"/>
    <rect class="eq-2" x="1127" y="42" width="5" height="22" rx="2.5" fill="${t.accentBright}"/>
    <rect class="eq-3" x="1137" y="42" width="5" height="22" rx="2.5" fill="${t.indigo}"/>
    <rect class="eq-4" x="1147" y="42" width="5" height="22" rx="2.5" fill="${t.warm}"/>
  </g>

  <!-- Right Main Typography -->
  <g transform="translate(362 56)">
    <!-- Status badge -->
    <rect x="0" y="0" width="332" height="28" rx="14" fill="${t.accentSoft}" stroke="${t.accentSoftBorder}" stroke-width="1"/>
    <circle class="led-dot" cx="16" cy="14" r="4" fill="${t.green}"/>
    <text x="28" y="18.5" fill="${t.accent}" font-family="${FONT_MONO}" font-size="11.5" font-weight="600" letter-spacing="0.8">ENGINEERING · BUILDING IN PRODUCTION</text>

    <!-- Name + Handle -->
    <text x="0" y="92" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="52" font-weight="800" letter-spacing="-1.2">Evan Wang</text>
    <g transform="translate(292 58)">
      <rect width="106" height="32" rx="10" fill="${t.cardBg}" stroke="${t.cardBorder}" stroke-width="1.2"/>
      <text x="53" y="21" text-anchor="middle" fill="${t.accent}" font-family="${FONT_MONO}" font-size="14" font-weight="700">@RZDCXZ</text>
    </g>

    <!-- Role + Blinking Terminal Cursor -->
    <text x="0" y="138" fill="${t.accent}" font-family="${FONT_MONO}" font-size="23" font-weight="700">Full-Stack &amp; AI Engineer</text>
    <rect class="blink-cursor" x="348" y="120" width="11" height="21" rx="2" fill="${t.warm}"/>

    <!-- Tagline -->
    <text x="0" y="180" fill="${t.textSecondary}" font-family="${FONT_SANS}" font-size="17.5" font-weight="500">专注 TypeScript 全栈架构、AI 应用工程（RAG / Agents）与跨端产品交付</text>

    <!-- Specialty Pills -->
    <g transform="translate(0 210)">
      ${pillsMarkup}
    </g>
  </g>

  <rect x="1" y="1" width="1198" height="358" rx="23" stroke="${t.outerBorder}" stroke-width="1.5"/>
</svg>
`;
}
