// Fotografie intere: nessuno scontorno delle persone. Estensione dei soli bordi di sfondo.
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { createHash } from 'node:crypto';
const root = path.resolve(import.meta.dirname, '..');
const manifestPath = path.join(root, 'src/data/ritagli-immagini.json');
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
const measures = JSON.parse(await fs.readFile(path.join(root, 'migrazione/revisione-v6/prima/misure.json'), 'utf8'));
const definitions = [
  { src: '/media/pagine/home-hero', name: 'home', path: '/', uso: 'home', focal: 0.34, center: 0.66, mobileCenter: 0.54 },
  { src: '/media/pagine/servizi-hero', name: 'servizi', path: '/servizi/', uso: 'hero', focal: 0.74, center: 0.66, mobileCenter: 0.55 },
  { src: '/media/pagine/prodotti-hero', name: 'prodotti', path: '/prodotti/', uso: 'hero', focal: 0.68, center: 0.67, mobileCenter: 0.58 },
  { src: '/media/pagine/mappa', name: 'contatti', path: '/contatti/', uso: 'hero', focal: 0.64, center: 0.68, mobileCenter: 0.55 },
];
const profiles = [
  { device: 'mobile', width: 320, media: '(max-width: 350px)' },
  { device: 'mobile', width: 390, media: '(min-width: 351px) and (max-width: 450px)' },
  { device: 'mobile', width: 550, media: '(min-width: 451px) and (max-width: 550px)' },
  { device: 'tablet', width: 768, media: '(min-width: 551px) and (max-width: 850px)' },
  { device: 'tablet', width: 1024, media: '(min-width: 851px) and (max-width: 1024px)' },
  { device: 'desktopXL', width: 3440, media: '(min-width: 3000px)' },
  { device: 'desktopXL', width: 2560, media: '(min-width: 2200px) and (max-width: 2999px)' },
  { device: 'desktopLargo', width: 1920, media: '(min-width: 1600px) and (max-width: 2199px)' },
  { device: 'desktop', width: 1440, media: '(min-width: 1025px) and (max-width: 1599px)' },
];
const out = path.join(root, 'public/media/elaborate'),
  report = [];
async function compose(source, meta, def, profile, width, height) {
  const density = width / profile.width,
    mobile = profile.device === 'mobile';
  const photoHeight = Math.max(
    1,
    Math.round(mobile && def.name === 'home' ? Math.min(height, width / 1.12) : mobile && def.name === 'contatti' ? Math.min(height, width / 1.9) : height),
  );
  const photoWidth = Math.round((photoHeight * meta.width) / meta.height);
  const photo = await sharp(source).resize(photoWidth, photoHeight).removeAlpha().toBuffer();
  const contentWidth = Math.min(profile.width - 40, 1140) * density;
  const center = mobile ? width * def.mobileCenter : (width - contentWidth) / 2 + contentWidth * def.center;
  const left = Math.round(center - photoWidth * def.focal),
    start = Math.max(0, -left),
    destinationLeft = Math.max(0, left);
  const visibleWidth = Math.min(photoWidth - start, width - destinationLeft);
  const mask = Buffer.from(
    `<svg width="${photoWidth}" height="${photoHeight}"><defs><linearGradient id="x"><stop offset="0" stop-color="white" stop-opacity="0"/><stop offset=".07" stop-color="white"/><stop offset=".96" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><linearGradient id="y" x2="0" y2="1"><stop offset="0" stop-color="white" stop-opacity="${photoHeight < height ? 0 : 1}"/><stop offset=".025" stop-color="white"/></linearGradient><mask id="m"><rect width="100%" height="100%" fill="url(#y)"/></mask></defs><rect width="100%" height="100%" fill="url(#x)" mask="url(#m)"/></svg>`,
  );
  const fullScene = await sharp(photo)
    .ensureAlpha()
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();
  const visible = await sharp(fullScene).extract({ left: start, top: 0, width: visibleWidth, height: photoHeight }).toBuffer();
  const backgroundFraction = def.name === 'home' ? 0.08 : def.name === 'prodotti' ? 0.4 : 0.3;
  return sharp(source)
    .extract({ left: 0, top: 0, width: Math.round(meta.width * backgroundFraction), height: meta.height })
    .resize(width, height, { fit: 'cover' })
    .composite([{ input: visible, left: destinationLeft, top: height - photoHeight }])
    .webp({ quality: 91, effort: 4 })
    .toBuffer();
}
for (const def of definitions) {
  const source = await fs.readFile(path.join(out, `${def.name}-master-v6.png`)),
    meta = await sharp(source).metadata(),
    variants = [];
  for (const profile of profiles) {
    const measured = measures.find((m) => m.pathname === def.path && m.viewport[0] === profile.width);
    if (!measured) throw Error(`Misure mancanti: ${def.path} ${profile.width}`);
    const images = [];
    for (const width of [...new Set([profile.width, Math.min(3840, profile.width * 2)])]) {
      const height = Math.round((width * measured.height) / profile.width);
      const bitmap = await compose(source, meta, def, profile, width, height);
      const hash = createHash('sha256').update(bitmap).digest('hex').slice(0, 12);
      const filename = `${def.name}-banner-v6-${profile.width}-${hash}-${width}x${height}.webp`;
      await fs.writeFile(path.join(out, filename), bitmap);
      images.push({ src: `/media/elaborate/${filename}`, larghezza: width, altezza: height });
    }
    variants.push({ dispositivo: profile.device, media: profile.media, immagini: images });
  }
  const keys = Object.keys(manifest).filter((key) => key.startsWith(`${def.uso}:${def.src}:`));
  for (const key of keys) manifest[key] = variants;
  report.push({ name: def.name, source: `public/media/elaborate/${def.name}-master-v6.png`, keys, variants });
}
await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
await fs.writeFile(path.join(root, 'migrazione/revisione-v6/esportazioni.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ banner: report.length, formati: report.reduce((n, r) => n + r.variants.length, 0), scontorni: 0 }));
