import http from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { mkdir, writeFile, stat, readdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { Readable } from 'node:stream';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.resolve(process.env.FAITHIFY_DATA_DIR || path.join(ROOT, 'data'));
const AUDIO = path.resolve(process.env.FAITHIFY_AUDIO_DIR || path.join(ROOT, 'storage', 'audio'));
const IMAGES = path.resolve(process.env.FAITHIFY_IMAGE_DIR || path.join(ROOT, 'storage', 'images'));
const MAX_IMAGE = 5 * 1024 * 1024;
const DB_FILE = path.join(DATA, 'faithify.sqlite');
const DRIVE_DB_SOURCE = process.env.FAITHIFY_DRIVE_DB_URL || process.env.FAITHIFY_DRIVE_DB_ID || '';
const HOST = process.env.FAITHIFY_HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || process.env.FAITHIFY_PORT || 4173);
const MAX_AUDIO = Number(process.env.FAITHIFY_MAX_AUDIO_BYTES || 600 * 1024 * 1024);
const MAX_BODY = MAX_AUDIO + MAX_IMAGE + 2 * 1024 * 1024;
const COOKIE = 'faithify.sid';
const ALLOWED_ORIGINS = new Set(String(process.env.FAITHIFY_ALLOWED_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean));
const sessions = new Map();
const failures = new Map();
const audioExt = new Set(['.wav','.mp3','.m4a','.mp4','.aac','.ogg','.oga','.flac','.opus']);
const mime = {'.wav':'audio/wav','.mp3':'audio/mpeg','.m4a':'audio/mp4','.mp4':'audio/mp4','.aac':'audio/aac','.ogg':'audio/ogg','.oga':'audio/ogg','.opus':'audio/ogg','.flac':'audio/flac'};
const db = await initDb();

function now() { return new Date().toISOString(); }
function slug(s) { return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70); }
function norm(s) { return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase(); }
function formatDuration(seconds) {
  if (!seconds) return '—';
  return Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
}
function coverFor(topic) {
  const value=norm(topic);
  if (value.includes('amour') || value.includes('grace')) return 'grace';
  if (value.includes('foi')) return 'faith';
  if (value.includes('priere') || value.includes('psaume')) return 'psalm';
  if (value.includes('famille')) return 'family';
  return 'hope';
}
function send(res,status,data,headers={}) {
  const body=Buffer.from(JSON.stringify(data));
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Content-Length':body.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers});
  res.end(body);
}
function error(res,status,message) { send(res,status,{error:message}); }
function audit(actor,event,subject,detail) {
  db.prepare('INSERT INTO audit_log(id,actor_id,event,subject_id,detail,created_at) VALUES(?,?,?,?,?,?)')
    .run(randomUUID(),actor||null,event,subject||null,String(detail||'').slice(0,500),now());
}

function extractDriveId(input) {
  const raw = String(input || '').trim();
  if (!raw) return null;
  if (/^[A-Za-z0-9_-]{12,120}$/.test(raw)) return raw;
  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.toLowerCase();
    if (!['drive.google.com', 'docs.google.com', 'drive.usercontent.google.com'].includes(host)) return null;
    const byPath = parsed.pathname.match(/\/file\/d\/([A-Za-z0-9_-]{10,120})/);
    if (byPath) return byPath[1];
    const byQuery = parsed.searchParams.get('id');
    if (byQuery && /^[A-Za-z0-9_-]{10,120}$/.test(byQuery)) return byQuery;
  } catch {
    return null;
  }
  return null;
}

async function openDriveStream(fileId, rangeHeader = '') {
  const headers = { 'User-Agent': 'Faithify/0.1' };
  if (rangeHeader) headers.Range = rangeHeader;
  const primaryUrl = 'https://drive.usercontent.google.com/download?id=' + encodeURIComponent(fileId) + '&export=download&confirm=t';
  let response = await fetch(primaryUrl, { headers, redirect: 'follow' });
  const ct = (response.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('text/html')) {
    const html = await response.text();
    const confirmMatch = html.match(/name="confirm"\s+value="([^"]+)"/i);
    const uuidMatch = html.match(/name="uuid"\s+value="([^"]+)"/i);
    if (confirmMatch) {
      const retryUrl = new URL('https://drive.usercontent.google.com/download');
      retryUrl.searchParams.set('id', fileId);
      retryUrl.searchParams.set('export', 'download');
      retryUrl.searchParams.set('confirm', confirmMatch[1]);
      if (uuidMatch) retryUrl.searchParams.set('uuid', uuidMatch[1]);
      response = await fetch(retryUrl, { headers, redirect: 'follow' });
    }
  }
  const finalType = (response.headers.get('content-type') || '').toLowerCase();
  if (!response.ok || finalType.includes('text/html')) {
    throw Object.assign(new Error('Fichier Google Drive inaccessible. Vérifiez que le partage est réglé sur « Tous les utilisateurs disposant du lien ».'), { status: 400 });
  }
  return response;
}

async function hydrateDriveDb() {
  if (!DRIVE_DB_SOURCE || existsSync(DB_FILE)) return;
  const driveId = extractDriveId(DRIVE_DB_SOURCE);
  if (!driveId) throw new Error('FAITHIFY_DRIVE_DB_URL invalide : utilisez un lien ou ID Google Drive.');
  const response = await openDriveStream(driveId);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length < 100 || buffer.toString('ascii', 0, 15) !== 'SQLite format 3') {
    throw new Error('Le fichier téléchargé depuis Google Drive n’est pas une base SQLite valide.');
  }
  await writeFile(DB_FILE, buffer);
  console.log('Base SQLite chargée depuis Google Drive (' + Math.round(buffer.length / 1024) + ' Ko).');
}

