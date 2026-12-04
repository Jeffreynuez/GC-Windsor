#!/usr/bin/env node
/* GC Windsor - copy every image and video the site uses into assets/media/.

   Why: since December 2026 the site serves its media from this repo (Vercel),
   not from Cloudinary, whose free plan the client sites had outgrown. The
   originals stay on Cloudinary as a backup; nothing there is changed.

   What it does:
     1. runs the build with MEDIA_REMOTE=1 to list every Cloudinary URL the
        pages use (each is a Cloudinary id plus a transform such as
        f_auto,q_auto,w_1600), and adds the sizes main.js asks for at run time
        (customizer layers at w_800 and w_1200, spin frames at w_800 and w_1200)
     2. for each URL with no local copy yet: downloads the ORIGINAL from
        Cloudinary (no transform, so it costs no Cloudinary transformations)
        into .media-cache/ and makes the same version here with sharp
        (resize, crop, pad; WebP unless the transform asks for jpg or png).
        Videos are downloaded as Cloudinary already delivers them.
     3. writes data/media.json (Cloudinary URL -> /assets/media/... path),
        which scripts/build.js uses in place of the Cloudinary URL.

   Run it on a machine with sharp installed (npm i --no-save sharp), then
   npm run build. Already-made files are kept, so it is quick to rerun after a
   CMS upload. Usage: node scripts/media.js [--dry]

   Keep this file pure ASCII (see build.js). */
'use strict';
const fs = require('fs'), path = require('path'), https = require('https');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const CLOUD = 'dlgc3fj6w';
const BASE = 'https://res.cloudinary.com/' + CLOUD + '/';
const CACHE = path.join(ROOT, '.media-cache');
const MAP_FILE = path.join(ROOT, 'data', 'media.json');
const DRY = process.argv.includes('--dry');
const sharp = DRY ? null : require('sharp');

/* 1. the list */
const listFile = path.join(CACHE, 'used.json');
fs.mkdirSync(CACHE, { recursive: true });
execFileSync(process.execPath, [path.join(__dirname, 'build.js')], {
  cwd: ROOT, stdio: 'ignore', env: Object.assign({}, process.env, { MEDIA_REMOTE: '1', MEDIA_LIST: listFile })
});
const urls = new Set(JSON.parse(fs.readFileSync(listFile, 'utf8')));
for (const u of [...urls]) {
  if (/\/image\/upload\/f_auto,q_auto,w_1600\/gcwindsor\/swapper\//.test(u)) {
    urls.add(u.replace('w_1600', 'w_800'));
    urls.add(u.replace('w_1600', 'w_1200'));
  }
}
const spin = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'spin.json'), 'utf8'));
for (const k of spin.knots) {
  for (let i = 1; i <= k.count; i++) {
    const n = String(i).padStart(3, '0');
    for (const w of [800, 1200]) urls.add(BASE + 'image/upload/f_auto,q_auto:good,w_' + w + '/' + k.folder + '/f-' + n);
  }
}

/* 2. parse one URL into { kind, comps, version, id, ext } */
const PARAM = /^[a-z]{1,3}_[^/]*$/;
function parse(u) {
  const m = u.slice(BASE.length).match(/^(image|video|raw)\/upload\/(.*)$/);
  if (!m) throw new Error('not a ' + CLOUD + ' upload URL: ' + u);
  const segs = m[2].split('/');
  const comps = [];
  while (segs.length > 1 && segs[0].split(',').every(p => PARAM.test(p))) comps.push(segs.shift());
  let version = '';
  if (/^v\d+$/.test(segs[0])) version = segs.shift();
  let id = segs.join('/'), ext = '';
  const e = id.match(/\.([a-z0-9]{2,4})$/i);
  if (e) { ext = e[1].toLowerCase(); id = id.slice(0, -e[0].length); }
  return { kind: m[1], comps: comps.map(c => c.split(',')), version, id, ext };
}
const DROP = new Set(['f_auto', 'q_auto', 'q_auto:good', 'f_jpg', 'f_png', 'f_webp']);
function outPath(p) {
  const flat = [].concat(...p.comps);
  const slug = flat.filter(x => !DROP.has(x)).map(x => x.replace(/[_:]/g, '')).join('-');
  const ext = p.kind === 'video' ? 'mp4' : flat.includes('f_jpg') ? 'jpg' : flat.includes('f_png') ? 'png' : 'webp';
  return 'assets/media/' + p.id + (slug ? '/' + slug : '') + '.' + ext;
}

