import type { Briciola } from '../components/Breadcrumb.astro';
import iniziali from '../data/eventi-iniziali.json';
import type { Lingua } from '../i18n/lingue';
import { rotte } from '../i18n/rotte';
import type { Seo } from '../i18n/seo';
import { leggiJson, percorsi } from './storage';

export interface Copertina {
  src: string;
  srcset?: string;
  larghezza: number;
  altezza: number;
}

export interface TestiEvento {
  slug: string;
  titolo: string;
  luogo: string;
  contenuto: string;
  seo?: { titolo?: string; descrizione?: string };
}

export interface Evento {
  id: string;
  pubblicato: boolean;
  creato: string;
  inizio: string | null;
  fine: string | null;
  sfondo: string;
  copertina: Copertina | null;
  it?: TestiEvento;
  en?: TestiEvento;
}

export type Categoria = 'next' | 'archivio';

export const PER_PAGINA = 6;

export const nomiCategoria: Record<Lingua, Record<Categoria, { slug: string; nome: string }>> = {
  it: { next: { slug: 'next', nome: 'Next' }, archivio: { slug: 'archivio', nome: 'Archivio' } },
  en: { next: { slug: 'next', nome: 'Next' }, archivio: { slug: 'archive', nome: 'Archive' } },
};

const oggiRoma = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date());

export const categoria = (e: Evento): Categoria => (e.fine && e.fine < oggiRoma() ? 'archivio' : 'next');

export const percorsoEvento = (e: Evento, lingua: Lingua) => {
  const testi = e[lingua];
  if (!testi) return undefined;
  return `${lingua === 'en' ? '/en' : ''}/${nomiCategoria[lingua][categoria(e)].slug}/${testi.slug}/`;
};

export const percorsiEvento = (e: Evento) => ({ it: percorsoEvento(e, 'it'), en: percorsoEvento(e, 'en') });

export const dataBreve = (iso: string | null) => (iso ? iso.split('-').reverse().join('/') : '');

export function estratto(html: string, parole = 13) {
  const testo = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return testo.split(' ').slice(0, parole).join(' ') + '...';
}

export async function tuttiGliEventi(): Promise<Evento[]> {
  return leggiJson<Evento[]>(percorsi.eventi, iniziali as Evento[]);
}

export async function eventiPubblicati(lingua: Lingua, filtro?: Categoria) {
  return (await tuttiGliEventi())
    .filter((e) => e.pubblicato && e[lingua] && (!filtro || categoria(e) === filtro))
    .sort((a, b) => (b.fine ?? '').localeCompare(a.fine ?? ''));
}

export async function trovaEvento(lingua: Lingua, slug: string) {
  return (await tuttiGliEventi()).find((e) => e.pubblicato && e[lingua]?.slug === slug);
}

export function briciole(e: Evento, lingua: Lingua): Briciola[] {
  const cat = nomiCategoria[lingua][categoria(e)];
  return [
    { nome: 'Home', href: rotte.home[lingua] },
    { nome: lingua === 'it' ? 'Eventi' : 'Events', href: rotte.eventi[lingua] },
    { nome: cat.nome, href: rotte[categoria(e) === 'next' ? 'eventi/categoria/next' : 'eventi/categoria/archivio'][lingua] },
    { nome: e[lingua]!.titolo },
  ];
}

export function seoEvento(e: Evento, lingua: Lingua): Seo {
  const t = e[lingua]!;
  const titolo = t.seo?.titolo ?? `${t.titolo} - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica`;
  const descrizione = t.seo?.descrizione ?? estratto(t.contenuto, 25).replace(/\.\.\.$/, '');
  return {
    titolo,
    descrizione,
    robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
    ogTipo: 'article',
    ogTitolo: titolo,
    ogDescrizione: descrizione,
    ogImmagine: e.sfondo,
    ogImmagineAlt: t.titolo,
  };
}

export type EsitoEvento = { tipo: 'evento'; evento: Evento } | { tipo: 'sposta'; verso: string } | { tipo: 'assente' };

export async function cercaEvento(lingua: Lingua, slug: string, richiesto: string): Promise<EsitoEvento> {
  const evento = await trovaEvento(lingua, slug);
  if (!evento) return { tipo: 'assente' };
  const giusto = percorsoEvento(evento, lingua)!;
  return giusto === richiesto ? { tipo: 'evento', evento } : { tipo: 'sposta', verso: giusto };
}
