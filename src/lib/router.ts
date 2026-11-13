import { lingue, type Lingua } from '../i18n/lingue';
import { pagine, prefissi, type Pagina } from '../i18n/rotte';
import { leggi } from './contenuti';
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

const vecchi: [RegExp, string][] = [
  [/^\/en\/home\/$/, '/en/'],
  [/^\/en\/events\/category\/senza-categoria\/$/, '/en/events/'],
  [/^\/(eventi|en\/events)\/page\/\d+\/$/, '/$1/'],
  [/^\/(eventi\/categoria|en\/events\/category)\/([^/]+)\/page\/\d+\/$/, '/$1/$2/'],
];

const trovaSlug = <T extends { pubblicato: boolean } & Partial<Record<Lingua, { slug: string }>>>(voci: T[], lingua: Lingua, slug: string) =>
  voci.find((v) => v.pubblicato && v[lingua]?.slug === slug);

export async function risolvi(richiesto: string): Promise<Vista | undefined> {
  if (!richiesto.endsWith('/')) return { tipo: 'sposta', verso: `${richiesto}/` };
  for (const [modello, verso] of vecchi) if (modello.test(richiesto)) return { tipo: 'sposta', verso: richiesto.replace(modello, verso) };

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
    }
    const prodotto = slugDopo(prefissi.prodotto[lingua]);
    if (prodotto) {
      const voce = trovaSlug(await leggi('prodotti'), lingua, prodotto);
      if (voce) return { tipo: 'prodotto', voce, lingua };
    }
    const cat = slugDopo(prefissi.categoria[lingua]);
    if (cat) {
      const voce = trovaSlug(await leggi('categorie'), lingua, cat);
      if (voce) return { tipo: 'categoria', voce, lingua };
    }
    for (const prefisso of [prefissi.next[lingua], prefissi.archivio[lingua], lingua === 'it' ? '/senza-categoria/' : '/en/senza-categoria/']) {
      const slug = slugDopo(prefisso);
      if (!slug) continue;
      const voce = trovaSlug(await leggi('eventi'), lingua, slug);
      if (!voce) continue;
      const giusto = urlEvento(voce, lingua)!;
      return giusto === richiesto ? { tipo: 'evento', voce, lingua } : { tipo: 'sposta', verso: giusto };
    }
  }
  return undefined;
}
