import { lingue, type Lingua } from '../i18n/lingue';
import { pagine, prefissi, type Pagina } from '../i18n/rotte';
import { leggi, prodottoUnico, urlCategoria, urlProdotto, urlServizio } from './contenuti';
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

const voci = [
  { tipo: 'servizio', collezione: 'servizi', url: urlServizio },
  { tipo: 'prodotto', collezione: 'prodotti', url: urlProdotto },
  { tipo: 'categoria', collezione: 'categorie', url: urlCategoria },
] as const;

type ConSlug = { id: string; pubblicato: boolean; precedenti?: Partial<Record<Lingua, string[]>> } & Partial<Record<Lingua, { slug: string }>>;

const trova = <T extends ConSlug>(tutte: T[], lingua: Lingua, slug: string) =>
  tutte.find((v) => v.pubblicato && v[lingua]?.slug === slug) ?? tutte.find((v) => v.pubblicato && v[lingua] && v.precedenti?.[lingua]?.includes(slug));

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

    for (const { tipo, collezione, url } of voci) {
      const slug = slugDopo(prefissi[tipo][lingua]);
      const voce = slug && trova<ConSlug>(await leggi(collezione), lingua, slug);
      if (!voce) continue;
      const unico = tipo === 'categoria' && prodottoUnico(await leggi('prodotti'), voce.id, lingua);
      const giusto = unico ? urlProdotto(unico, lingua)! : url(voce as never, lingua)!;
      return giusto === richiesto ? ({ tipo, voce, lingua } as Vista) : { tipo: 'sposta', verso: giusto };
    }

    for (const prefisso of [
      prefissi.next[lingua],
      prefissi.archivio[lingua],
      prefissi.evento[lingua],
      lingua === 'it' ? '/senza-categoria/' : '/en/senza-categoria/',
    ]) {
      const slug = slugDopo(prefisso);
      const voce = slug && trova(await leggi('eventi'), lingua, slug);
      if (!voce) continue;
      const giusto = urlEvento(voce, lingua)!;
      return giusto === richiesto ? { tipo: 'evento', voce, lingua } : { tipo: 'sposta', verso: giusto };
    }
  }
  return undefined;
}