async function initDb() {
  await Promise.all([mkdir(DATA,{recursive:true}),mkdir(AUDIO,{recursive:true}),mkdir(IMAGES,{recursive:true})]);
  await hydrateDriveDb();
  const database=new DatabaseSync(DB_FILE);
  database.exec(
    "PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;"+
    "CREATE TABLE IF NOT EXISTS churches(id TEXT PRIMARY KEY,name TEXT NOT NULL UNIQUE,active INTEGER NOT NULL DEFAULT 1,created_at TEXT NOT NULL);"+
    "CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT NOT NULL UNIQUE,name TEXT NOT NULL,role TEXT NOT NULL CHECK(role IN ('admin','publisher')),church_id TEXT REFERENCES churches(id),password_salt TEXT NOT NULL,password_hash TEXT NOT NULL,active INTEGER NOT NULL DEFAULT 1,created_at TEXT NOT NULL);"+
    "CREATE TABLE IF NOT EXISTS sermons(id TEXT PRIMARY KEY,title TEXT NOT NULL,speaker TEXT NOT NULL DEFAULT '',church_id TEXT NOT NULL REFERENCES churches(id),church_name TEXT NOT NULL,sermon_date TEXT,language TEXT,topics_json TEXT NOT NULL DEFAULT '[]',passage TEXT NOT NULL DEFAULT '',description TEXT NOT NULL DEFAULT '',audio_path TEXT NOT NULL,original_filename TEXT NOT NULL,duration_seconds INTEGER NOT NULL DEFAULT 0,audio_bytes INTEGER NOT NULL DEFAULT 0,mime_type TEXT NOT NULL,proof_path TEXT,proof_name TEXT,rights_confirmed INTEGER NOT NULL DEFAULT 0,status TEXT NOT NULL CHECK(status IN ('draft','published','unpublished')),uploaded_by TEXT REFERENCES users(id),created_at TEXT NOT NULL,updated_at TEXT NOT NULL,published_at TEXT);"+
    "CREATE INDEX IF NOT EXISTS sermons_status_date ON sermons(status,sermon_date DESC);"+
    "CREATE INDEX IF NOT EXISTS sermons_church ON sermons(church_id,status);"+
    "CREATE TABLE IF NOT EXISTS reports(id TEXT PRIMARY KEY,sermon_id TEXT NOT NULL REFERENCES sermons(id),reason TEXT NOT NULL,details TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','closed')),created_at TEXT NOT NULL,reviewed_by TEXT REFERENCES users(id),reviewer_note TEXT NOT NULL DEFAULT '');"+
    "CREATE TABLE IF NOT EXISTS topics(id TEXT PRIMARY KEY,name TEXT NOT NULL UNIQUE,active INTEGER NOT NULL DEFAULT 1,created_at TEXT NOT NULL);"+
    "CREATE TABLE IF NOT EXISTS topic_proposals(id TEXT PRIMARY KEY,name TEXT NOT NULL,normalized TEXT NOT NULL,proposed_by TEXT REFERENCES users(id),status TEXT NOT NULL DEFAULT 'pending',created_at TEXT NOT NULL,reviewed_by TEXT REFERENCES users(id));"+
    "CREATE TABLE IF NOT EXISTS audit_log(id TEXT PRIMARY KEY,actor_id TEXT REFERENCES users(id),event TEXT NOT NULL,subject_id TEXT,detail TEXT NOT NULL DEFAULT '',created_at TEXT NOT NULL);"
  );
  database.exec("CREATE TABLE IF NOT EXISTS listener_items(visitor TEXT NOT NULL,kind TEXT NOT NULL,item_key TEXT NOT NULL,position INTEGER NOT NULL DEFAULT 0,updated_at TEXT NOT NULL,PRIMARY KEY(visitor,kind,item_key)); CREATE INDEX IF NOT EXISTS listener_recent ON listener_items(visitor,kind,updated_at DESC);");
  if (!database.prepare('PRAGMA table_info(sermons)').all().some(column => column.name === 'cover_path')) database.exec('ALTER TABLE sermons ADD COLUMN cover_path TEXT');
  for (const name of ['Amour','Foi','Prière','Espérance','Famille']) {
    database.prepare('INSERT OR IGNORE INTO topics(id,name,created_at) VALUES(?,?,?)').run(slug(name),name,now());
  }
  if (!database.prepare('SELECT COUNT(*) AS n FROM churches').get().n) {
    database.prepare('INSERT INTO churches(id,name,created_at) VALUES(?,?,?)').run('rccg-zone-v','RCCG ZONE V',now());
  }
  if (!database.prepare('SELECT COUNT(*) AS n FROM users').get().n) {
    const configuredPassword=process.env.FAITHIFY_ADMIN_PASSWORD;
    const configuredEmail=process.env.FAITHIFY_ADMIN_EMAIL;
    if (process.env.NODE_ENV==='production' && (!configuredPassword || !configuredEmail)) {
      throw new Error('FAITHIFY_ADMIN_EMAIL et FAITHIFY_ADMIN_PASSWORD doivent être définis avant le premier démarrage en production.');
    }
    const password=configuredPassword || randomBytes(18).toString('base64url');
    const email=String(configuredEmail || 'admin@faithify.local').trim().toLowerCase();
    const salt=randomBytes(16).toString('hex');
    const hash=await scrypt(password,salt,64);
    database.prepare('INSERT INTO users(id,email,name,role,password_salt,password_hash,created_at) VALUES(?,?,?,?,?,?,?)')
      .run(randomUUID(),email,'Administrateur Faithify','admin',salt,hash.toString('hex'),now());
    if (process.env.NODE_ENV==='production') {
      console.log('Compte administrateur initial créé depuis la configuration sécurisée.');
    } else {
      console.log('\nCompte administrateur local créé (affiché une seule fois) :');
      console.log('Adresse : '+email);
      console.log('Mot de passe temporaire : '+password+'\n');
    }
  }
  await importAudioFolder(database);
  return database;
}

