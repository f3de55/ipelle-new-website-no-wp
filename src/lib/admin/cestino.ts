import { randomBytes } from 'node:crypto';
import path from 'node:path';
import type { Contenuti, NomeCollezione } from '../modello';
import { inSerie, leggiJson, percorsi, scriviJson } from '../storage';

interface Eliminata {
  codice: string;
  collezione: NomeCollezione;
  posto: number;
  quando: string;
  voce: Contenuti[NomeCollezione][number];
}

export const MASSIMO_CESTINO = 50;
const file = path.join(percorsi.data, 'cestino.json');

export const leggiCestino = () => leggiJson<Eliminata[]>(file, []);

export function cestina(eliminata: Omit<Eliminata, 'codice' | 'quando'>) {
  return inSerie(async () => {
    const codice = randomBytes(6).toString('hex');
    const tutte = [{ ...eliminata, codice, quando: new Date().toISOString() }, ...(await leggiCestino())];
    await scriviJson(file, tutte.slice(0, MASSIMO_CESTINO));
    return { codice, uscite: tutte.slice(MASSIMO_CESTINO) };
  });
}

export function prendiDalCestino(scelta: (e: Eliminata) => boolean) {
  return inSerie(async () => {
    const tutte = await leggiCestino();
    const prese = tutte.filter(scelta);
    if (prese.length)
      await scriviJson(
        file,
        tutte.filter((e) => !prese.includes(e)),
      );
    return prese;
  });
}
