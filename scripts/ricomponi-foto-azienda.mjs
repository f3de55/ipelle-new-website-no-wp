// Solo file immagine: il banner e il layout di Company restano quelli esistenti.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'public/media/elaborate');
const sourcePath = path.join(out, 'azienda-master-v3.png');
const source = await fs.readFile(sourcePath);
const meta = await sharp(source).metadata();
const split = Math.round(meta.width * 0.675);
const background = await sharp(source).extract({ left: 0, top: 0, width: split, height: meta.height }).toBuffer();
const portrait = await sharp(source)
  .extract({ left: split, top: 0, width: meta.width - split, height: meta.height })
  .toBuffer();
const profiles = [
  { name: 'mobile', media: '(max-width: 550px)', width: 390, height: 213, scale: 0.48, centro: 0.73 },
  { name: 'tablet', media: '(min-width: 551px) and (max-width: 1024px)', width: 768, height: 225, scale: 0.85, centro: 0.62 },
  { name: 'desktopXL', media: '(min-width: 2200px)', width: 2560, height: 303, scale: 1.25, centro: 0.59 },
  { name: 'desktopLargo', media: '(min-width: 1600px) and (max-width: 2199px)', width: 1920, height: 303, scale: 1.25, centro: 0.59 },
  { name: 'desktop', media: '(min-width: 1025px)', width: 1440, height: 303, scale: 1.25, centro: 0.59 },
];
try {
  const frames = JSON.parse(await fs.readFile(path.join(root, 'migrazione/revisione-v6/prima/misure.json'), 'utf8'));
  for (const p of profiles) p.height = frames.find((f) => f.pathname === '/azienda/' && f.viewport[0] === p.width)?.height ?? p.height;
} catch {
  /* Misure storiche come ripiego. */
}
const variants = [];
for (const profile of profiles) {
  const images = [];
  for (const width of [...new Set([profile.width, Math.min(3840, profile.width * 2)])]) {
    const height = Math.round((width * profile.height) / profile.width);
    const resized = await sharp(portrait)
      .resize({ height: Math.round(height * profile.scale) })
      .ensureAlpha()
      .toBuffer();
    const resizedMeta = await sharp(resized).metadata();
    const front =
      resizedMeta.height > height
        ? await sharp(resized)
            .extract({ left: 0, top: resizedMeta.height - height, width: resizedMeta.width, height })
            .toBuffer()
        : resized;
    const frontMeta = await sharp(front).metadata();
    // Il centro segue il contenitore del titolo (1140 px), non il bordo del monitor.
    const density = width / profile.width;
    const contentWidth = Math.min(profile.width - 40, 1140) * density;
    const contentLeft = (width - contentWidth) / 2;
    const subjectCenter = contentLeft + contentWidth * profile.centro;
    const foregroundLeft = Math.max(0, Math.min(width - frontMeta.width, Math.round(subjectCenter - frontMeta.width * 0.46)));
    const mask = Buffer.from(
      `<svg width="${frontMeta.width}" height="${frontMeta.height}"><defs><linearGradient id="sfuma"><stop offset="0" stop-color="white" stop-opacity="0"/><stop offset=".10" stop-color="white"/><stop offset=".94" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><linearGradient id="basso" x2="0" y2="1"><stop offset="0" stop-color="white"/><stop offset=".78" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="${profile.scale < 1 ? 0 : 1}"/></linearGradient><mask id="m"><rect width="100%" height="100%" fill="url(#basso)"/></mask></defs><rect width="100%" height="100%" fill="url(#sfuma)" mask="url(#m)"/></svg>`,
    );
    const foreground = await sharp(front)
      .composite([{ input: mask, blend: 'dest-in' }])
      .png()
      .toBuffer();
    const bitmap = await sharp(background)
      .resize(width, height, { fit: 'cover', position: 'centre' })
      .composite([
        {
          input: foreground,
          left: foregroundLeft,
          top: 0,
        },
      ])
      .webp({ quality: 90, effort: 5 })
      .toBuffer();
    const hash = createHash('sha256').update(bitmap).digest('hex').slice(0, 12);
    const filename = `azienda-banner-v6-${profile.name}-${hash}-${width}x${height}.webp`;
    await fs.writeFile(path.join(out, filename), bitmap);
    images.push({ src: `/media/elaborate/${filename}`, larghezza: width, altezza: height });
  }
  variants.push({ dispositivo: profile.name, media: profile.media, immagini: images });
}
const manifestPath = path.join(root, 'src/data/ritagli-immagini.json');
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
for (const pathname of ['/azienda/', '/en/company/']) manifest[`hero:/media/pagine/azienda-hero:${pathname}`] = variants;
const contactVariants = [];
if (!process.argv.includes('--solo-azienda')) {
  const contact = await fs.readFile(path.join(out, 'contatti-master-v3.png'));
  const contactMeta = await sharp(contact).metadata();
  for (const profile of [
    { name: 'mobile', media: '(max-width: 550px)', width: 350, height: 364.5 },
    { name: 'tablet', media: '(min-width: 551px) and (max-width: 1024px)', width: 728, height: 340 },
    { name: 'desktop', media: '(min-width: 1025px)', width: 1140, height: 344.5 },
  ]) {
    const ratio = profile.width / profile.height;
    const cropWidth = Math.min(contactMeta.width, Math.round(contactMeta.height * ratio));
    const cropHeight = Math.min(contactMeta.height, Math.round(cropWidth / ratio));
    const area = { left: contactMeta.width - cropWidth, top: Math.round((contactMeta.height - cropHeight) / 2), width: cropWidth, height: cropHeight };
    const images = [];
    for (const width of [profile.width, profile.width * 2]) {
      const height = Math.round(width / ratio);
      const bitmap = await sharp(contact).extract(area).resize(width, height).webp({ quality: 90, effort: 5 }).toBuffer();
      const hash = createHash('sha256').update(bitmap).digest('hex').slice(0, 12);
      const filename = `contatti-sede-v3-${profile.name}-${hash}-${width}x${height}.webp`;
      await fs.writeFile(path.join(out, filename), bitmap);
      images.push({ src: `/media/elaborate/${filename}`, larghezza: width, altezza: height });
    }
    contactVariants.push({ dispositivo: profile.name, media: profile.media, immagini: images });
  }
  manifest['sede:/media/pagine/contatti-recapiti:'] = contactVariants;
}
await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(
  JSON.stringify({
    source: sourcePath,
    profili: variants.length + contactVariants.length,
    immagini: variants.flatMap((v) => v.immagini).length + contactVariants.flatMap((v) => v.immagini).length,
  }),
);