async function importAudioFolder(database) {
  const folder=path.join(ROOT,'Predication');
  if (!existsSync(folder)) return;
  const files=[];
  async function walk(dir) {
    for (const entry of await readdir(dir,{withFileTypes:true})) {
      const full=path.join(dir,entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (audioExt.has(path.extname(entry.name).toLowerCase())) files.push(full);
    }
  }
  await walk(folder);
  for (const file of files) {
    const filename=path.basename(file);
    if (database.prepare('SELECT id FROM sermons WHERE original_filename=?').get(filename)) continue;
    const info=await inspectAudio(file);
    const stem=path.basename(filename,path.extname(filename));
    const title=stem.split(/\s+-\s+RCCG/i)[0].trim()||stem;
    const church=(stem.match(/(RCCG\s+[^-]+?)(?:\s+-\s+Pasteur|$)/i)||[])[1]?.trim()||'Paroisse à préciser';
    const speaker=(stem.match(/(Pasteur(?:e)?\s+.+)$/i)||[])[1]?.trim()||'';
    const churchId=slug(church)||'paroisse-a-preciser';
    database.prepare('INSERT OR IGNORE INTO churches(id,name,created_at) VALUES(?,?,?)').run(churchId,church,now());
    database.prepare('INSERT INTO sermons(id,title,speaker,church_id,church_name,audio_path,original_filename,duration_seconds,audio_bytes,mime_type,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .run('import-'+slug(stem),title,speaker,churchId,church,path.resolve(file),filename,info.durationSeconds,info.bytes,info.mimeType,'draft',now(),now());
    console.log('Audio importé comme brouillon : '+filename+' ('+formatDuration(info.durationSeconds)+')');
  }
}

async function inspectAudio(file) {
  const info=await stat(file);
  const header=Buffer.alloc(64);
  const fs=await import('node:fs/promises');
  const handle=await fs.open(file,'r');
  try { await handle.read(header,0,64,0); } finally { await handle.close(); }
  const ext=path.extname(file).toLowerCase();
  let durationSeconds=0;
  if (ext==='.wav'&&header.toString('ascii',0,4)==='RIFF'&&header.toString('ascii',8,12)==='WAVE') {
    const rate=header.readUInt32LE(28);
    if (rate) durationSeconds=Math.floor((info.size-44)/rate);
  }
  return {bytes:info.size,durationSeconds,mimeType:mime[ext]||'application/octet-stream'};
}

function rowUser(row) {
  if (!row) return null;
  return {id:row.id,email:row.email,name:row.name,role:row.role,churchId:row.church_id||null,church:row.church_name||'',active:Boolean(row.active),createdAt:row.created_at};
}
function sermon(row) {
  const topics=JSON.parse(row.topics_json||'[]');
  const dateValue=row.sermon_date||'';
  return {
    id:row.id,title:row.title,speaker:row.speaker||'',church:row.church_name,churchId:row.church_id,
    date:dateValue?new Date(dateValue+'T00:00:00Z').toLocaleDateString('fr-FR'):'',
    dateValue,language:row.language||'',topics,topic:topics[0]||'',passage:row.passage||'',
    description:row.description||'',minutes:Math.max(1,Math.round((row.duration_seconds||0)/60)),
    durationSeconds:row.duration_seconds||0,durationLabel:formatDuration(row.duration_seconds||0),
    audioBytes:row.audio_bytes||0,originalFilename:row.original_filename,
    audioUrl:'/api/sermons/'+encodeURIComponent(row.id)+'/audio',
    audioSource:String(row.audio_path||'').startsWith('gdrive:')?'gdrive':'local',
    cover:coverFor(topics[0]),coverUrl:row.cover_path?'/api/sermons/'+encodeURIComponent(row.id)+'/cover':null,published:row.status==='published',
    authorized:Boolean(row.rights_confirmed),status:row.status,
    uploadedBy:row.uploaded_by||'',createdAt:row.created_at,publishedAt:row.published_at||''
  };
}
function publicSermon(row) {
  const item=sermon(row);
  delete item.uploadedBy;
  delete item.originalFilename;
  delete item.audioBytes;
  delete item.churchId;
  return item;
}

function cookies(req) {
  const parts=(req.headers.cookie||'').split(';').map(v=>v.trim());
  const item=parts.find(v=>v.startsWith(COOKIE+'='));
  return item?decodeURIComponent(item.slice(COOKIE.length+1)):'';
}
function currentUser(req) {
  const token=cookies(req);
  const session=sessions.get(token);
  if (!session||session.expires<Date.now()) { if(token)sessions.delete(token); return null; }
  return rowUser(db.prepare('SELECT u.*,c.name AS church_name FROM users u LEFT JOIN churches c ON c.id=u.church_id WHERE u.id=? AND u.active=1').get(session.userId));
}
function requireUser(req,res,roles=[]) {
  const user=currentUser(req);
  if(!user){error(res,401,'Connexion requise.');return null;}
  if(roles.length&&!roles.includes(user.role)){error(res,403,'Accès refusé.');return null;}
  return user;
}
function sameOrigin(req,res) {
  const origin=req.headers.origin;
  if(!origin)return true;
  const forwardedProto=String(req.headers['x-forwarded-proto']||'').split(',')[0].trim();
  const expected=(req.socket.encrypted||forwardedProto==='https'?'https':'http')+'://'+req.headers.host;
  if(origin!==expected&&!ALLOWED_ORIGINS.has(origin)){error(res,403,'Origine refusée.');return false;}
  return true;
}
function addCors(req,res) {
  const origin=req.headers.origin;
  if(!origin||!ALLOWED_ORIGINS.has(origin))return;
  res.setHeader('Access-Control-Allow-Origin',origin);
  res.setHeader('Access-Control-Allow-Credentials','true');
  res.setHeader('Access-Control-Allow-Methods','GET, HEAD, POST, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type, Range');
  res.setHeader('Access-Control-Expose-Headers','Accept-Ranges, Content-Range, Content-Length');
  res.setHeader('Vary','Origin');
}
function cookieAttributes(req) {
  const secure=req.socket.encrypted||req.headers['x-forwarded-proto']==='https'||/^https:\/\//i.test(req.headers.origin||'');
  return '; Path=/; HttpOnly; SameSite='+(secure?'None':'Strict')+(secure?'; Secure':'');
}
// Pseudonymous visitor cookie: listening remains possible without an account.
function visitorId(req,res) {
  const raw=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('faithify.visitor='));
  const candidate=raw?raw.slice('faithify.visitor='.length):'';
  if(/^[a-f0-9]{64}$/.test(candidate))return candidate;
  const id=randomBytes(32).toString('hex');
  res.setHeader('Set-Cookie','faithify.visitor='+id+cookieAttributes(req)+'; Max-Age=31536000');
  return id;
}
function visitorLibrary(visitor) {
  const rows=db.prepare('SELECT kind,item_key,position,updated_at FROM listener_items WHERE visitor=? ORDER BY updated_at DESC').all(visitor);
  const result={favorites:[],later:[],collections:[],speakers:[],history:[]};
  for(const r of rows){
    if(['favorite','later','progress'].includes(r.kind)){
      const found=db.prepare("SELECT id FROM sermons WHERE id=? AND status='published' AND rights_confirmed=1").get(r.item_key);
      if(!found)continue;
    }
    if(r.kind==='favorite')result.favorites.push(r.item_key);
    if(r.kind==='later')result.later.push(r.item_key);
    if(r.kind==='collection')result.collections.push(r.item_key);
    if(r.kind==='speaker')result.speakers.push(r.item_key);
    if(r.kind==='progress')result.history.push({id:r.item_key,position:r.position,updatedAt:r.updated_at});
  }
  return result;
}
async function bodyBuffer(req,limit) {
  const declared=Number(req.headers['content-length']||0);
  if(declared>limit)throw Object.assign(new Error('Requête trop volumineuse.'),{status:413});
  const chunks=[];let length=0;
  for await(const chunk of req){length+=chunk.length;if(length>limit)throw Object.assign(new Error('Requête trop volumineuse.'),{status:413});chunks.push(chunk);}
  return Buffer.concat(chunks,length);
}
async function bodyJson(req) {
  const data=await bodyBuffer(req,1024*1024);
  try{return JSON.parse(data.toString('utf8')||'{}');}
  catch{throw Object.assign(new Error('JSON invalide.'),{status:400});}
}
function multipart(buffer,contentType) {
  const match=contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
  if(!match)throw Object.assign(new Error('Formulaire multipart invalide.'),{status:400});
  const boundary=Buffer.from('--'+(match[1]||match[2]));
  const fields={},files={};let cursor=0;
  while(true){
    const start=buffer.indexOf(boundary,cursor);if(start<0)break;
    let headerStart=start+boundary.length;
    if(buffer[headerStart]===45&&buffer[headerStart+1]===45)break;
    if(buffer[headerStart]===13&&buffer[headerStart+1]===10)headerStart+=2;
    const headerEnd=buffer.indexOf(Buffer.from('\r\n\r\n'),headerStart);if(headerEnd<0)break;
    const next=buffer.indexOf(Buffer.concat([Buffer.from('\r\n'),boundary]),headerEnd+4);if(next<0)break;
    const headers=buffer.toString('utf8',headerStart,headerEnd);
    const disp=headers.match(/content-disposition:\s*form-data;([^\r\n]+)/i)?.[1]||'';
    const name=disp.match(/name="([^"]*)"/i)?.[1];
    const filename=disp.match(/filename="([^"]*)"/i)?.[1];
    const part=buffer.subarray(headerEnd+4,next);
    if(name&&filename!==undefined&&filename!==''){
      files[name]={filename:path.basename(filename.replaceAll('\\','/')),mimeType:headers.match(/content-type:\s*([^\r\n]+)/i)?.[1]?.trim()||'application/octet-stream',buffer:part};
    }else if(name){
      const value=part.toString('utf8');
      fields[name]=fields[name]===undefined?value:(Array.isArray(fields[name])?fields[name].concat(value):[fields[name],value]);
    }
    cursor=next+2;
  }
  return {fields,files};
}

