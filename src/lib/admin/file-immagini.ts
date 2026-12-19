import { randomBytes } from 'node:crypto';
import { readdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import { leggi } from '../contenuti';
import { elaboraImmagine } from '../elaborazione-immagini';
import type { Immagine } from '../immagini';
import type { Contenuti, NomeCollezione } from '../modello';
import { percorsi } from '../storage';
import { leggiCestino } from './cestino';
import { errore } from './errore';
import { collezioni, valore } from './schema';

export const CARTELLA_PUBBLICA = '/media/caricate';
const PESO_MASSIMO = 20 * 1024 * 1024;

export async function caricaImmagine(file: File, base: string) {
  if (!file.type.startsWith('image/')) throw errore(`«${file.name}» non è un’immagine.`);
  if (file.size > PESO_MASSIMO) throw errore(`«${file.name}» supera i 20 MB.`);
  const nome = `${base}-${Date.now().toString(36)}${randomBytes(2).toString('hex')}`;
  try {
    return await elaboraImmagine(Buffer.from(await file.arrayBuffer()), percorsi.media, nome, CARTELLA_PUBBLICA);
  } catch {
    await eliminaFile(nome);
    throw errore(`Non riesco a leggere «${file.name}»: prova a salvarla come JPG o PNG.`);
  }
}

async function eliminaFile(nome: string) {
  const file = await readdir(percorsi.media).catch(() => [] as string[]);
  await Promise.all(file.filter((f) => f.startsWith(`${nome}-`)).map((f) => unlink(path.join(percorsi.media, f)).catch(() => {})));
}

export const immaginiDi = (nome: NomeCollezione, voce: Contenuti[NomeCollezione][number]) =>
  collezioni[nome].comuni.flatMap((c) => (c.tipo === 'immagine' ? [valore(voce, c.nome) as Immagine | undefined] : []));

/**
 * Cancella i file delle immagini caricate dalla dashboard che nessuna voce usa più. Una copia usa le stesse foto
 * dell'originale e una voce nel cestino può tornare: si controllano tutte. Le immagini in public non si toccano mai.
 */
export async function pulisciImmagini(candidate: (Immagine | undefined)[]) {
  const caricate = candidate.flatMap((i) => (i?.src.startsWith(`${CARTELLA_PUBBLICA}/`) ? [i.src] : []));
  if (!caricate.length) return;
  const nomi = Object.keys(collezioni) as NomeCollezione[];
  const usate = new Set((await leggiCestino()).flatMap((e) => immaginiDi(e.collezione, e.voce).map((i) => i?.src)));
  for (const nome of nomi) for (const voce of await leggi(nome)) for (const i of immaginiDi(nome, voce)) usate.add(i?.src);
  await Promise.all(caricate.filter((src) => !usate.has(src)).map((src) => eliminaFile(path.basename(src))));
}
