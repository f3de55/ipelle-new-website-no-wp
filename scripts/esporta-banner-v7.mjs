// Una sola foto per banner: esclusivamente ritaglio e ridimensionamento.
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { createHash } from 'node:crypto';
const root = path.resolve(import.meta.dirname, '..');
const manifestPath = path.join(root, 'src/data/ritagli-immagini.json');
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
const frames = JSON.parse(await fs.readFile(path.join(root, 'migrazione/revisione-v7/riquadri.json'), 'utf8'));
const definitions = {
  '/media/pagine/prodotti-hero': { name: 'prodotti', x: 0.7, y: 0.67 },
  '/media/pagine/mappa': { name: 'contatti', x: 0.69, y: 0.55 },
  '/media/pagine/eventi-hero': { name: 'eventi', x: 0.7, y: 0.52 },
};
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
  sources = new Map(),
  written = new Set(),
  rendered = new Map(),
  report = [];
for (const key of Object.keys(manifest)) {
  const [, src, pathname] = key.split(':'),
    def = definitions[src];
  if (!def || !key.startsWith('hero:')) continue;
  if (!sources.has(src)) {
    const file = path.join(out, `${def.name}-master-v7.png`),
      buffer = await fs.readFile(file);
    sources.set(src, { buffer, meta: await sharp(buffer).metadata() });
  }
  const { buffer, meta } = sources.get(src),
    variants = [];
  for (const profile of profiles) {
    const frame = frames.find((f) => f.pathname === pathname && f.viewport[0] === profile.width);
    if (!frame) throw Error(`Riquadro mancante ${pathname} ${profile.width}`);
    const ratio = profile.width / frame.height;
    const cropWidth = Math.min(meta.width, Math.round(meta.height * ratio));
    const cropHeight = Math.min(meta.height, Math.round(cropWidth / ratio));
    const crop = {
      left: Math.max(0, Math.min(meta.width - cropWidth, Math.round(meta.width * def.x - cropWidth / 2))),
      top: Math.max(0, Math.min(meta.height - cropHeight, Math.round(meta.height * def.y - cropHeight / 2))),
      width: cropWidth,
      height: cropHeight,
    };
    const images = [];
    for (const width of [...new Set([profile.width, Math.min(3840, profile.width * 2)])]) {
      const height = Math.round(width / ratio);
      const renderKey = JSON.stringify({ src, crop, width, height });
      if (rendered.has(renderKey)) {
        images.push(rendered.get(renderKey));
        continue;
      }
      const bitmap = await sharp(buffer).extract(crop).resize(width, height).webp({ quality: 92, effort: 4 }).toBuffer();
      const hash = createHash('sha256').update(bitmap).digest('hex').slice(0, 12),
        filename = `${def.name}-banner-v7-${hash}-${width}x${height}.webp`;
      if (!written.has(filename)) {
        await fs.writeFile(path.join(out, filename), bitmap);
        written.add(filename);
      }
      const image = { src: `/media/elaborate/${filename}`, larghezza: width, altezza: height };
      rendered.set(renderKey, image);
      images.push(image);
    }
    variants.push({ dispositivo: profile.device, media: profile.media, immagini: images });
    report.push({ key, referenceWidth: profile.width, crop, images });
  }
  manifest[key] = variants;
}
await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
await fs.writeFile(path.join(root, 'migrazione/revisione-v7/ritagli.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ immagini: written.size, riquadri: report.length, immaginiSovrapposte: 0, riempimentiLaterali: 0 }));