function validAudio(file) {
  if(!file||!file.buffer.length)throw Object.assign(new Error('Fichier audio requis.'),{status:400});
  if(file.buffer.length>MAX_AUDIO)throw Object.assign(new Error('Fichier audio trop volumineux.'),{status:413});
  const ext=path.extname(file.filename).toLowerCase(),b=file.buffer;
  if(!audioExt.has(ext))throw Object.assign(new Error('Format audio non pris en charge.'),{status:415});
  const okay=ext==='.wav'?b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WAVE'
    :ext==='.flac'?b.toString('ascii',0,4)==='fLaC'
    :['.ogg','.oga','.opus'].includes(ext)?b.toString('ascii',0,4)==='OggS'
    :['.m4a','.mp4'].includes(ext)?b.toString('ascii',4,8)==='ftyp'
    :ext==='.mp3'?b.toString('ascii',0,3)==='ID3'||(b[0]===255&&(b[1]&224)===224)
    :ext==='.aac'?b[0]===255&&(b[1]&246)===240:true;
  if(!okay)throw Object.assign(new Error('Le contenu ne correspond pas à l’extension audio.'),{status:415});
  return ext;
}
function validImage(file) {
  if (!file || !file.buffer.length) throw Object.assign(new Error('Image vide.'), {status:400});
  if (file.buffer.length > MAX_IMAGE) throw Object.assign(new Error('Image trop volumineuse (5 Mo maximum).'), {status:413});
  const b=file.buffer, ext=path.extname(file.filename).toLowerCase();
  const okay=(['.jpg','.jpeg'].includes(ext)&&b.length>=3&&b[0]===0xff&&b[1]===0xd8&&b[2]===0xff)
    ||(ext==='.png'&&b.length>=8&&b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))
    ||(ext==='.webp'&&b.length>=12&&b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP');
  if(!okay)throw Object.assign(new Error('Image invalide : JPEG, PNG ou WebP uniquement.'),{status:415});
  return ext;
}
async function saveFile(file,folder,validator) {
  const ext=validator(file),name=randomUUID()+ext,target=path.join(folder,name);
  await writeFile(target,file.buffer,{flag:'wx'});
  return path.resolve(target);
}
function topicsFrom(value,existing) {
  if(value===undefined&&existing)return JSON.parse(existing.topics_json||'[]');
  try{const parsed=Array.isArray(value)?value:JSON.parse(value||'[]');return [...new Set(parsed.map(v=>String(v).trim()).filter(Boolean))].slice(0,10);}
  catch{return String(value||'').split(',').map(v=>v.trim()).filter(Boolean).slice(0,10);}
}

function churchForName(name) {
  const clean=String(name||'').trim().slice(0,120);
  if(!clean)throw Object.assign(new Error('Paroisse requise.'),{status:400});
  let row=db.prepare('SELECT id,name FROM churches WHERE lower(name)=lower(?) AND active=1').get(clean);
  if(!row){
    const id=slug(clean)||randomUUID();
    db.prepare('INSERT OR IGNORE INTO churches(id,name,created_at) VALUES(?,?,?)').run(id,clean,now());
    row=db.prepare('SELECT id,name FROM churches WHERE lower(name)=lower(?)').get(clean);
  }
  return row;
}

async function saveSermon(req,res,user,id,publish) {
  const type=req.headers['content-type']||'';
  const payload=await bodyBuffer(req,MAX_BODY);
  const parsed=multipart(payload,type);
  const fields=parsed.fields,files=parsed.files;
  const existing=id?db.prepare('SELECT * FROM sermons WHERE id=?').get(id):null;
  if(id&&!existing)return error(res,404,'Prédication introuvable.');
  if(existing&&user.role!=='admin'&&existing.church_id!==user.churchId)return error(res,403,'Cette prédication appartient à une autre paroisse.');
  if(existing&&existing.status==='published'&&user.role!=='admin')return error(res,409,'Retirez la publication avant de modifier cette prédication.');

  const church=user.role==='publisher'
    ?db.prepare('SELECT id,name FROM churches WHERE id=? AND active=1').get(user.churchId)
    :churchForName(fields.church||(existing&&existing.church_name));
  if(!church)return error(res,403,'Aucune paroisse active ne correspond à ce compte.');
  const title=String(fields.title||(existing&&existing.title)||'').trim().slice(0,180);
  const speaker=String(fields.speaker||(existing&&existing.speaker)||'').trim().slice(0,120);
  const date=String(fields.date||(existing&&existing.sermon_date)||'').trim();
  const language=String(fields.language||(existing&&existing.language)||'').trim();
  const topics=topicsFrom(fields.topics,existing);
  const passage=String(fields.passage||(existing&&existing.passage)||'').trim().slice(0,200);
  const description=String(fields.description||(existing&&existing.description)||'').trim().slice(0,1200);
  const consent=['true','on','1'].includes(String(fields.consent||'').toLowerCase())||Boolean(existing&&existing.rights_confirmed);
  const audio=files.audio;
  const audioDriveUrl=String(fields.audioDriveUrl||'').trim();
  const driveId=audioDriveUrl?extractDriveId(audioDriveUrl):null;
  if(audioDriveUrl&&!driveId)return error(res,400,'Lien Google Drive invalide.');
  const parsedDate=new Date(date+'T00:00:00Z');
  const validDate=/^\d{4}-\d{2}-\d{2}$/.test(date)&&!Number.isNaN(parsedDate.valueOf())&&parsedDate.toISOString().slice(0,10)===date;
  const approvedTopics=new Set(db.prepare('SELECT name FROM topics WHERE active=1').all().map(row=>norm(row.name)));
  if(publish&&(!title||!validDate||!language||!['Français','English'].includes(language)||!topics.length||topics.some(topic=>!approvedTopics.has(norm(topic)))||!consent))
    return error(res,400,'Titre, date, langue, thème(s) et confirmation des autorisations requis.');
  if(publish&&!audio&&!driveId&&!(existing&&existing.audio_path))return error(res,400,'Fichier audio ou lien Google Drive requis.');
  if(audio)validAudio(audio);
  if(files.cover)validImage(files.cover);

  let audioPath=existing?existing.audio_path:'',audioBytes=existing?existing.audio_bytes:0;
  let mimeType=existing?existing.mime_type:'',duration=existing?existing.duration_seconds:0;
  let filename=existing?existing.original_filename:'';
  if(audio){
    const ext=validAudio(audio);
    audioPath=await saveFile(audio,AUDIO,validAudio);
    audioBytes=audio.buffer.length;
    mimeType=mime[ext]||'application/octet-stream';
    filename=audio.filename;
    if(ext==='.wav'&&audio.buffer.length>=44){
      const byteRate=audio.buffer.readUInt32LE(28);
      duration=byteRate?Math.floor((audio.buffer.length-44)/byteRate):0;
    }
  }else if(driveId){
    const probe=await openDriveStream(driveId,'bytes=0-63');
    const rangeHeader=probe.headers.get('content-range')||'';
    const totalMatch=rangeHeader.match(/\/(\d+)$/);
    const disp=probe.headers.get('content-disposition')||'';
    const nameMatch=disp.match(/filename\*?=(?:UTF-8'')?"?([^";\r\n]+)"?/i);
    const detectedName=nameMatch?decodeURIComponent(nameMatch[1]):('google-drive-'+driveId);
    const ext=path.extname(detectedName).toLowerCase();
    const upstreamType=(probe.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
    if(probe.body)await probe.body.cancel().catch(()=>{});
    audioPath='gdrive:'+driveId;
    audioBytes=totalMatch?Number(totalMatch[1]):Number(probe.headers.get('content-length')||0);
    mimeType=(ext&&mime[ext])||(upstreamType&&upstreamType!=='application/octet-stream'?upstreamType:'audio/mpeg');
    filename=detectedName;
  }
  const proofPath=null,proofName=null;
  const idValue=existing?existing.id:randomUUID(),stamp=now();
  const status=publish?'published':'draft';
  const rights=publish&&consent?1:(existing?existing.rights_confirmed:0);
  const publishedAt=publish?(existing&&existing.published_at?existing.published_at:stamp):null;
  const sql='INSERT INTO sermons(id,title,speaker,church_id,church_name,sermon_date,language,topics_json,passage,description,audio_path,original_filename,duration_seconds,audio_bytes,mime_type,proof_path,proof_name,rights_confirmed,status,uploaded_by,created_at,updated_at,published_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) '+
    'ON CONFLICT(id) DO UPDATE SET title=excluded.title,speaker=excluded.speaker,church_id=excluded.church_id,church_name=excluded.church_name,sermon_date=excluded.sermon_date,language=excluded.language,topics_json=excluded.topics_json,passage=excluded.passage,description=excluded.description,audio_path=excluded.audio_path,original_filename=excluded.original_filename,duration_seconds=excluded.duration_seconds,audio_bytes=excluded.audio_bytes,mime_type=excluded.mime_type,proof_path=excluded.proof_path,proof_name=excluded.proof_name,rights_confirmed=excluded.rights_confirmed,status=excluded.status,uploaded_by=excluded.uploaded_by,updated_at=excluded.updated_at,published_at=excluded.published_at';
  db.prepare(sql).run(idValue,title||'Brouillon sans titre',speaker,church.id,church.name,date||null,language||null,JSON.stringify(topics),passage,description,audioPath,filename,duration,audioBytes,mimeType,proofPath,proofName,rights,status,user.id,existing?existing.created_at:stamp,stamp,publishedAt);
  if(files.cover){
    const coverPath=await saveFile(files.cover,IMAGES,validImage);
    db.prepare('UPDATE sermons SET cover_path=? WHERE id=?').run(path.basename(coverPath),idValue);
  }
  audit(user.id,publish?'sermon.published':'sermon.draft.saved',idValue,church.name);
  return send(res,existing?200:201,{sermon:sermon(db.prepare('SELECT * FROM sermons WHERE id=?').get(idValue))});
}