function get(url, file) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      if (res.statusCode !== 200) { res.resume(); return reject(new Error(res.statusCode + ' ' + url)); }
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const tmp = file + '.part', ws = fs.createWriteStream(tmp);
      res.pipe(ws);
      ws.on('finish', () => { try { fs.renameSync(tmp, file); resolve(file); } catch (e) { reject(e); } });
      ws.on('error', reject);
    }).on('error', reject);
  });
}

const inflight = new Map();   /* one download per original, however many sizes need it */
function original(p) {
  const name = p.id + (p.ext ? '.' + p.ext : '');
  const file = path.join(CACHE, 'orig', p.version || 'v0', name);
  if (fs.existsSync(file)) return Promise.resolve(file);
  if (!inflight.has(file)) inflight.set(file, get(BASE + p.kind + '/upload/' + (p.version ? p.version + '/' : '') + name, file));
  return inflight.get(file);
}

async function make(u, p, dest) {
  if (p.kind === 'video') return get(u, dest);           /* the delivered file, as is */
  /* b_auto: pad with the average color of the picture's outer edge */
  const edge = async img => {
    const r = await img.clone().raw().toBuffer({ resolveWithObject: true });
    const { width: W, height: H, channels: C } = r.info, d = r.data, sum = [0, 0, 0];
    let n = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (x > 1 && y > 1 && x < W - 2 && y < H - 2) continue;
      const i = (y * W + x) * C; sum[0] += d[i]; sum[1] += d[i + 1]; sum[2] += d[i + 2]; n++;
    }
    return { r: Math.round(sum[0] / n), g: Math.round(sum[1] / n), b: Math.round(sum[2] / n), alpha: 1 };
  };
  /* one step at a time, kept raw in between so nothing is re-compressed twice */
  const raw = async img => { const r = await img.raw().toBuffer({ resolveWithObject: true });
    return sharp(r.data, { raw: { width: r.info.width, height: r.info.height, channels: r.info.channels } }); };
  let im = await raw(sharp(await original(p), { limitInputPixels: false }).rotate());
  const flat = [].concat(...p.comps);
  for (const comp of p.comps) {
    const o = {};
    comp.forEach(x => { const i = x.indexOf('_'); o[x.slice(0, i)] = x.slice(i + 1); });
    const w = o.w ? +o.w : null;
    let h = o.h ? +o.h : null;
    if (!h && w && o.ar) { const r = o.ar.split(':'); h = Math.round(w * (r.length > 1 ? +r[1] / +r[0] : 1 / +r[0])); }
    if (o.c === 'crop') im = await raw(im.extract({ left: +o.x || 0, top: +o.y || 0, width: w, height: h }));
    else if (o.c === 'fill' && w && h) im = await raw(im.resize(w, h, { fit: 'cover', position: o.g === 'auto' ? sharp.strategy.attention : 'centre' }));
    else if (o.c === 'pad' && w && h) im = await raw(im.resize(w, h, { fit: 'contain', background: o.b === 'auto' ? await edge(im) : { r: 0, g: 0, b: 0, alpha: 0 } }));
    else if (w || h) im = await raw(im.resize(w, h, { fit: 'inside', withoutEnlargement: true }));
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const good = flat.includes('q_auto:good');
  if (flat.includes('f_jpg')) await im.jpeg({ quality: 82, mozjpeg: true }).toFile(dest);
  else if (flat.includes('f_png')) await im.png({ compressionLevel: 9 }).toFile(dest);
  else await im.webp({ quality: good ? 82 : 78, effort: 5 }).toFile(dest);
  return dest;
}

(async () => {
  const map = {};
  let made = 0, kept = 0, failed = 0;
  const list = [...urls].sort();
  const queue = list.slice();
  async function worker() {
    while (queue.length) {
      const u = queue.shift();
      let p;
      try { p = parse(u); } catch (e) { console.warn('skip', e.message); failed++; continue; }
      const rel = outPath(p), dest = path.join(ROOT, rel);
      map[u] = '/' + rel;
      if (fs.existsSync(dest)) { kept++; continue; }
      if (DRY) { console.log('would make', rel); continue; }
      try { await make(u, p, dest); made++; if (made % 100 === 0) console.log('made', made); }
      catch (e) { console.warn('FAILED', u, e.message); failed++; delete map[u]; }
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  const sorted = {};
  Object.keys(map).sort().forEach(k => { sorted[k] = map[k]; });
  if (!DRY) fs.writeFileSync(MAP_FILE, JSON.stringify(sorted, null, 1) + '\n');
  console.log('media:', list.length, 'urls,', made, 'made,', kept, 'already here,', failed, 'failed');
  if (failed) process.exitCode = 1;
})();
