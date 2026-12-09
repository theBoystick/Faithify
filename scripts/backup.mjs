import { mkdir, cp, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = path.resolve(process.env.FAITHIFY_DATA_DIR || path.join(root, 'data'));
const audio = path.resolve(process.env.FAITHIFY_AUDIO_DIR || path.join(root, 'storage', 'audio'));
const images = path.resolve(process.env.FAITHIFY_IMAGE_DIR || path.join(root, 'storage', 'images'));
const destination = path.join(data, 'backups', new Date().toISOString().replaceAll(':', '-'));
await mkdir(destination, { recursive: true });
const sourceDb = path.join(data, 'faithify.sqlite');
await stat(sourceDb);
const db = new DatabaseSync(sourceDb);
const backupDb = path.join(destination, 'faithify.sqlite').replaceAll("'", "''");
try {
  db.exec("VACUUM INTO '" + backupDb + "'");
} finally {
  db.close();
}
for (const [source, target] of [[audio, path.join(destination, 'storage', 'audio')], [images, path.join(destination, 'storage', 'images')], [path.join(root, 'Predication'), path.join(destination, 'Predication')]]) {
  try {
    await cp(source, target, { recursive: true, errorOnExist: true });
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}
console.log('Sauvegarde créée : ' + destination);
