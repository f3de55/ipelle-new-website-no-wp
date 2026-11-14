import type { Lingua } from '../../i18n/lingue';
import { prefissi } from '../../i18n/rotte';
import { leggi, urlCategoria, urlProdotto, urlServizio } from '../contenuti';
import { categoria as categoriaEvento, dataBreve, nomiCategoria, urlEvento } from '../eventi';
import type { Immagine } from '../immagini';
import type { Contenuti, NomeCollezione } from '../modello';

/** Campi uguali in tutte le lingue (date, immagini, categoria). */
export type CampoComune = { nome: string; etichetta: string; aiuto?: string } & (
  | { tipo: 'immagine'; forma: 'larga' | 'quadrata' }
  | { tipo: 'data'; obbligatorio?: boolean }
  | { tipo: 'scelta'; opzioni: () => Promise<{ valore: string; etichetta: string }[]> }
);

/** Campi tradotti: stanno in `voce.it` / `voce.en`. `seo.titolo` è un percorso annidato. */
export interface CampoTesto {
  nome: string;
  etichetta: string;
  tipo: 'riga' | 'area' | 'ricco' | 'slug';
  aiuto?: string;
  obbligatorio?: boolean;
  max?: number;
}

type Voce = Contenuti[NomeCollezione][number];

export interface Collezione {
  titolo: string;
  singolare: string;
  nuovo: string;
  /** Campo dei testi usato come nome della voce (e per lo slug). */
  nome: string;
  /** L'ordine dell'elenco è quello del sito (servizi, categorie, prodotti); gli eventi sono ordinati per data. */
  ordinabile: boolean;
  /** Prefisso degli URL delle voci (per gli eventi dipende dalla data: Next o Archivio). */
  prefisso: keyof typeof prefissi;
  anteprima: string;
  comuni: CampoComune[];
  testi: CampoTesto[];
  url: (voce: never, lingua: Lingua) => string | undefined;
  dettagli?: (voce: never) => string;
}

const seo: CampoTesto[] = [
  { nome: 'slug', etichetta: 'Indirizzo della pagina', tipo: 'slug', aiuto: 'Si compila da solo dal nome. Cambiarlo cambia il link della pagina.' },
  { nome: 'seo.titolo', etichetta: 'Titolo per Google', tipo: 'riga', max: 160, aiuto: 'Facoltativo: se vuoto si usa il nome.' },
  {
    nome: 'seo.descrizione',
    etichetta: 'Descrizione per Google',
    tipo: 'area',
    max: 320,
    aiuto: 'Facoltativa: due righe che compaiono sotto il titolo nei risultati di ricerca.',
  },
];

const IMMAGINE_LARGA = 'Immagine orizzontale, almeno 1920 px di larghezza.';

