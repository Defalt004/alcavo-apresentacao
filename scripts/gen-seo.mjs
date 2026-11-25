import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { SITE_URL } from '../src/config/site.js';

// Versão de apresentação: fora do Google. O argumento fica na assinatura por compatibilidade.
// eslint-disable-next-line no-unused-vars
export function buildRobots(siteUrl) {
  return 'User-agent: *\nDisallow: /\n';
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  writeFileSync(new URL('../public/robots.txt', import.meta.url), buildRobots(SITE_URL));
  console.log('robots.txt gravado (sem sitemap: versão de apresentação)');
}
