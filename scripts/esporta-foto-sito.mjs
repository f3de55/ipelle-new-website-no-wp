// Riesporta le fotografie ritoccate dentro i riquadri esistenti, senza cambiare layout.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const config = JSON.parse(await fs.readFile(path.join(root, 'scripts/ritagli-immagini.json'), 'utf8'));
const manifestPath = path.join(root, 'src/data/ritagli-immagini.json');
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
const out = path.join(root, 'public/media/elaborate');
const media = {
  mobile: '(max-width: 550px)',
  tablet: '(min-width: 551px) and (max-width: 1024px)',
  desktopXL: '(min-width: 2200px)',
  desktopLargo: '(min-width: 1600px) and (max-width: 2199px)',
  desktop: '(min-width: 1025px)',
};
const prepared = new Map();
const recipes = {
  '/media/pagine/home-hero': { name: 'home', cut: [0.52, 0.9], center: 0.69, scale: 0.94 },
  '/media/pagine/servizi-hero': { name: 'servizi', cut: [0.54, 0.87], center: 0.68, scale: 0.93 },
  '/media/pagine/prodotti-hero': { name: 'prodotti', cut: [0.57, 0.88], center: 0.68, scale: 0.93 },
  '/media/pagine/eventi-hero': { name: 'eventi', center: 0.85, scale: 0.96 },
  '/media/pagine/contatti-recapiti': { name: 'contatti', cut: [0.29, 0.96], center: 0.71, scale: 0.94 },
  '/media/pagine/mappa': { name: 'contatti', cut: [0.29, 0.96], center: 0.68, scale: 0.94 },
  '/media/eventi/expobiomasa-2025-sfondo': { name: 'eventi', center: 0.8, scale: 0.92 },
  '/media/eventi/smart-building-sfondo': { name: 'smart-building', event: true, center: 0.82, scale: 0.9, background: [0, 0, 0.16, 0.1], bgBrightness: 0.65 },
  '/media/eventi/host-2025-sfondo': { name: 'host', event: true, center: 0.8, scale: 0.9, background: [0, 0, 0.9, 0.25], bgBrightness: 0.65 },
  '/media/eventi/klimahouse-2025-sfondo': { name: 'klimahouse', event: true, center: 0.8, scale: 0.9, background: [0, 0, 0.27, 0.13], bgBrightness: 0.65 },
};
const squareMasters = {
  '/media/prodotti/meccanica-specializzata': 'card-meccanica',
  '/media/categorie/meccanica-specializzata': 'card-meccanica',
  '/media/prodotti/ventilatori': 'card-ventilatori',
};
const report = [];

async function prepare(recipe) {
  if (prepared.has(recipe.name)) return prepared.get(recipe.name);
  const buffer = await fs.readFile(path.join(out, `${recipe.name}-master-v5.png`));
  const { width, height } = await sharp(buffer).metadata();
  const cutout = await fs.readFile(path.join(out, `${recipe.name}-soggetto-master-v5.png`));
  if (!(await sharp(cutout).metadata()).hasAlpha) throw Error(`Scontorno privo di trasparenza: ${recipe.name}`);
  const foreground = await sharp(cutout).trim({ threshold: 8 }).toBuffer();
  const foregroundMeta = await sharp(foreground).metadata();
  const [bx, by, bw, bh] = recipe.background ?? [0, 0, recipe.name === 'contatti' ? 0.28 : 0.38, 1];
  const background = await sharp(buffer)
    .extract({ left: Math.round(width * bx), top: Math.round(height * by), width: Math.round(width * bw), height: Math.round(height * bh) })
    .modulate({ brightness: recipe.bgBrightness ?? 1 })
    .toBuffer();
  const result = { foreground, background, ratio: foregroundMeta.width / foregroundMeta.height };
  prepared.set(recipe.name, result);
  return result;
}

async function compose(recipe, device, width, height, referenceWidth) {
  const { foreground, background, ratio } = await prepare(recipe);
  const mobile = device === 'mobile';
  const eventPhoto = recipe.event || recipe.name === 'eventi';
  const homeMobile = mobile && recipe.name === 'home';
  const density = width / referenceWidth;
  const contentWidth = Math.min(referenceWidth - 40, 1140) * density;
  const subjectCenter = mobile
    ? width * (homeMobile ? 0.72 : eventPhoto ? 0.82 : recipe.name === 'contatti' ? 0.65 : 0.7)
    : (width - contentWidth) / 2 + contentWidth * recipe.center;
  const maxFrontWidth =
    width * (homeMobile ? 0.58 : mobile ? (recipe.name === 'contatti' ? 0.48 : 0.6) : device === 'tablet' ? (eventPhoto ? 0.34 : 0.58) : 0.75);
  const maxFrontHeight = mobile && eventPhoto ? height * 0.3 : height * Math.min(recipe.scale, recipe.name === 'contatti' ? 0.8 : 0.9);
  const frontHeight = Math.round(Math.min(maxFrontHeight, maxFrontWidth / ratio));
  const front = await sharp(foreground).resize({ height: frontHeight }).ensureAlpha().toBuffer();
  const meta = await sharp(front).metadata();
  const left = Math.max(0, Math.min(width - meta.width - Math.round(width * 0.035), Math.round(subjectCenter - meta.width / 2)));
  const top = Math.max(0, height - meta.height - (recipe.name === 'contatti' ? Math.round(height * 0.06) : 0));
  return sharp(background)
    .resize(width, height, { fit: 'cover' })
    .composite([{ input: front, left, top }])
    .webp({ quality: 90, effort: 4 })
    .toBuffer();
}

