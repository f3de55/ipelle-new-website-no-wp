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

const oggi = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date());

/** Senza nessuna data l'evento non è né Next né Archivio: compare solo nell'elenco completo. */
export const senzaData = (e: Evento) => !e.inizio && !e.fine;

export const categoria = (e: Evento): Categoria | null => (senzaData(e) ? null : e.fine && e.fine < oggi() ? 'archivio' : 'next');

export const urlEvento = (e: Evento, lingua: Lingua) => e[lingua] && percorso(categoria(e) ?? 'evento', lingua, e[lingua]!.slug);

export const percorsiEvento = (e: Evento) => ({ it: urlEvento(e, 'it'), en: urlEvento(e, 'en') });

export const dataBreve = (iso: string | null) => (iso ? iso.split('-').reverse().join('/') : '');

export function estratto(html: string, parole = 13) {
  const testo = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return testo.split(' ').slice(0, parole).join(' ') + '...';
}

/** Prima gli eventi senza data, poi per data di fine decrescente. */
export const perFine = (a: Evento, b: Evento) => Number(senzaData(b)) - Number(senzaData(a)) || (b.fine ?? '').localeCompare(a.fine ?? '');

export async function eventiPubblicati(lingua: Lingua, filtro?: Categoria) {
  return (await leggi('eventi')).filter((e) => e.pubblicato && e[lingua] && (!filtro || categoria(e) === filtro)).sort(perFine);
}

export async function eventoDaSlug(lingua: Lingua, slug: string) {
  const e = (await leggi('eventi')).find((x) => x.pubblicato && x[lingua]?.slug === slug);
  return e && { evento: e, testi: traduci(e, lingua)! };
}
