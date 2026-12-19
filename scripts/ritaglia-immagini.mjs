// Ritagli sul soggetto, senza margini aggiunti. Ogni dispositivo ha la sua inquadratura.
// node scripts/ritaglia-immagini.mjs [--backup=backup-immagini/<cartella>]
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const absolute = (relative) => path.join(root, relative);
const hash = (buffer) => createHash('sha256').update(buffer).digest('hex');
const config = JSON.parse(await fs.readFile(absolute('scripts/ritagli-immagini.json'), 'utf8'));
const providedBackup = process.argv.find((arg) => arg.startsWith('--backup='))?.slice(9);
const backup = absolute(providedBackup ?? `backup-immagini/${new Date().toISOString().replaceAll(':', '-').replace(/\..+/, '')}`);

async function* files(directory) {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) yield* files(file);
    else yield file;
  }
}
if (!providedBackup) {
  const manifest = [];
  for (const directory of ['public', 'data']) {
    try {
      await fs.access(absolute(directory));
    } catch (error) {
      if (error.code === 'ENOENT') continue;
      throw error;
    }
    for await (const file of files(absolute(directory))) {
      if (!/\.(avif|webp|jpe?g|png|gif|svg|ico|tiff?|bmp)$/i.test(file)) continue;
      const relative = path.relative(root, file);
      const buffer = await fs.readFile(file);
      const destination = path.join(backup, relative);
      await fs.mkdir(path.dirname(destination), { recursive: true });
      await fs.writeFile(destination, buffer);
      if (hash(await fs.readFile(destination)) !== hash(buffer)) throw Error(`Backup non valido: ${relative}`);
      manifest.push({ file: relative, bytes: buffer.length, sha256: hash(buffer) });
    }
  }
  await fs.writeFile(path.join(backup, 'manifest.json'), JSON.stringify({ createdAt: new Date().toISOString(), files: manifest }, null, 2));
}
const backupManifest = JSON.parse(await fs.readFile(path.join(backup, 'manifest.json'), 'utf8'));
const originals = new Map();
for (const target of config) {
  if (originals.has(target.src)) continue;
  const prefix = `public${target.src}-`.replaceAll('\\', '/');
  const variants = backupManifest.files
    .filter((item) => {
      const name = item.file.replaceAll('\\', '/');
      return name.startsWith(prefix) && /^\d+\.webp$/.test(name.slice(prefix.length));
    })
    .sort((a, b) => Number(b.file.replace(/.*-(\d+)\.webp$/, '$1')) - Number(a.file.replace(/.*-(\d+)\.webp$/, '$1')));
  if (!variants.length) throw Error(`Sorgente mancante nel backup: ${target.src}`);
  const source = variants[0];
  const buffer = await fs.readFile(path.join(backup, source.file));
  if (hash(buffer) !== source.sha256) throw Error(`Sorgente alterata nel backup: ${source.file}`);
  originals.set(target.src, { buffer, metadata: await sharp(buffer).metadata(), file: source.file });
}

