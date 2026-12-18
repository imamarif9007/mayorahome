import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';

const dataDir = path.resolve('data');
const partsDir = path.join(dataDir, 'parts');
fs.mkdirSync(partsDir, { recursive: true });

const SLOTS = {
  agn:   { file: 'slot_agn.csv',    enc: 'utf8'   },
  mxKbm: { file: 'slot_mx_kbm.txt', enc: 'latin1' },
  mxBjr: { file: 'slot_mx_bjr.txt', enc: 'latin1' },
  epr:   { file: 'slot_epr.csv',    enc: 'utf8'   },
  edi:   { file: 'slot_edi.csv',    enc: 'utf8'   },
};

const metaPath = path.join(dataDir, 'meta.json');
const meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, 'utf8')) : {};
const cfgPath = path.join(dataDir, 'config.json');
const cfg = fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, 'utf8')) : null;
const mapPath = path.join(dataDir, 'mapping.txt');
const mapTxt = fs.existsSync(mapPath) ? fs.readFileSync(mapPath, 'utf8') : '';

const vers = {};
for (const [slot, info] of Object.entries(SLOTS)) {
  const fpath = path.join(dataDir, info.file);
  if (!fs.existsSync(fpath)) continue;
  let raw = fs.readFileSync(fpath, info.enc);
  if (raw.charCodeAt(0) === 0xFEFF) raw = raw.slice(1);

  const gz = zlib.gzipSync(Buffer.from(raw, 'utf8'), { level: 6 });
  const b64 = gz.toString('base64');
  const ver = crypto.createHash('sha1').update(gz).digest('hex').slice(0, 10);
  vers[slot] = ver;

  const partObj = {
    slot,
    ver,
    origName: meta[slot]?.origName || info.file,
    updatedAt: meta[slot]?.updatedAt || '',
    gzB64: b64,
  };
  fs.writeFileSync(path.join(partsDir, `${slot}.json`), JSON.stringify(partObj));
  console.log(`Built ${slot}: raw=${Buffer.byteLength(raw)}B -> part=${b64.length}B (ver=${ver})`);
}

const builtAt = new Date().toLocaleString('id-ID', {
  timeZone: 'Asia/Jakarta',
  day: '2-digit', month: '2-digit', year: 'numeric',
  hour: '2-digit', minute: '2-digit',
}).replace('.', ':') + ' WIB';

const manifest = {
  ok: true,
  builtAt,
  meta,
  vers,
  cfg,
  map: mapTxt,
};
fs.writeFileSync(path.join(dataDir, 'manifest.json'), JSON.stringify(manifest));
console.log('Manifest updated at', builtAt);