function publicSermons(url) {
  const rows=db.prepare("SELECT * FROM sermons WHERE status='published' AND rights_confirmed=1").all();
  const q=norm(url.searchParams.get('q'));
  const f={church:norm(url.searchParams.get('church')),speaker:norm(url.searchParams.get('speaker')),language:norm(url.searchParams.get('language')),topic:norm(url.searchParams.get('topic')),passage:norm(url.searchParams.get('passage')),from:url.searchParams.get('from')||'',to:url.searchParams.get('to')||''};
  const out=[];
  for(const row of rows){
    const topics=JSON.parse(row.topics_json||'[]');
    if(f.church&&norm(row.church_name)!==f.church)continue;
    if(f.speaker&&!norm(row.speaker).includes(f.speaker))continue;
    if(f.language&&norm(row.language)!==f.language)continue;
    if(f.topic&&!topics.some(v=>norm(v)===f.topic))continue;
    if(f.passage&&!norm(row.passage).includes(f.passage))continue;
    if(f.from&&row.sermon_date<f.from)continue;
    if(f.to&&row.sermon_date>f.to)continue;
    const corpus=norm([row.title,row.description,row.speaker,row.church_name,row.passage,topics.join(' ')].join(' '));
    const queryTerms=q.split(/\s+/).filter(Boolean);
    if(q&&!queryTerms.every(term=>corpus.includes(term)))continue;
    let score=0;
    if(q){if(norm(row.title)===q)score+=10;else if(norm(row.title).includes(q))score+=6;if(topics.some(v=>norm(v)===q))score+=5;if(norm(row.passage).includes(q))score+=4;if(norm(row.speaker).includes(q)||norm(row.church_name).includes(q))score+=2;if(norm(row.description).includes(q))score+=1;}
    out.push({row,score});
  }
  out.sort((a,b)=>b.score-a.score||String(b.row.sermon_date||'').localeCompare(String(a.row.sermon_date||'')));
  return out.map(item=>publicSermon(item.row));
}