const media = {
  mobile: '(max-width: 550px)',
  tablet: '(min-width: 551px) and (max-width: 1024px)',
  desktop: '(min-width: 1025px)',
  desktopLargo: '(min-width: 1600px) and (max-width: 2199px)',
  desktopXL: '(min-width: 2200px)',
};
const widths = {
  mobile: [390, 550, 780, 1100],
  tablet: [768, 1024, 1536, 2048],
  desktop: [1280, 1440, 1920, 2560],
  desktopLargo: [1600, 1920, 2560],
  desktopXL: [2240, 2560, 3200],
};
const output = absolute('public/media/ritagli');
await fs.mkdir(output, { recursive: true });
const generated = new Map();
const manifest = {};
const report = [];
for (const target of config) {
  const original = originals.get(target.src);
  const { width: originalWidth, height: originalHeight } = original.metadata;
  const key = `${target.uso}:${target.src}:${target.percorso ?? ''}`;
  const variants = [];
  const devices = target.uso === 'hero' ? ['mobile', 'tablet', 'desktopXL', 'desktopLargo', 'desktop'] : ['mobile', 'tablet', 'desktop'];
  for (const device of devices) {
    // Oltre 1180 px il contenuto del banner ha larghezza massima fissa: l'altezza
    // misurata resta uguale. Servire un ritaglio piu panoramico evita nuovi tagli
    // verticali da object-fit sui monitor larghi, soprattutto nei ritratti.
    const [frameWidth, frameHeight] = target.riquadri[device] ?? [device === 'desktopXL' ? 2560 : 1920, target.riquadri.desktop[1]];
    const ratio = frameWidth / frameHeight;
    const framing = target.dispositivi?.[device] ?? (device.startsWith('desktop') ? target.dispositivi?.desktop : undefined) ?? {};
    const [x, y] = framing.centro ?? target.centro ?? [0.5, 0.5];
    const zoom = framing.zoom ?? target.zoom ?? 1;
    const composition = framing.composizione === 'ritratto' && ratio > (originalWidth / originalHeight) * 1.15;
    const foregroundScale = framing.scalaPrimoPiano ?? 1.06;
    const foregroundCenter = framing.centroPrimoPiano ?? (device === 'tablet' ? 0.7 : 0.67);
    const cropWidth = Math.max(1, Math.min(originalWidth, Math.round(Math.min(originalWidth, originalHeight * ratio) / zoom)));
    const cropHeight = Math.max(1, Math.min(originalHeight, Math.round(cropWidth / ratio)));
    const crop = {
      left: Math.max(0, Math.min(originalWidth - cropWidth, Math.round(x * originalWidth - cropWidth / 2))),
      top: Math.max(0, Math.min(originalHeight - cropHeight, Math.round(y * originalHeight - cropHeight / 2))),
      width: cropWidth,
      height: cropHeight,
    };
    const maxWidth = Math.floor(composition ? (originalHeight * ratio) / foregroundScale : Math.min(cropWidth, cropHeight * ratio));
    const candidates = ['prodotto', 'ritratto', 'tecnologia'].includes(target.uso) ? [320, 400, 540, 720, 1080] : widths[device];
    const sizes = [...new Set([...candidates.filter((width) => width < maxWidth), Math.min(maxWidth, candidates.at(-1))])];
    const images = [];
    for (const width of sizes) {
      const height = Math.max(1, Math.round(width / ratio));
      const id = hash(
        JSON.stringify({
          versione: 2,
          sorgente: hash(original.buffer),
          src: target.src,
          crop,
          width,
          height,
          ...(composition ? { composizione: 'ritratto', foregroundScale, foregroundCenter } : {}),
        }),
      ).slice(0, 12);
      const filename = `${target.src.split('/').slice(-2).join('-')}-${id}-${width}x${height}.webp`;
      if (!generated.has(filename)) {
        const destination = path.join(output, filename);
        let cached;
        try {
          cached = await sharp(destination).metadata();
        } catch {
          /* Nuovo ritaglio. */
        }
        if (cached?.width === width && cached?.height === height) {
          generated.set(filename, (await fs.stat(destination)).size);
        } else {
          let pipeline = sharp(original.buffer).extract(crop).resize(width, height, { fit: 'cover' });
          if (composition) {
            const backdrop = await pipeline
              .blur(Math.max(0.3, width / 64))
              .modulate({ brightness: 0.65 })
              .toBuffer();
            const front = await sharp(original.buffer)
              .resize({ height: Math.round(height * foregroundScale), withoutEnlargement: true })
              .ensureAlpha()
              .toBuffer();
            const frontMeta = await sharp(front).metadata();
            const visibleHeight = Math.min(height, frontMeta.height);
            const visible = await sharp(front)
              .extract({ left: 0, top: Math.max(0, Math.round((frontMeta.height - visibleHeight) / 2)), width: frontMeta.width, height: visibleHeight })
              .toBuffer();
            const mask = Buffer.from(
              `<svg width="${frontMeta.width}" height="${visibleHeight}"><defs><linearGradient id="sfuma"><stop offset="0" stop-color="white" stop-opacity="0"/><stop offset=".08" stop-color="white"/><stop offset=".92" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#sfuma)"/></svg>`,
            );
            const foreground = await sharp(visible)
              .composite([{ input: mask, blend: 'dest-in' }])
              .png()
              .toBuffer();
            // Come il titolo, anche il soggetto resta nel contenitore centrale.
            const density = width / frameWidth;
            const contentWidth = Math.min(frameWidth - 40, 1140) * density;
            const center = (width - contentWidth) / 2 + contentWidth * foregroundCenter;
            const left = Math.max(0, Math.min(width - frontMeta.width, Math.round(center - frontMeta.width / 2)));
            pipeline = sharp(backdrop).composite([{ input: foreground, left, top: 0 }]);
          }
          const info = await pipeline.webp({ quality: 88, effort: 5 }).toFile(destination);
          if (info.width !== width || info.height !== height) throw Error(`Dimensioni errate: ${filename}`);
          generated.set(filename, info.size);
        }
      }
      images.push({ src: `/media/ritagli/${filename}`, larghezza: width, altezza: height });
    }
    variants.push({ dispositivo: device, media: media[device], immagini: images });
    report.push({
      src: target.src,
      uso: target.uso,
      percorso: target.percorso,
      dispositivo: device,
      riquadro: [frameWidth, frameHeight],
      sorgente: original.file,
      centro: [x, y],
      zoom,
      adatta: composition ? 'ritratto-su-sfondo-fotografico' : 'copri',
      ritaglio: crop,
      immagini: images,
    });
  }
  manifest[key] = variants;
}
await fs.writeFile(absolute('src/data/ritagli-immagini.json'), JSON.stringify(manifest, null, 2) + '\n');
const reportDirectory = path.join(backup, 'elaborazione');
await fs.mkdir(reportDirectory, { recursive: true });
await fs.writeFile(path.join(reportDirectory, 'ritagli.json'), JSON.stringify(report, null, 2));
// Archiviare i ritagli sostituiti prima di rimuoverli dalla cartella pubblica.
// Il controllo del percorso impedisce di intervenire fuori da questa cartella.
const replaced = [];
for (const entry of await fs.readdir(output, { withFileTypes: true })) {
  if (!entry.isFile() || !/^[a-z0-9-]+-[a-f0-9]{12}-\d+x\d+\.webp$/.test(entry.name) || generated.has(entry.name)) continue;
  const file = path.resolve(output, entry.name);
  if (path.dirname(file) !== path.resolve(output)) throw Error('Percorso del ritaglio non valido');
  const previous = path.join(reportDirectory, 'ritagli-precedenti', entry.name);
  await fs.mkdir(path.dirname(previous), { recursive: true });
  const buffer = await fs.readFile(file);
  await fs.writeFile(previous, buffer);
  if (hash(await fs.readFile(previous)) !== hash(buffer)) throw Error(`Archiviazione fallita: ${entry.name}`);
  await fs.unlink(file);
  replaced.push({ file: entry.name, sha256: hash(buffer), bytes: buffer.length });
}
if (replaced.length) await fs.writeFile(path.join(reportDirectory, `sostituiti-${Date.now()}.json`), JSON.stringify(replaced, null, 2));
console.log(
  JSON.stringify(
    {
      backup,
      originali: originals.size,
      inquadrature: config.length,
      immagini: generated.size,
      ritagliPrecedentiArchiviati: replaced.length,
      MB: Math.round(([...generated.values()].reduce((a, b) => a + b, 0) / 1048576) * 10) / 10,
    },
    null,
    2,
  ),
);
