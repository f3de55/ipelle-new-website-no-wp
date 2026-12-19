import { randomBytes } from 'node:crypto';
import path from 'node:path';
import type { Contenuti, NomeCollezione } from '../modello';
import { inSerie, leggiJson, percorsi, scriviJson } from '../storage';

/** Voce eliminata dalla dashboard: resta recuperabile finché non la spingono fuori le eliminazioni successive. */
export interface Eliminata {
  codice: string;
  collezione: NomeCollezione;
  posto: number;
  quando: string;
  voce: Contenuti[NomeCollezione][number];
}

export const MASSIMO_CESTINO = 50;
const file = path.join(percorsi.data, 'cestino.json');

export const leggiCestino = () => leggiJson<Eliminata[]>(file, []);

/** Aggiunge una voce in cima e restituisce il suo codice insieme a quelle uscite dal cestino. */
export function cestina(eliminata: Omit<Eliminata, 'codice' | 'quando'>) {
  return inSerie(async () => {
    const codice = randomBytes(6).toString('hex');
    const tutte = [{ ...eliminata, codice, quando: new Date().toISOString() }, ...(await leggiCestino())];
    await scriviJson(file, tutte.slice(0, MASSIMO_CESTINO));
    return { codice, uscite: tutte.slice(MASSIMO_CESTINO) };
  });
}

export const togliDalCestino = (codice: string) =>
  inSerie(async () =>
    scriviJson(
      file,
      (await leggiCestino()).filter((e) => e.codice !== codice),
    ),
  );
