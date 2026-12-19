import { lingue, type Lingua } from '../../i18n/lingue';
import { prefissi } from '../../i18n/rotte';
import { leggi, urlCategoria, urlProdotto, urlServizio } from '../contenuti';
import { dataBreve } from '../date';
import { categoria as categoriaEvento, nomiCategoria, urlEvento } from '../eventi';
import type { NomeIcona } from '../icone';
import type { Immagine } from '../immagini';
import type { Contenuti, Evento, NomeCollezione } from '../modello';

/**
 * Dove sta un campo nella pagina di modifica, che imita quella del sito:
 * `hero` in alto sulla foto, `card` nel riquadro della card, `google` nella parte facoltativa; gli altri nel corpo.
 */
type Posto = 'hero' | 'card' | 'google';

/** Campi uguali in tutte le lingue (date, immagini, categoria). */
export type CampoComune = { nome: string; etichetta: string; posto?: Posto; aiuto?: string } & (
  | {
      tipo: 'immagine';
      forma: 'larga' | 'quadrata';
      /** Senza, il sito usa un'altra foto (`sfondoDi`). */
      facoltativa?: boolean;
      /** Come si chiama nell'errore quando manca: «la foto della card». */
      mancante?: string;
    }
  | { tipo: 'data' }
  | { tipo: 'scelta'; opzioni: () => Promise<{ valore: string; etichetta: string }[]> }
);

/** Campi tradotti: stanno in `voce.it` / `voce.en`. `seo.titolo` è un percorso annidato. */
export interface CampoTesto {
  nome: string;
  etichetta: string;
  tipo: 'riga' | 'area' | 'ricco' | 'slug';
  posto?: Posto;
  aiuto?: string;
  max?: number;
}

type Voce = Contenuti[NomeCollezione][number];

/** Menu della dashboard: le categorie prodotto stanno nella sezione Prodotti. */
export const sezioni = [
  { id: 'eventi', titolo: 'Eventi', icona: 'calendario' },
  { id: 'servizi', titolo: 'Servizi', icona: 'draw-polygon' },
  { id: 'prodotti', titolo: 'Prodotti', icona: 'cubo' },
] as const satisfies { id: string; titolo: string; icona: NomeIcona }[];
export type Sezione = (typeof sezioni)[number]['id'];

export interface Collezione {
  /** Sezione del menu in cui si gestisce questa collezione. */
  sezione: Sezione;
  titolo: string;
  nuovo: string;
  /** Campo dei testi usato come nome della voce negli elenchi e nelle card (e per lo slug). */
  nome: string;
  /** Il solo campo obbligatorio: se `nome` resta vuoto prende questo testo. */
  principale: string;
  /** Prefisso degli URL delle voci (per gli eventi dipende dalla data: Next o Archivio). */
  prefisso: keyof typeof prefissi;
  anteprima: string;
  comuni: CampoComune[];
  testi: CampoTesto[];
  url: (voce: never, lingua: Lingua) => string | undefined;
}

const google: CampoTesto[] = [
  {
    nome: 'seo.titolo',
    etichetta: 'Titolo per Google',
    tipo: 'riga',
    posto: 'google',
    max: 70,
    aiuto: '«| I.Pelle²» si aggiunge da solo: meglio restare sotto i 50 caratteri.',
  },
  {
    nome: 'seo.descrizione',
    etichetta: 'Descrizione per Google',
    tipo: 'area',
    posto: 'google',
    max: 160,
    aiuto: 'Una o due frasi complete. Se vuota si usano le prime frasi del testo.',
  },
  {
    nome: 'slug',
    etichetta: 'Indirizzo della pagina',
    tipo: 'slug',
    posto: 'google',
    aiuto: 'Si compila da solo. Se lo cambi, chi apre il vecchio indirizzo viene portato su quello nuovo.',
  },
];

const titolo: CampoTesto = { nome: 'titolo', etichetta: 'Titolo', tipo: 'riga', posto: 'hero', max: 120 };
const sottotitolo: CampoTesto = {
  nome: 'sottotitolo',
  etichetta: 'Sottotitolo',
  tipo: 'area',
  posto: 'hero',
  max: 200,
  aiuto: 'Una frase che dice di cosa parla la pagina.',
};
const nomeCard: CampoTesto = {
  nome: 'nome',
  etichetta: 'Nome breve',
  tipo: 'riga',
  posto: 'card',
  max: 80,
  aiuto: 'Nelle card, nel menu e nei percorsi. Se vuoto è uguale al titolo.',
};
const sfondo: CampoComune = { nome: 'sfondo', etichetta: 'Foto di sfondo', tipo: 'immagine', forma: 'larga', posto: 'hero', facoltativa: true };

