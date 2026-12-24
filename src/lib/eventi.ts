import type { Lingua } from '../i18n/lingue';
import { percorso } from '../i18n/rotte';
import { leggi, percorsiDi } from './contenuti';
import { oggi } from './date';
import type { Evento } from './modello';

export type Categoria = 'next' | 'archivio';

export const PER_PAGINA = 6;

export const nomiCategoria: Record<Lingua, Record<Categoria, string>> = {
  it: { next: 'Next', archivio: 'Archivio' },
  en: { next: 'Next', archivio: 'Archive' },
};

const senzaCategoria = (e: Evento) => e.inArrivo || (!e.inizio && !e.fine);

export const categoria = (e: Evento): Categoria | null => (senzaCategoria(e) ? null : e.fine && e.fine < oggi() ? 'archivio' : 'next');

export const compareIn = (e: Evento, scelta: Categoria) => (categoria(e) ?? scelta) === scelta;

export const urlEvento = (e: Evento, lingua: Lingua) => e[lingua] && percorso(categoria(e) ?? 'evento', lingua, e[lingua]!.slug);

export const percorsiEvento = (e: Evento) => percorsiDi(e, urlEvento);

export function perFine(a: Evento, b: Evento) {
  const [dataA, dataB] = [a.fine ?? a.inizio, b.fine ?? b.inizio];
  if (dataA === dataB) return 0;
  if (!dataA || !dataB) return dataA ? 1 : -1;
  return dataA < dataB ? 1 : -1;
}

export const aMano = (eventi: Evento[]) => eventi.some((e) => e.aMano);
export const inOrdine = (eventi: Evento[]) =>
  (aMano(eventi) ? eventi : eventi.toSorted(perFine)).toSorted((a, b) => Number(b.inArrivo ?? false) - Number(a.inArrivo ?? false));

export async function eventiPubblicati(lingua: Lingua, filtro?: Categoria) {
  return inOrdine(await leggi('eventi')).filter((e) => e.pubblicato && e[lingua] && (!filtro || compareIn(e, filtro)));
}

const giorno = (e: Evento) => Date.parse((categoria(e) && (e.inizio ?? e.fine)) || oggi());

export async function eventiVicini(voce: Evento, lingua: Lingua) {
  const distanza = (e: Evento) => Math.abs(giorno(e) - giorno(voce));
  const altri = (await eventiPubblicati(lingua)).filter((e) => e.id !== voce.id && categoria(e));
  return altri.toSorted((a, b) => distanza(a) - distanza(b)).slice(0, 3);
}
