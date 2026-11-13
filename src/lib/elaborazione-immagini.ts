import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { LARGHEZZE, LATO_QUADRATA, type Immagine } from './immagini.ts';

const QUALITA = 82;

export async function elaboraImmagine(sorgente: Buffer | string, cartella: string, nome: string, pubblico: string): Promise<Immagine> {
  await mkdir(cartella, { recursive: true });
  const base = sharp(sorgente, { failOn: 'none' }).rotate();
  const { width = 0, height = 0 } = await base.metadata();
  const larghezze = LARGHEZZE.filter((l) => l < width);
  larghezze.push(Math.min(width, LARGHEZZE.at(-1)!));
  await Promise.all([
    ...larghezze.map((l) =>
      base
        .clone()
        .resize({ width: l, withoutEnlargement: true })
        .webp({ quality: QUALITA })
        .toFile(path.join(cartella, `${nome}-${l}.webp`)),
    ),
    base
      .clone()
      .resize(LATO_QUADRATA, LATO_QUADRATA, { fit: 'cover', position: 'centre' })
      .webp({ quality: QUALITA })
      .toFile(path.join(cartella, `${nome}-q.webp`)),
  ]);
  const altezza = Math.round((height / width) * Math.min(width, LARGHEZZE.at(-1)!));
  return { src: `${pubblico}/${nome}`, larghezza: Math.min(width, LARGHEZZE.at(-1)!), altezza, larghezze };
}
