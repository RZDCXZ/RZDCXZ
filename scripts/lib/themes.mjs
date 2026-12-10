export const FONT_SANS =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";

export const FONT_MONO =
  "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";

export const THEMES = Object.freeze({
  light: Object.freeze({
    mode: 'light',
    bgStart: '#F6F9FC',
    bgEnd: '#EAF2FA',
    cardBg: '#FFFFFF',
    cardBgSubtle: '#F8FBFF',
    cardBorder: '#D5E2F0',
    outerBorder: '#CDDCEB',
    gridStroke: '#0284C7',
    gridOpacity: '0.065',
    orbPrimary: '#38BDF8',
    orbPrimaryOpacity: '0.16',
    orbWarm: '#FB923C',
    orbWarmOpacity: '0.11',
    textPrimary: '#0F172A',
    textSecondary: '#334155',
    textMuted: '#64748B',
    accent: '#0284C7',
    accentBright: '#06B6D4',
    accentSoft: '#E0F2FE',
    accentSoftBorder: '#BAE6FD',
    warm: '#EA580C',
    warmGlow: '#F97316',
    green: '#059669',
    indigo: '#4F46E5',
    shellStart: '#F6F0E6',
    shellEnd: '#DFD5C5',
    shellShadow: '#0F172A',
    shellShadowOpacity: '0.13',
    screenBg: '#0B1726',
    screenEye: '#22D3EE',
    pillBg: '#F1F6FC',
    pillBorder: '#D6E4F2',
    pillText: '#1E293B',
    trackBg: '#E2ECF5',
  }),
  dark: Object.freeze({
    mode: 'dark',
    bgStart: '#071324',
    bgEnd: '#0D213B',
    cardBg: '#0B1A2E',
    cardBgSubtle: '#0E2138',
    cardBorder: '#1A3452',
    outerBorder: '#1D3958',
    gridStroke: '#00CADA',
    gridOpacity: '0.075',
    orbPrimary: '#00CADA',
    orbPrimaryOpacity: '0.14',
    orbWarm: '#F67C33',
    orbWarmOpacity: '0.11',
    textPrimary: '#F1F5F9',
    textSecondary: '#B3C5D8',
    textMuted: '#738EA9',
    accent: '#00CADA',
    accentBright: '#38E8F5',
    accentSoft: '#0D2A3F',
    accentSoftBorder: '#144966',
    warm: '#F67C33',
    warmGlow: '#FB923C',
    green: '#34D399',
    indigo: '#818CF8',
    shellStart: '#F1EAE0',
    shellEnd: '#CFC4B5',
    shellShadow: '#000000',
    shellShadowOpacity: '0.38',
    screenBg: '#030B14',
    screenEye: '#00E0F0',
    pillBg: '#10243E',
    pillBorder: '#1E3F63',
    pillText: '#D6E7F5',
    trackBg: '#132842',
  }),
});

export function getTheme(mode) {
  const palette = THEMES[mode];
  if (!palette) {
    throw new Error(`Unknown theme mode: ${String(mode)}`);
  }
  return palette;
}

export function escapeXml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
