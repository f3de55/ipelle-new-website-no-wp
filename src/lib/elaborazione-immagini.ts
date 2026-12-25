import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { LARGHEZZE, type Immagine } from './immagini';

const QUALITA = 82;

export async function elaboraImmagine(sorgente: Buffer | string, cartella: string, nome: string, pubblico: string): Promise<Immagine> {
  await mkdir(cartella, { recursive: true });
  const base = sharp(sorgente, { failOn: 'none' }).autoOrient();
  const { width, height } = (await base.metadata()).autoOrient;
  const massima = Math.min(width, LARGHEZZE.at(-1)!);
  const larghezze = [...LARGHEZZE.filter((l) => l < massima), massima];
  await Promise.all(
    larghezze.map((l) =>
      base
        .clone()
        .resize({ width: l, withoutEnlargement: true })
        .webp({ quality: QUALITA })
        .toFile(path.join(cartella, `${nome}-${l}.webp`)),
    ),
  );
  const altezza = Math.round((height / width) * massima);
  return { src: `${pubblico}/${nome}`, larghezza: massima, altezza, larghezze };
}