async function original(src) {
  const directory = path.join(root, 'public', path.posix.dirname(src));
  const prefix = path.posix.basename(src) + '-';
  const names = (await fs.readdir(directory)).filter((name) => name.startsWith(prefix) && /^\d+\.webp$/.test(name.slice(prefix.length)));
  names.sort((a, b) => Number(b.slice(prefix.length, -5)) - Number(a.slice(prefix.length, -5)));
  return fs.readFile(path.join(directory, names[0]));
}

for (const target of config) {
  const recipe = recipes[target.src];
  const cardMaster = squareMasters[target.src];
  const ordinary = ['prodotto', 'tecnologia', 'ritratto'].includes(target.uso);
  if (!recipe && !cardMaster && !ordinary) continue;
  const profiles =
    recipe && ['hero', 'home'].includes(target.uso)
      ? [
          { device: 'mobile', width: 320, media: '(max-width: 350px)' },
          { device: 'mobile', width: 390, media: '(min-width: 351px) and (max-width: 450px)' },
          { device: 'mobile', width: 550, media: '(min-width: 451px) and (max-width: 550px)' },
          { device: 'tablet', width: 768, media: '(min-width: 551px) and (max-width: 850px)' },
          { device: 'tablet', width: 1024, media: '(min-width: 851px) and (max-width: 1024px)' },
          { device: 'desktopXL', width: 3440, media: '(min-width: 3000px)' },
          { device: 'desktopXL', width: 2560, media: '(min-width: 2200px) and (max-width: 2999px)' },
          { device: 'desktopLargo', width: 1920, media: media.desktopLargo },
          { device: 'desktop', width: 1440, media: media.desktop },
        ]
      : ['mobile', 'tablet', 'desktop'].map((device) => ({ device, media: media[device] }));
  const source = recipe ? null : cardMaster ? await fs.readFile(path.join(out, `${cardMaster}-master-v5.png`)) : await original(target.src);
  const metadata = source ? await sharp(source).metadata() : null;
  const variants = [];
  for (const profile of profiles) {
    const device = profile.device;
    const reference = target.riquadri[device] ?? [device === 'desktopXL' ? 2560 : 1920, target.riquadri.desktop[1]];
    const frameWidth = profile.width ?? reference[0],
      frameHeight = reference[1];
    const widths = ordinary ? [400, 720, 1080] : [...new Set([Math.round(frameWidth), Math.min(3840, Math.round(frameWidth * 2))])];
    const images = [];
    for (const width of widths) {
      const height = Math.round((width * frameHeight) / frameWidth);
      let bitmap;
      if (recipe) bitmap = await compose(recipe, device, width, height, frameWidth);
      else {
        const ratio = frameWidth / frameHeight;
        const cropWidth = Math.min(metadata.width, Math.round(metadata.height * ratio));
        const cropHeight = Math.min(metadata.height, Math.round(cropWidth / ratio));
        const centerX = target.src.includes('elettronica') ? 0.57 : 0.5;
        bitmap = await sharp(source)
          .extract({
            left: Math.max(0, Math.min(metadata.width - cropWidth, Math.round(metadata.width * centerX - cropWidth / 2))),
            top: Math.round((metadata.height - cropHeight) / 2),
            width: cropWidth,
            height: cropHeight,
          })
          .resize(width, height)
          .webp({ quality: 90, effort: 4 })
          .toBuffer();
      }
      const hash = createHash('sha256').update(bitmap).digest('hex').slice(0, 12);
      const filename = `${target.src.split('/').slice(-2).join('-')}-v5-${device}-${hash}-${width}x${height}.webp`;
      await fs.writeFile(path.join(out, filename), bitmap);
      images.push({ src: `/media/elaborate/${filename}`, larghezza: width, altezza: height });
    }
    variants.push({ dispositivo: device, media: profile.media, immagini: images });
  }
  const key = `${target.uso}:${target.src}:${target.percorso ?? ''}`;
  manifest[key] = variants;
  report.push({ key, master: recipe?.name ?? cardMaster ?? target.src, variants });
}
await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
await fs.writeFile(path.join(root, 'migrazione/revisione-completa/esportazioni-v5.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ inquadrature: report.length, profili: report.reduce((total, item) => total + item.variants.length, 0), layoutModificati: 0 }));