export const collezioni: Record<NomeCollezione, Collezione> = {
  servizi: {
    sezione: 'servizi',
    titolo: 'Servizi',
    prefisso: 'servizio',
    nuovo: 'Nuovo servizio',
    nome: 'nome',
    principale: 'titolo',
    anteprima: 'sfondo',
    comuni: [sfondo],
    testi: [
      titolo,
      sottotitolo,
      nomeCard,
      { nome: 'estratto', etichetta: 'Testo della card', tipo: 'area', posto: 'card', max: 300 },
      { nome: 'contenuto', etichetta: 'Testo della pagina', tipo: 'ricco' },
      ...google,
    ],
    url: urlServizio,
  },
  categorie: {
    sezione: 'prodotti',
    titolo: 'Categorie',
    prefisso: 'categoria',
    nuovo: 'Nuova categoria',
    nome: 'nome',
    principale: 'titolo',
    anteprima: 'immagine',
    comuni: [sfondo, { nome: 'immagine', etichetta: 'Foto della card', tipo: 'immagine', forma: 'quadrata', posto: 'card', mancante: 'la foto della card' }],
    testi: [titolo, sottotitolo, nomeCard, ...google],
    url: urlCategoria,
  },
  prodotti: {
    sezione: 'prodotti',
    titolo: 'Prodotti',
    prefisso: 'prodotto',
    nuovo: 'Nuovo prodotto',
    nome: 'nome',
    principale: 'nome',
    anteprima: 'immagine',
    comuni: [
      {
        nome: 'immagine',
        etichetta: 'Foto del prodotto',
        tipo: 'immagine',
        forma: 'quadrata',
        posto: 'card',
        mancante: 'la foto del prodotto',
        aiuto: 'Quadrata nella card; nella pagina del prodotto si vede intera.',
      },
      {
        nome: 'categoria',
        etichetta: 'Categoria',
        tipo: 'scelta',
        posto: 'card',
        opzioni: async () => (await leggi('categorie')).map((c) => ({ valore: c.id, etichetta: c.it?.nome ?? c.id })),
      },
    ],
    testi: [
      { nome: 'nome', etichetta: 'Nome del prodotto', tipo: 'riga', max: 120 },
      { nome: 'descrizione', etichetta: 'Descrizione', tipo: 'ricco' },
      ...google,
    ],
    url: urlProdotto,
  },
  eventi: {
    sezione: 'eventi',
    titolo: 'Eventi',
    prefisso: 'evento',
    nuovo: 'Nuovo evento',
    nome: 'titolo',
    principale: 'titolo',
    anteprima: 'copertina',
    comuni: [
      { nome: 'inizio', etichetta: 'Dal', tipo: 'data', posto: 'hero' },
      { nome: 'fine', etichetta: 'Al', tipo: 'data', posto: 'hero' },
      sfondo,
      { nome: 'copertina', etichetta: 'Foto della card', tipo: 'immagine', forma: 'larga', posto: 'card', mancante: 'la foto della card' },
    ],
    testi: [
      titolo,
      { nome: 'luogo', etichetta: 'Luogo', tipo: 'riga', posto: 'hero', max: 150 },
      { nome: 'contenuto', etichetta: 'Testo della pagina', tipo: 'ricco', aiuto: 'Le prime 13 parole compaiono anche nella card.' },
      ...google,
    ],
    url: urlEvento,
  },
};

export const eCollezione = (nome: string | undefined): nome is NomeCollezione => !!nome && Object.hasOwn(collezioni, nome);

/** Legge `a.b` da un oggetto. */
export const valore = (oggetto: unknown, percorso: string): unknown =>
  percorso.split('.').reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), oggetto);

export const nomeVoce = (c: Collezione, v: Voce) => String(valore(v.it ?? v.en, c.nome) || v.id);
export const immagineVoce = (c: Collezione, v: Voce) => valore(v, c.anteprima) as Immagine | undefined;

/** Identificativo della voce nell'elenco: categorie e prodotti stanno nella stessa pagina e possono avere lo stesso id. */
export const ancora = (nome: NomeCollezione, id: string) => `${nome}-${id}`;

const giorno = new Intl.DateTimeFormat('it', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const mesi = Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat('it', { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2000, i)));

/** «3–6 nov 2026», «Dal 3 nov 2026», «Senza data». */
export function periodo({ inizio, fine }: Pick<Evento, 'inizio' | 'fine'>) {
  if (inizio && fine) return giorno.formatRange(new Date(inizio), new Date(fine)).replace(/\b0(\d)/g, '$1');
  if (inizio) return `Dal ${giorno.format(new Date(inizio))}`;
  return fine ? `Fino al ${giorno.format(new Date(fine))}` : 'Senza data';
}

const data = (iso: string | null) => (iso ? `${dataBreve(iso)} ${mesi[Number(iso.slice(5, 7)) - 1]}` : '');

/** Tutto ciò per cui si può cercare una voce: nomi e luogo in ogni lingua, date, Next o Archivio, stato. */
export function testoRicerca(c: Collezione, v: Voce) {
  const parti = lingue.flatMap((l) => [valore(v[l], c.nome), valore(v[l], c.principale), valore(v[l], 'luogo')]);
  if ('inizio' in v) parti.push(data(v.inizio), data(v.fine), nomiCategoria.it[categoriaEvento(v)!] ?? 'senza data');
  if (!v.pubblicato) parti.push('nascosto');
  return parti.filter(Boolean).join(' ');
}

/** Pagina dell'elenco da cui si arriva alla modifica e a cui si torna. */
export const elencoDi = (c: Collezione) => `/admin/${c.sezione}/`;

export const nomiLingua: Record<Lingua, string> = { it: 'italiano', en: 'inglese' };
