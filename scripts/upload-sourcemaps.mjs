import { readdir, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assetsDir = path.join(root, 'dist', 'assets');
const UPLOAD_URL = 'https://sourcemaps.service.newrelic.com/v2/applications';

const env = process.env;
const apiKey = env.NEW_RELIC_USER_API_KEY;
const applicationId = env.VITE_NEW_RELIC_APPLICATION_ID;
const productionHost = env.VERCEL_PROJECT_PRODUCTION_URL;
const origin = env.NEW_RELIC_SOURCEMAP_ORIGIN || (productionHost ? `https://${productionHost}` : '');
const enabled = Boolean(apiKey && applicationId && origin && env.VERCEL_ENV === 'production');

const maps = (await readdir(assetsDir).catch(() => [])).filter((name) => name.endsWith('.js.map'));

async function upload(name) {
  const form = new FormData();
  form.append('javascriptUrl', `${origin}/assets/${name.slice(0, -'.map'.length)}`);
  form.append('source', 'client-module');
  form.append('releaseName', 'market-list');
  if (env.VERCEL_GIT_COMMIT_SHA) form.append('releaseId', env.VERCEL_GIT_COMMIT_SHA);
  form.append('sourcemap', new Blob([await readFile(path.join(assetsDir, name))]), name);
  const response = await fetch(`${UPLOAD_URL}/${applicationId}/sourcemaps`, {
    method: 'POST',
    headers: { 'Api-Key': apiKey, Accept: 'application/json' },
    body: form,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
}

if (enabled) {
  const results = await Promise.allSettled(maps.map(upload));
  results.forEach((result, index) => {
    if (result.status === 'rejected') console.warn(`source map não enviado: ${maps[index]} (${result.reason.message})`);
  });
  console.log(`source maps enviados ao New Relic: ${results.filter((r) => r.status === 'fulfilled').length}/${maps.length}`);
} else {
  console.log('source maps não enviados ao New Relic (fora da produção na Vercel ou sem NEW_RELIC_USER_API_KEY)');
}

await Promise.all(maps.map((name) => rm(path.join(assetsDir, name))));