function canViewAudio(row,user) {
  if(!row)return false;
  if(row.status==='published'&&row.rights_confirmed)return true;
  return Boolean(user&&(user.role==='admin'||(user.role==='publisher'&&user.churchId===row.church_id)));
}
async function streamAudio(req,res,row) {
  if(!canViewAudio(row,currentUser(req)))return error(res,404,'Audio introuvable.');
  if(String(row.audio_path||'').startsWith('gdrive:')){
    const driveId=row.audio_path.slice('gdrive:'.length);
    const upstream=await openDriveStream(driveId,req.method==='HEAD'?'bytes=0-0':(req.headers.range||''));
    const upstreamType=(upstream.headers.get('content-type')||'').split(';')[0].trim();
    const contentType=(row.mime_type&&row.mime_type!=='application/octet-stream')?row.mime_type:(upstreamType||'audio/mpeg');
    const outHeaders={'Content-Type':contentType,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Disposition':'inline'};
    const acceptRanges=upstream.headers.get('accept-ranges');
    const contentRange=upstream.headers.get('content-range');
    const contentLength=upstream.headers.get('content-length');
    if(acceptRanges)outHeaders['Accept-Ranges']=acceptRanges;
    if(contentRange)outHeaders['Content-Range']=contentRange;
    if(req.method==='HEAD'){
      if(upstream.body)await upstream.body.cancel().catch(()=>{});
      const total=contentRange&&contentRange.match(/\/(\d+)$/)?.[1];
      if(total)outHeaders['Content-Length']=total;
      res.writeHead(200,outHeaders);
      return res.end();
    }
    if(contentLength)outHeaders['Content-Length']=contentLength;
    res.writeHead(upstream.status===206?206:200,outHeaders);
    if(!upstream.body)return res.end();
    return Readable.fromWeb(upstream.body).pipe(res);
  }
  const file=path.isAbsolute(row.audio_path)?path.resolve(row.audio_path):path.resolve(ROOT,row.audio_path);
  const permittedRoots=[AUDIO,path.join(ROOT,'Predication')].map(dir=>path.resolve(dir)+path.sep);
  if(!permittedRoots.some(root=>file.startsWith(root)))return error(res,403,'Chemin audio invalide.');
  let info;
  try{info=await stat(file);}catch{return error(res,404,'Fichier audio introuvable.');}
  const headers={'Content-Type':row.mime_type||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Disposition':'inline','Content-Length':info.size};
  const range=req.headers.range;
  if(!range){res.writeHead(200,headers);if(req.method==='HEAD')return res.end();return createReadStream(file).pipe(res);}
  const m=range.match(/^bytes=(\d*)-(\d*)$/);
  if(!m){res.writeHead(416,{'Content-Range':'bytes */'+info.size});return res.end();}
  const start=m[1]?Number(m[1]):Math.max(0,info.size-Number(m[2]));
  const end=m[1]&&m[2]?Math.min(Number(m[2]),info.size-1):info.size-1;
  if(start>=info.size||end<start){res.writeHead(416,{'Content-Range':'bytes */'+info.size});return res.end();}
  headers['Content-Length']=end-start+1;
  headers['Content-Range']='bytes '+start+'-'+end+'/'+info.size;
  res.writeHead(206,headers);if(req.method==='HEAD')return res.end();
  return createReadStream(file,{start,end}).pipe(res);
}

async function serveStatic(req,res,pathname) {
  const routes={'/':['index.html','text/html; charset=utf-8'],'/index.html':['index.html','text/html; charset=utf-8'],'/app.js':['app.js','text/javascript; charset=utf-8'],'/config.js':['config.js','text/javascript; charset=utf-8'],'/styles.css':['styles.css','text/css; charset=utf-8'],'/faithify.png':['faithify.png','image/png'],'/assets/faithify-mark.svg':['assets/faithify-mark.svg','image/svg+xml'],'/assets/placeholder.svg':['assets/placeholder.svg','image/svg+xml']};
  const route=routes[pathname];
  if(!route)return error(res,404,'Page introuvable.');
  try{const file=path.join(ROOT,route[0]);const info=await stat(file);res.writeHead(200,{'Content-Type':route[1],'Content-Length':info.size,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});if(req.method==='HEAD')return res.end();return createReadStream(file).pipe(res);}
  catch{return error(res,404,'Fichier introuvable.');}
}

async function route(req,res) {
  addCors(req,res);
  const url=new URL(req.url,'http://localhost');
  const pathname=decodeURIComponent(url.pathname);
  if(req.method==='GET'||req.method==='HEAD'){
    if(pathname==='/api/health')return send(res,200,{ok:true,service:'faithify-local',now:now()});
    if(pathname==='/api/listener/library')return send(res,200,visitorLibrary(visitorId(req,res)),{'Cache-Control':'no-store'});
    if(pathname==='/api/auth/me')return send(res,200,{user:currentUser(req)});
    if(pathname==='/api/sermons'){
      const sermons=publicSermons(url);
      return send(res,200,{sermons,total:sermons.length});
    }
    if(pathname==='/api/topics'){
      const topics=db.prepare('SELECT name FROM topics WHERE active=1 ORDER BY name COLLATE NOCASE').all().map(row=>row.name);
      return send(res,200,{topics});
    }
    if(pathname==='/api/churches'){
      const churches=db.prepare("SELECT DISTINCT c.id,c.name FROM churches c JOIN sermons s ON s.church_id=c.id WHERE c.active=1 AND s.status='published' AND s.rights_confirmed=1 ORDER BY c.name").all();
      return send(res,200,{churches});
    }
    if(pathname==='/api/my/sermons'){
      const user=requireUser(req,res);if(!user)return;
      const rows=user.role==='admin'?db.prepare('SELECT * FROM sermons ORDER BY updated_at DESC').all():db.prepare('SELECT * FROM sermons WHERE church_id=? ORDER BY updated_at DESC').all(user.churchId);
      return send(res,200,{sermons:rows.map(sermon)});
    }
    if(pathname==='/api/admin/summary'){
      const user=requireUser(req,res,['admin']);if(!user)return;
      return send(res,200,{
        published:db.prepare("SELECT COUNT(*) AS n FROM sermons WHERE status='published' AND rights_confirmed=1").get().n,
        drafts:db.prepare("SELECT COUNT(*) AS n FROM sermons WHERE status='draft'").get().n,
        openReports:db.prepare("SELECT COUNT(*) AS n FROM reports WHERE status='open'").get().n,
        churches:db.prepare('SELECT COUNT(*) AS n FROM churches WHERE active=1').get().n
      });
    }
    if(pathname==='/api/admin/users'){
      const user=requireUser(req,res,['admin']);if(!user)return;
      const rows=db.prepare('SELECT u.*,c.name AS church_name FROM users u LEFT JOIN churches c ON c.id=u.church_id ORDER BY u.created_at').all();
      return send(res,200,{users:rows.map(rowUser)});
    }
    if(pathname==='/api/admin/churches'){
      const user=requireUser(req,res,['admin']);if(!user)return;
      return send(res,200,{churches:db.prepare('SELECT id,name,active,created_at AS createdAt FROM churches ORDER BY name').all()});
    }
    if(pathname==='/api/admin/reports'){
      const user=requireUser(req,res,['admin']);if(!user)return;
      const rows=db.prepare("SELECT r.*,s.title,s.church_name,s.status AS sermon_status FROM reports r JOIN sermons s ON s.id=r.sermon_id ORDER BY CASE r.status WHEN 'open' THEN 0 ELSE 1 END,r.created_at DESC").all();
      return send(res,200,{reports:rows});
    }
    if(pathname==='/api/admin/topic-proposals'){
      const user=requireUser(req,res,['admin']);if(!user)return;
      return send(res,200,{proposals:db.prepare('SELECT * FROM topic_proposals ORDER BY status,created_at DESC').all()});
    }
    if(pathname==='/api/admin/db-export'){
      const user=requireUser(req,res,['admin']);if(!user)return;
      const tmpDb=path.join(DATA,'export-'+randomUUID()+'.sqlite');
      const escaped=tmpDb.replaceAll("'","''");
      db.exec("VACUUM INTO '"+escaped+"'");
      const info=await stat(tmpDb);
      res.writeHead(200,{'Content-Type':'application/vnd.sqlite3','Content-Length':info.size,'Content-Disposition':'attachment; filename="faithify.sqlite"','Cache-Control':'no-store'});
      if(req.method==='HEAD'){await unlink(tmpDb).catch(()=>{});return res.end();}
      const stream=createReadStream(tmpDb);
      stream.on('close',()=>{unlink(tmpDb).catch(()=>{});});
      return stream.pipe(res);
    }
    const coverMatch=pathname.match(/^\/api\/sermons\/([^/]+)\/cover$/);
    if(coverMatch){
      const row=db.prepare('SELECT * FROM sermons WHERE id=?').get(coverMatch[1]);
      const user=currentUser(req);
      if(!row||!row.cover_path||!(row.status==='published'&&row.rights_confirmed||user&&(user.role==='admin'||user.churchId===row.church_id)))return error(res,404,'Image introuvable.');
      const filename=path.basename(row.cover_path);
      if(filename!==row.cover_path)return error(res,404,'Image introuvable.');
      const contentType={'.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp'}[path.extname(filename).toLowerCase()];
      if(!contentType)return error(res,404,'Image introuvable.');
      try {const file=path.join(IMAGES,filename),info=await stat(file);res.writeHead(200,{'Content-Type':contentType,'Content-Length':info.size,'Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff'});if(req.method==='HEAD')return res.end();return createReadStream(file).pipe(res);}catch{return error(res,404,'Image introuvable.');}
    }
    const audioMatch=pathname.match(/^\/api\/sermons\/([^/]+)\/audio$/);
    if(audioMatch){
      const row=db.prepare('SELECT * FROM sermons WHERE id=?').get(audioMatch[1]);
      if(!row)return error(res,404,'Prédication introuvable.');
      return streamAudio(req,res,row);
    }
    const sermonMatch=pathname.match(/^\/api\/sermons\/([^/]+)$/);
    if(sermonMatch){
      const row=db.prepare('SELECT * FROM sermons WHERE id=?').get(sermonMatch[1]);
      const user=currentUser(req);
      if(!row||!(row.status==='published'&&row.rights_confirmed||user&&(user.role==='admin'||user.churchId===row.church_id)))return error(res,404,'Prédication introuvable.');
      return send(res,200,{sermon:publicSermon(row)});
    }
    return serveStatic(req,res,pathname);
  }

  if(req.method==='OPTIONS'){res.writeHead(204,{'Allow':'GET, HEAD, POST, PATCH, OPTIONS'});return res.end();}
  if(!sameOrigin(req,res))return;

  if(pathname==='/api/listener/library'&&req.method==='POST'){
    const data=await bodyJson(req), kind=String(data.kind||''), key=String(data.key||'').trim();
    if(!['favorite','later','progress','collection','speaker'].includes(kind)||!key||key.length>180)return error(res,400,'Élément invalide.');
    if(['favorite','later','progress'].includes(kind)){
      if(!db.prepare("SELECT id FROM sermons WHERE id=? AND status='published' AND rights_confirmed=1").get(key))return error(res,404,'Prédication indisponible.');
    }else if(kind==='collection'){
      if(!db.prepare('SELECT id FROM topics WHERE name=? AND active=1').get(key))return error(res,404,'Thème indisponible.');
    }else if(!db.prepare("SELECT id FROM sermons WHERE speaker=? AND status='published' AND rights_confirmed=1 LIMIT 1").get(key))return error(res,404,'Prédicateur indisponible.');
    if(kind!=='progress'&&typeof data.active!=='boolean')return error(res,400,'État invalide.');
    if(kind==='progress'&&(!Number.isFinite(data.position)||data.position<0||data.position>86400))return error(res,400,'Position invalide.');
    const visitor=visitorId(req,res);
    if(kind!=='progress'&&!data.active)db.prepare('DELETE FROM listener_items WHERE visitor=? AND kind=? AND item_key=?').run(visitor,kind,key);
    else db.prepare('INSERT INTO listener_items(visitor,kind,item_key,position,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(visitor,kind,item_key) DO UPDATE SET position=excluded.position,updated_at=excluded.updated_at').run(visitor,kind,key,kind==='progress'?Math.floor(data.position):0,now());
    return send(res,200,{ok:true},{'Cache-Control':'no-store'});
  }
  if(pathname==='/api/auth/login'&&req.method==='POST'){
    const data=await bodyJson(req),email=String(data.email||'').trim().toLowerCase();
    const key=String(req.socket.remoteAddress)+':'+email;
    const attempt=failures.get(key)||{count:0,until:0};
    if(attempt.until>Date.now())return error(res,429,'Trop de tentatives. Réessaie dans quelques minutes.');
    const row=db.prepare('SELECT u.*,c.name AS church_name FROM users u LEFT JOIN churches c ON c.id=u.church_id WHERE lower(u.email)=?').get(email);
    const candidate=Buffer.from(await scrypt(String(data.password||''),row?row.password_salt:'invalid-salt',64));
    const stored=row?Buffer.from(row.password_hash,'hex'):Buffer.alloc(64);
    const valid=Boolean(row&&row.active&&candidate.length===stored.length&&timingSafeEqual(candidate,stored));
    if(!valid){
      attempt.count++;
      if(attempt.count>=5){attempt.count=0;attempt.until=Date.now()+15*60*1000;}
      failures.set(key,attempt);
      return error(res,401,'Identifiant ou mot de passe incorrect.');
    }
    failures.delete(key);
    const token=randomBytes(32).toString('base64url');
    sessions.set(token,{userId:row.id,expires:Date.now()+8*60*60*1000});
    audit(row.id,'auth.login');
    return send(res,200,{user:rowUser(row)},{'Set-Cookie':COOKIE+'='+encodeURIComponent(token)+cookieAttributes(req)+'; Max-Age=28800'});
  }
  if(pathname==='/api/auth/logout'&&req.method==='POST'){
    sessions.delete(cookies(req));
    return send(res,200,{ok:true},{'Set-Cookie':COOKIE+'='+cookieAttributes(req)+'; Max-Age=0'});
  }
  if(pathname==='/api/sermons'&&req.method==='POST'){
    const user=requireUser(req,res,['admin','publisher']);if(!user)return;
    return saveSermon(req,res,user,null,true);
  }
  if(pathname==='/api/my/drafts'&&req.method==='POST'){
    const user=requireUser(req,res,['admin','publisher']);if(!user)return;
    return saveSermon(req,res,user,null,false);
  }
  const draftMatch=pathname.match(/^\/api\/my\/sermons\/([^/]+)$/);
  if(draftMatch&&req.method==='PATCH'){
    const user=requireUser(req,res,['admin','publisher']);if(!user)return;
    return saveSermon(req,res,user,draftMatch[1],false);
  }
  const publishMatch=pathname.match(/^\/api\/my\/sermons\/([^/]+)\/publish$/);
  if(publishMatch&&req.method==='POST'){
    const user=requireUser(req,res,['admin','publisher']);if(!user)return;
    return saveSermon(req,res,user,publishMatch[1],true);
  }
  const ownerUnpublish=pathname.match(/^\/api\/my\/sermons\/([^/]+)\/unpublish$/);
  if(ownerUnpublish&&req.method==='POST'){
    const user=requireUser(req,res,['admin','publisher']);if(!user)return;
    const row=db.prepare('SELECT * FROM sermons WHERE id=?').get(ownerUnpublish[1]);
    if(!row)return error(res,404,'Prédication introuvable.');
    if(user.role!=='admin'&&row.church_id!==user.churchId)return error(res,403,'Cette prédication appartient à une autre paroisse.');
    db.prepare("UPDATE sermons SET status='unpublished',updated_at=? WHERE id=?").run(now(),row.id);
    audit(user.id,'sermon.unpublished',row.id,row.church_name);
    return send(res,200,{ok:true});
  }
  const unpublishMatch=pathname.match(/^\/api\/admin\/sermons\/([^/]+)\/unpublish$/);
  if(unpublishMatch&&req.method==='POST'){
    const user=requireUser(req,res,['admin']);if(!user)return;
    const result=db.prepare("UPDATE sermons SET status='unpublished',updated_at=? WHERE id=?").run(now(),unpublishMatch[1]);
    if(!result.changes)return error(res,404,'Prédication introuvable.');
    audit(user.id,'sermon.unpublished',unpublishMatch[1]);
    return send(res,200,{ok:true});
  }
  if(pathname==='/api/reports'&&req.method==='POST'){
    const data=await bodyJson(req);
    const row=db.prepare("SELECT id FROM sermons WHERE id=? AND status='published' AND rights_confirmed=1").get(String(data.sermonId||''));
    if(!row)return error(res,404,'Prédication introuvable.');
    const reason=String(data.reason||'').slice(0,80);
    if(!reason)return error(res,400,'Motif de signalement requis.');
    const id=randomUUID();
    db.prepare('INSERT INTO reports(id,sermon_id,reason,details,created_at) VALUES(?,?,?,?,?)').run(id,row.id,reason,String(data.details||'').slice(0,1200),now());
    audit(null,'report.created',id,row.id);
    return send(res,201,{reportId:id});
  }
  const reportMatch=pathname.match(/^\/api\/admin\/reports\/([^/]+)\/close$/);
  if(reportMatch&&req.method==='POST'){
    const user=requireUser(req,res,['admin']);if(!user)return;
    const data=await bodyJson(req),report=db.prepare('SELECT sermon_id FROM reports WHERE id=?').get(reportMatch[1]);
    if(!report)return error(res,404,'Signalement introuvable.');
    db.prepare("UPDATE reports SET status='closed',reviewed_by=?,reviewer_note=? WHERE id=?").run(user.id,String(data.note||'').slice(0,500),reportMatch[1]);
    if(data.unpublish)db.prepare("UPDATE sermons SET status='unpublished',updated_at=? WHERE id=?").run(now(),report.sermon_id);
    audit(user.id,data.unpublish?'report.closed_and_unpublished':'report.closed',reportMatch[1]);
    return send(res,200,{ok:true});
  }
  if(pathname==='/api/admin/users'&&req.method==='POST'){
    const user=requireUser(req,res,['admin']);if(!user)return;
    const data=await bodyJson(req),email=String(data.email||'').trim().toLowerCase(),name=String(data.name||'').trim(),churchId=String(data.churchId||'');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!name||!db.prepare('SELECT id FROM churches WHERE id=? AND active=1').get(churchId))return error(res,400,'Nom, e-mail et paroisse active requis.');
    if(db.prepare('SELECT id FROM users WHERE email=?').get(email))return error(res,409,'Cette adresse e-mail existe déjà.');
    const password=randomBytes(16).toString('base64url'),salt=randomBytes(16).toString('hex'),hash=await scrypt(password,salt,64),id=randomUUID();
    db.prepare('INSERT INTO users(id,email,name,role,church_id,password_salt,password_hash,created_at) VALUES(?,?,?,?,?,?,?,?)').run(id,email,name,'publisher',churchId,salt,hash.toString('hex'),now());
    audit(user.id,'user.created',id,churchId);
    const created=db.prepare('SELECT u.*,c.name AS church_name FROM users u LEFT JOIN churches c ON c.id=u.church_id WHERE u.id=?').get(id);
    return send(res,201,{user:rowUser(created),temporaryPassword:password});
  }
  const userMatch=pathname.match(/^\/api\/admin\/users\/([^/]+)$/);
  if(userMatch&&req.method==='PATCH'){
    const user=requireUser(req,res,['admin']);if(!user)return;
    const data=await bodyJson(req),active=Boolean(data.active);
    const result=db.prepare('UPDATE users SET active=? WHERE id=?').run(active?1:0,userMatch[1]);
    if(!result.changes)return error(res,404,'Compte introuvable.');
    audit(user.id,active?'user.activated':'user.suspended',userMatch[1]);
    return send(res,200,{ok:true,active});
  }
  if(pathname==='/api/admin/churches'&&req.method==='POST'){
    const user=requireUser(req,res,['admin']);if(!user)return;
    const data=await bodyJson(req),name=String(data.name||'').trim().slice(0,120);
    if(!name)return error(res,400,'Nom de paroisse requis.');
    const id=slug(name);
    db.prepare('INSERT OR IGNORE INTO churches(id,name,created_at) VALUES(?,?,?)').run(id,name,now());
    audit(user.id,'church.created',id,name);
    return send(res,201,db.prepare('SELECT id,name,active FROM churches WHERE id=?').get(id));
  }
  if(pathname==='/api/topic-proposals'&&req.method==='POST'){
    const user=requireUser(req,res,['admin','publisher']);if(!user)return;
    const data=await bodyJson(req),name=String(data.name||'').trim().slice(0,70);
    if(!name)return error(res,400,'Nom de thème requis.');
    if(db.prepare('SELECT id FROM topics WHERE lower(name)=lower(?) AND active=1').get(name))return error(res,409,'Ce thème existe déjà.');
    const id=randomUUID();
    db.prepare('INSERT INTO topic_proposals(id,name,normalized,proposed_by,created_at) VALUES(?,?,?,?,?)').run(id,name,norm(name),user.id,now());
    audit(user.id,'topic.proposed',id,name);
    return send(res,201,{id,status:'pending'});
  }
  const proposalMatch=pathname.match(/^\/api\/admin\/topic-proposals\/([^/]+)\/review$/);
  if(proposalMatch&&req.method==='POST'){
    const user=requireUser(req,res,['admin']);if(!user)return;
    const data=await bodyJson(req),proposal=db.prepare('SELECT * FROM topic_proposals WHERE id=?').get(proposalMatch[1]);
    if(!proposal)return error(res,404,'Proposition introuvable.');
    const approved=Boolean(data.approved);
    db.prepare('UPDATE topic_proposals SET status=?,reviewed_by=? WHERE id=?').run(approved?'approved':'rejected',user.id,proposal.id);
    if(approved)db.prepare('INSERT OR IGNORE INTO topics(id,name,created_at) VALUES(?,?,?)').run(slug(proposal.name),proposal.name,now());
    audit(user.id,approved?'topic.approved':'topic.rejected',proposal.id);
    return send(res,200,{ok:true,status:approved?'approved':'rejected'});
  }
  return error(res,404,'Route introuvable.');
}

const server=http.createServer((req,res)=>{
  route(req,res).catch(err=>{
    if(!res.headersSent)error(res,err.status||500,err.status?err.message:'Erreur interne du serveur.');
    else res.destroy();
    if(!err.status)console.error('Erreur API :',err);
  });
});
server.requestTimeout=30*60*1000;
server.headersTimeout=60*1000;
server.listen(PORT,HOST,()=>{
  console.log('Backend Faithify : http://'+HOST+':'+PORT);
  console.log('Base SQLite : '+DB_FILE);
  console.log('Limite audio : '+Math.round(MAX_AUDIO/(1024*1024))+' Mo.');
});
process.on('SIGINT',()=>server.close(()=>{db.close();process.exit(0);}));
process.on('SIGTERM',()=>server.close(()=>{db.close();process.exit(0);}));
