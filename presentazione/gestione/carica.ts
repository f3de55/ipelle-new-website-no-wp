import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { CARTELLA } from '../archivio';
import { PESO_MASSIMO } from '../schema';

const MISURE = { width: 1920, height: 16000 };
const TROPPO = 'Il file pesa troppo: al massimo 40 MB.';
const no = (errore: string) => Response.json({ errore }, { status: 400 });

async function trasforma(file: Buffer): Promise<[tipo: 'pdf' | 'webp', file: Buffer]> {
  if (file.subarray(0, 5).toString() === '%PDF-') return ['pdf', file];
  const immagine = sharp(file, { failOn: 'none' }).autoOrient();
  return [
    'webp',
    await immagine
      .resize({ ...MISURE, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer(),
  ];
}

export const POST: APIRoute = async ({ request, url }) => {
  if (Number(request.headers.get('content-length')) > PESO_MASSIMO) return no(TROPPO);
  const originale = Buffer.from(await request.arrayBuffer());
  if (originale.length > PESO_MASSIMO) return no(TROPPO);
  const pronto = await trasforma(originale).catch(() => undefined);
  if (!pronto) return no('Questo file non si può usare: prova con un’immagine JPG o PNG.');
  const [tipo, file] = pronto;
  if (tipo === 'pdf' && !url.searchParams.has('pdf')) return no('Qui serve un’immagine, non un PDF.');
  const nome = `${randomBytes(8).toString('hex')}.${tipo}`;
  await mkdir(CARTELLA, { recursive: true });
  await writeFile(path.join(CARTELLA, nome), file);
  return Response.json({ file: `/presentazione/file/${nome}` });
};
