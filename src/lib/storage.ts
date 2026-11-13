import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DATA_DIR } from 'astro:env/server';

const dataDir = path.resolve(DATA_DIR);

export const percorsi = {
  data: dataDir,
  eventi: path.join(dataDir, 'eventi.json'),
  immaginiEventi: path.join(dataDir, 'uploads', 'eventi'),
};

export async function leggiJson<T>(file: string, ripiego: T): Promise<T> {
  let testo: string;
  try {
    testo = await readFile(file, 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return ripiego;
    throw e;
  }
  try {
    return (JSON.parse(testo) ?? ripiego) as T;
  } catch {
    console.error(`File dati illeggibile, messo da parte: ${file}.illeggibile`);
    await rename(file, `${file}.illeggibile`).catch(() => {});
    return ripiego;
  }
}

export async function scriviJson(file: string, dati: unknown): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${randomBytes(6).toString('hex')}.tmp`;
  try {
    await writeFile(tmp, JSON.stringify(dati, null, 2));
    await rename(tmp, file);
  } catch (e) {
    await unlink(tmp).catch(() => {});
    throw e;
  }
}

let coda: Promise<unknown> = Promise.resolve();

export function inSerie<T>(compito: () => Promise<T>): Promise<T> {
  const esecuzione = coda.then(compito, compito);
  coda = esecuzione.catch(() => {});
  return esecuzione;
}