export const collezioni: Record<NomeCollezione, Collezione> = {
  servizi: {
    titolo: 'Servizi',
    singolare: 'servizio',
    prefisso: 'servizio',
    nuovo: 'Nuovo servizio',
    nome: 'nome',
    ordinabile: true,
    anteprima: 'sfondo',
    comuni: [
      {
        nome: 'sfondo',
        etichetta: 'Immagine di sfondo',
        tipo: 'immagine',
        forma: 'larga',
        aiuto: `In alto nella pagina del servizio e nella sua card. ${IMMAGINE_LARGA}`,
      },
    ],
    testi: [
      { nome: 'nome', etichetta: 'Nome', tipo: 'riga', obbligatorio: true, max: 80, aiuto: 'Compare nel menu, nelle card e nel percorso di navigazione.' },
      { nome: 'titolo', etichetta: 'Titolo della pagina', tipo: 'riga', obbligatorio: true, max: 120 },
      { nome: 'sottotitolo', etichetta: 'Sottotitolo', tipo: 'area', max: 400 },
      { nome: 'estratto', etichetta: 'Testo della card', tipo: 'area', max: 300, aiuto: 'Breve testo della card nelle pagine Home e Servizi.' },
      { nome: 'contenuto', etichetta: 'Contenuto', tipo: 'ricco' },
      ...seo,
    ],
    url: urlServizio,
  },
  categorie: {
    titolo: 'Categorie prodotto',
    singolare: 'categoria',
    prefisso: 'categoria',
    nuovo: 'Nuova categoria',
    nome: 'nome',
    ordinabile: true,
    anteprima: 'immagine',
    comuni: [
      { nome: 'immagine', etichetta: 'Immagine della card', tipo: 'immagine', forma: 'quadrata', aiuto: 'Viene ritagliata quadrata al centro.' },
      { nome: 'sfondo', etichetta: 'Immagine di sfondo', tipo: 'immagine', forma: 'larga', aiuto: `In alto nella pagina della categoria. ${IMMAGINE_LARGA}` },
    ],
    testi: [
      { nome: 'nome', etichetta: 'Nome', tipo: 'riga', obbligatorio: true, max: 80 },
      { nome: 'sottotitolo', etichetta: 'Sottotitolo', tipo: 'area', max: 400 },
      ...seo,
    ],
    url: urlCategoria,
  },
  prodotti: {
    titolo: 'Prodotti',
    singolare: 'prodotto',
    prefisso: 'prodotto',
    nuovo: 'Nuovo prodotto',
    nome: 'nome',
    ordinabile: true,
    anteprima: 'immagine',
    comuni: [
      {
        nome: 'categoria',
        etichetta: 'Categoria',
        tipo: 'scelta',
        opzioni: async () => (await leggi('categorie')).map((c) => ({ valore: c.id, etichetta: c.it?.nome ?? c.id })),
      },
      {
        nome: 'immagine',
        etichetta: 'Foto del prodotto',
        tipo: 'immagine',
        forma: 'quadrata',
        aiuto: 'Nella card viene ritagliata quadrata, nella scheda si vede intera e si può ingrandire.',
      },
    ],
    testi: [
      { nome: 'nome', etichetta: 'Nome', tipo: 'riga', obbligatorio: true, max: 120 },
      { nome: 'descrizione', etichetta: 'Descrizione', tipo: 'ricco' },
      ...seo,
    ],
    url: urlProdotto,
  },
  eventi: {
    titolo: 'Eventi',
    singolare: 'evento',
    prefisso: 'next',
    nuovo: 'Nuovo evento',
    nome: 'titolo',
    ordinabile: false,
    anteprima: 'copertina',
    comuni: [
      { nome: 'inizio', etichetta: 'Data di inizio', tipo: 'data', aiuto: 'Facoltativa.' },
      { nome: 'fine', etichetta: 'Data di fine', tipo: 'data', aiuto: 'Il giorno dopo l’evento passa da Next ad Archivio. Senza data resta in Next.' },
      { nome: 'copertina', etichetta: 'Immagine della card', tipo: 'immagine', forma: 'larga' },
      { nome: 'sfondo', etichetta: 'Immagine di sfondo', tipo: 'immagine', forma: 'larga', aiuto: `In alto nella pagina dell’evento. ${IMMAGINE_LARGA}` },
    ],
    testi: [
      { nome: 'titolo', etichetta: 'Titolo', tipo: 'riga', obbligatorio: true, max: 120 },
      { nome: 'luogo', etichetta: 'Luogo', tipo: 'riga', max: 150 },
      { nome: 'contenuto', etichetta: 'Contenuto', tipo: 'ricco', aiuto: 'Le prime 13 parole diventano il testo della card.' },
      ...seo,
    ],
    url: urlEvento,
    dettagli: (e: Contenuti['eventi'][number]) =>
      [e.inizio || e.fine ? [dataBreve(e.inizio), dataBreve(e.fine)].filter(Boolean).join(' – ') : '', nomiCategoria.it[categoriaEvento(e)]]
        .filter(Boolean)
        .join(' · '),
  },
};

export const nomiCollezioni = Object.keys(collezioni) as NomeCollezione[];
export const eCollezione = (nome: string | undefined): nome is NomeCollezione => !!nome && nome in collezioni;

/** Legge `a.b` da un oggetto. */
export const valore = (oggetto: unknown, percorso: string): unknown =>
  percorso.split('.').reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), oggetto);

export const nomeVoce = (c: Collezione, v: Voce) => String(valore(v.it ?? v.en, c.nome) ?? v.id);
export const immagineVoce = (c: Collezione, v: Voce) => valore(v, c.anteprima) as Immagine | undefined;

export const nomiLingua: Record<Lingua, string> = { it: 'italiano', en: 'inglese' };
