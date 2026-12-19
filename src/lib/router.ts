import { lingue, type Lingua } from '../i18n/lingue';
import { pagine, prefissi, type Pagina } from '../i18n/rotte';
import { leggi, urlCategoria, urlProdotto, urlServizio } from './contenuti';
import { urlEvento, type Categoria as CategoriaEvento } from './eventi';
import type { Categoria, Evento, Prodotto, Servizio } from './modello';

export type Vista =
  | { tipo: 'pagina'; pagina: Exclude<Pagina, 'eventi' | 'eventiNext' | 'eventiArchivio'>; lingua: Lingua }
  | { tipo: 'eventi'; lingua: Lingua; filtro?: CategoriaEvento }
  | { tipo: 'servizio'; voce: Servizio; lingua: Lingua }
  | { tipo: 'prodotto'; voce: Prodotto; lingua: Lingua }
  | { tipo: 'categoria'; voce: Categoria; lingua: Lingua }
  | { tipo: 'evento'; voce: Evento; lingua: Lingua }
  | { tipo: 'sposta'; verso: string };

const filtri: Partial<Record<Pagina, CategoriaEvento | null>> = { eventi: null, eventiNext: 'next', eventiArchivio: 'archivio' };

type ConSlug = { pubblicato: boolean; precedenti?: Partial<Record<Lingua, string[]>> } & Partial<Record<Lingua, { slug: string }>>;

const trovaSlug = <T extends ConSlug>(voci: T[], lingua: Lingua, slug: string) => voci.find((v) => v.pubblicato && v[lingua]?.slug === slug);

/** Voce che un tempo aveva questo indirizzo: il link vecchio porta a quello di oggi. */
const trovaPrecedente = <T extends ConSlug>(voci: T[], lingua: Lingua, slug: string) =>
  voci.find((v) => v.pubblicato && v[lingua] && v.precedenti?.[lingua]?.includes(slug));

export async function risolvi(richiesto: string): Promise<Vista | undefined> {
  if (!richiesto.endsWith('/')) return { tipo: 'sposta', verso: `${richiesto}/` };

  for (const [pagina, percorsi] of Object.entries(pagine) as [Pagina, Record<Lingua, string>][]) {
    for (const lingua of lingue) {
      if (percorsi[lingua] !== richiesto) continue;
      if (pagina in filtri) return { tipo: 'eventi', lingua, filtro: filtri[pagina] ?? undefined };
      return { tipo: 'pagina', pagina: pagina as Exclude<Pagina, keyof typeof filtri>, lingua };
    }
  }

  for (const lingua of lingue) {
    const slugDopo = (prefisso: string) => (richiesto.startsWith(prefisso) ? richiesto.slice(prefisso.length).match(/^([^/]+)\/$/)?.[1] : undefined);

    const servizio = slugDopo(prefissi.servizio[lingua]);
    if (servizio) {
      const voce = trovaSlug(await leggi('servizi'), lingua, servizio);
      if (voce) return { tipo: 'servizio', voce, lingua };
      const spostata = trovaPrecedente(await leggi('servizi'), lingua, servizio);
      if (spostata) return { tipo: 'sposta', verso: urlServizio(spostata, lingua)! };
    }
    const prodotto = slugDopo(prefissi.prodotto[lingua]);
    if (prodotto) {
      const voce = trovaSlug(await leggi('prodotti'), lingua, prodotto);
      if (voce) return { tipo: 'prodotto', voce, lingua };
      const spostata = trovaPrecedente(await leggi('prodotti'), lingua, prodotto);
      if (spostata) return { tipo: 'sposta', verso: urlProdotto(spostata, lingua)! };
    }
    const cat = slugDopo(prefissi.categoria[lingua]);
    if (cat) {
      const voce = trovaSlug(await leggi('categorie'), lingua, cat);
      if (voce) return { tipo: 'categoria', voce, lingua };
      const spostata = trovaPrecedente(await leggi('categorie'), lingua, cat);
      if (spostata) return { tipo: 'sposta', verso: urlCategoria(spostata, lingua)! };
    }
    for (const prefisso of [
      prefissi.next[lingua],
      prefissi.archivio[lingua],
      prefissi.evento[lingua],
      lingua === 'it' ? '/senza-categoria/' : '/en/senza-categoria/',
    ]) {
      const slug = slugDopo(prefisso);
      if (!slug) continue;
      const eventi = await leggi('eventi');
      const voce = trovaSlug(eventi, lingua, slug) ?? trovaPrecedente(eventi, lingua, slug);
      if (!voce) continue;
      const giusto = urlEvento(voce, lingua)!;
      return giusto === richiesto ? { tipo: 'evento', voce, lingua } : { tipo: 'sposta', verso: giusto };
    }
  }
  return undefined;
}
