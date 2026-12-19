import type { Lingua } from '../i18n/lingue';
import { percorso } from '../i18n/rotte';
import { leggi, traduci } from './contenuti';
import type { Evento } from './modello';

export type Categoria = 'next' | 'archivio';

export const PER_PAGINA = 6;

export const nomiCategoria: Record<Lingua, Record<Categoria, string>> = {
  it: { next: 'Next', archivio: 'Archivio' },
  en: { next: 'Next', archivio: 'Archive' },
};

const dataRoma = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' });
let giorno = { scade: 0, data: '' };

/** Data di oggi a Roma, ricalcolata al massimo una volta al secondo: con migliaia di eventi la si chiede per ognuno. */
function oggi() {
  const ora = Date.now();
  if (ora >= giorno.scade) giorno = { scade: ora + 1000, data: dataRoma.format(ora) };
  return giorno.data;
}

/** Senza nessuna data l'evento non è né Next né Archivio: compare in tutti gli elenchi. */
export const senzaData = (e: Evento) => !e.inizio && !e.fine;

export const categoria = (e: Evento): Categoria | null => (senzaData(e) ? null : e.fine && e.fine < oggi() ? 'archivio' : 'next');

export const urlEvento = (e: Evento, lingua: Lingua) => e[lingua] && percorso(categoria(e) ?? 'evento', lingua, e[lingua]!.slug);

export const percorsiEvento = (e: Evento) => ({ it: urlEvento(e, 'it'), en: urlEvento(e, 'en') });

export const dataBreve = (iso: string | null) => (iso ? iso.split('-').reverse().join('/') : '');

/** Prima gli eventi senza data, poi per data di fine (o di inizio, se manca la fine) decrescente. */
export function perFine(a: Evento, b: Evento) {
  const [dataA, dataB] = [a.fine ?? a.inizio, b.fine ?? b.inizio];
  if (dataA === dataB) return 0;
  if (!dataA || !dataB) return dataA ? 1 : -1;
  return dataA < dataB ? 1 : -1;
}

/** L'ordine segue le date finché non si sposta un evento a mano: da allora vale quello dell'elenco salvato. */
export const aMano = (eventi: Evento[]) => eventi.some((e) => e.aMano);
export const inOrdine = (eventi: Evento[]) => (aMano(eventi) ? eventi : eventi.toSorted(perFine));

export async function eventiPubblicati(lingua: Lingua, filtro?: Categoria) {
  return inOrdine(await leggi('eventi')).filter((e) => e.pubblicato && e[lingua] && (!filtro || senzaData(e) || categoria(e) === filtro));
}

export async function eventoDaSlug(lingua: Lingua, slug: string) {
  const e = (await leggi('eventi')).find((x) => x.pubblicato && x[lingua]?.slug === slug);
  return e && { evento: e, testi: traduci(e, lingua)! };
}
