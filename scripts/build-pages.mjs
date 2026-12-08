import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'site');
const files = ['index.html', 'app.js', 'styles.css', 'faithify.png'];
const apiBase = String(process.env.FAITHIFY_API_URL || '').trim().replace(/\/+$/, '');
if (!apiBase) {
  throw new Error('Définissez la variable GitHub FAITHIFY_API_URL avec l’adresse HTTPS publique du tunnel API.');
}
if (!/^https:\/\//i.test(apiBase)) {
  throw new Error('FAITHIFY_API_URL doit utiliser HTTPS pour le site public.');
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const file of files) await cp(path.join(root, file), path.join(output, file));
await cp(path.join(root, 'assets'), path.join(output, 'assets'), { recursive: true });
await writeFile(path.join(output, 'config.js'), 'window.FAITHIFY_API_BASE = ' + JSON.stringify(apiBase) + ';\n', 'utf8');
await writeFile(path.join(output, '.nojekyll'), '', 'utf8');
console.log('Site GitHub Pages préparé dans ./site');
