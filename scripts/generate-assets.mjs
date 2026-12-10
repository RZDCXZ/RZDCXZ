#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { fetchGitHubStats } from './lib/github-stats.mjs';
import { renderHeroSvg } from './lib/render-hero.mjs';
import { renderStackSvg } from './lib/render-stack.mjs';
import { renderStatsSvg } from './lib/render-stats.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = resolve(__dirname, '..', 'assets');

function resolveToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN.trim();
  try {
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

async function main() {
  const staticOnly = process.argv.includes('--static-only');
  const username = (process.env.GITHUB_USERNAME || 'RZDCXZ').trim();

  mkdirSync(ASSETS_DIR, { recursive: true });

  for (const mode of ['light', 'dark']) {
    writeFileSync(resolve(ASSETS_DIR, `hero-${mode}.svg`), renderHeroSvg(mode), 'utf8');
    writeFileSync(resolve(ASSETS_DIR, `stack-${mode}.svg`), renderStackSvg(mode), 'utf8');
  }
  console.log('Generated hero and stack SVGs (light & dark).');

  if (staticOnly) {
    return;
  }

  const token = resolveToken();
  if (!token) {
    throw new Error('Missing GITHUB_TOKEN (and `gh auth token` is unavailable).');
  }

  const stats = await fetchGitHubStats({ username, token });
  for (const mode of ['light', 'dark']) {
    writeFileSync(resolve(ASSETS_DIR, `stats-${mode}.svg`), renderStatsSvg(stats, mode), 'utf8');
  }
  console.log(
    `Generated stats SVGs for @${username}: ${stats.totalContributions} contribs, ${stats.publicRepos} public repos, ${stats.topLanguages.length} top languages.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
