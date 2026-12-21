import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const statePath = path.join(os.tmpdir(), 'ipelle-anteprima/stato.json');
const state = JSON.parse((await fs.readFile(statePath, 'utf8')).replace(/^\uFEFF/, ''));
const local = `http://127.0.0.1:${state.port}`;
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

// Cloudflare offusca gli indirizzi email nell'HTML durante il transito.
// Decodificare solo questa trasformazione prima di confrontare le pagine.
function email(hex) {
  const bytes = Buffer.from(hex, 'hex');
  return Buffer.from(bytes.subarray(1).map((value) => value ^ bytes[0])).toString('utf8');
}
function normalize(html) {
  return html
    .replace(/href="\/cdn-cgi\/l\/email-protection#([0-9a-f]+)"/gi, (_, hex) => `href="mailto:${email(hex)}"`)
    .replace(/<span class="__cf_email__" data-cfemail="([0-9a-f]+)">.*?<\/span>/gi, (_, hex) => email(hex))
    .replace(/<script\b[^>]*src="\/cdn-cgi\/scripts\/[^\"]*email-decode\.min\.js"[^>]*><\/script>/gi, '');
}
async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw Error(`${response.status}: ${url}`);
  return response;
}

// Un tunnel appena creato impiega fino a un paio di minuti a comparire nel DNS: si riprova,
// svuotando la cache DNS di Windows che altrimenti ricorda la risposta «non esiste».
for (let tentativo = 1; ; tentativo++) {
  try {
    await get(state.url + '/');
    break;
  } catch (errore) {
    if (tentativo >= 18) throw errore;
    // Senza permessi di amministratore il comando fallisce: non è un motivo per fermarsi.
    if (process.platform === 'win32') {
      try {
        execFileSync('ipconfig', ['/flushdns'], { stdio: 'ignore' });
      } catch {}
    }
    await new Promise((fatto) => setTimeout(fatto, 10000));
  }
}

const assetGroups = new Map();
const pages = ['/', '/servizi/', '/prodotti/', '/azienda/', '/contatti/', '/en/'];
for (const pathname of pages) {
  const responses = await Promise.all([get(local + pathname), get(state.url + pathname)]);
  const [expected, actual] = await Promise.all(responses.map((response) => response.text()));
  if (actual.includes('/@vite/client')) throw Error(`Il tunnel serve ancora il server di sviluppo: ${pathname}`);
  const normalized = normalize(actual);
  if (expected !== normalized) {
    let index = 0;
    while (index < expected.length && index < normalized.length && expected[index] === normalized[index]) index++;
    throw Error(`HTML pubblico diverso dalla build locale: ${pathname}, posizione ${index}`);
  }
  for (const match of actual.matchAll(/\/(?:media|_astro)\/[^\s"'<>]+?\.(?:webp|svg|css|js)/g)) {
    const asset = match[0];
    const group = asset.replace(/-[a-f0-9]{12}-\d+x\d+\.webp$/, '');
    if (!assetGroups.has(group)) assetGroups.set(group, asset);
  }
}
const assets = [...assetGroups.values()];
// Confrontare i byte pubblici con i file della build, con concorrenza limitata.
for (let index = 0; index < assets.length; index += 6) {
  await Promise.all(
    assets.slice(index, index + 6).map(async (asset) => {
      const remote = Buffer.from(await (await get(state.url + asset)).arrayBuffer());
      const disk = await fs.readFile(path.join(root, 'dist/client', asset));
      if (sha256(remote) !== sha256(disk)) throw Error(`Asset pubblico diverso dalla build: ${asset}`);
    }),
  );
}
Object.assign(state, { verified: true, verifiedAt: new Date().toISOString(), verifiedPages: pages, verifiedAssets: assets });
await fs.writeFile(statePath, JSON.stringify(state, null, 2) + '\n');
console.log(JSON.stringify({ url: state.url, pagineVerificate: pages.length, assetVerificati: assets.length, buildPubblicaCorrispondente: true }));
