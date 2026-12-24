import { lingue, type Lingua } from '../../i18n/lingue';
import { prefissi } from '../../i18n/rotte';
import { leggi, urlCategoria, urlProdotto, urlServizio } from '../contenuti';
import { dataBreve } from '../date';
import { categoria as categoriaEvento, nomiCategoria, urlEvento } from '../eventi';
import type { NomeIcona } from '../icone';
import type { Immagine } from '../immagini';
import type { Contenuti, Evento, NomeCollezione } from '../modello';

type Posto = 'hero' | 'card' | 'google';

export type CampoComune = { nome: string; etichetta: string; posto?: Posto; aiuto?: string } & (
  | {
      tipo: 'immagine';
      forma: 'larga' | 'quadrata';
      facoltativa?: boolean;
      mancante?: string;
    }
  | { tipo: 'data' }
  | { tipo: 'spunta' }
  | { tipo: 'scelta'; opzioni: () => Promise<{ valore: string; etichetta: string }[]> }
);

export interface CampoTesto {
  nome: string;
  etichetta: string;
  tipo: 'riga' | 'area' | 'ricco' | 'slug';
  posto?: Posto;
  aiuto?: string;
  max?: number;
}

type Voce = Contenuti[NomeCollezione][number];

export const sezioni = [
  { id: 'eventi', titolo: 'Eventi', icona: 'calendario' },
  { id: 'servizi', titolo: 'Servizi', icona: 'servizi' },
  { id: 'prodotti', titolo: 'Prodotti', icona: 'prodotti' },
] as const satisfies { id: string; titolo: string; icona: NomeIcona }[];
export type Sezione = (typeof sezioni)[number]['id'];

export interface Collezione {
  sezione: Sezione;
  titolo: string;
  nuovo: string;
  nome: string;
  principale: string;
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
      { nome: 'titolo', etichetta: 'Titolo in alto', tipo: 'riga', max: 60, aiuto: 'Una frase breve in cima alla pagina. Se vuoto c’è il nome del prodotto.' },
      { nome: 'nome', etichetta: 'Nome del prodotto', tipo: 'riga', max: 120 },
      {
        nome: 'sottotitolo',
        etichetta: 'Titolo del testo',
        tipo: 'riga',
        max: 80,
        aiuto: 'Una frase sopra la descrizione. Se vuoto c’è il nome del prodotto.',
      },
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
      { nome: 'inArrivo', etichetta: 'Coming soon', tipo: 'spunta', posto: 'hero' },
      { nome: 'inizio', etichetta: 'Dal', tipo: 'data', posto: 'hero' },
      { nome: 'fine', etichetta: 'Al', tipo: 'data', posto: 'hero' },
      sfondo,
      { nome: 'copertina', etichetta: 'Foto della card', tipo: 'immagine', forma: 'larga', posto: 'card', mancante: 'la foto della card' },
      {
        nome: 'foto',
        etichetta: 'Foto nella pagina',
        tipo: 'immagine',
        forma: 'larga',
        facoltativa: true,
        aiuto: 'Accanto al primo testo. Se manca si usa la foto della card.',
      },
    ],
    testi: [
      titolo,
      { nome: 'luogo', etichetta: 'Luogo', tipo: 'riga', posto: 'hero', max: 150 },
      {
        nome: 'breve',
        etichetta: 'In breve',
        tipo: 'area',
        max: 240,
        aiuto: 'Che cos’è, dove, quando e il dato più importante. Apre la pagina, accanto alla foto; le prime 13 parole compaiono nella card.',
      },
      {
        nome: 'partecipazione',
        etichetta: 'I.Pelle² alla fiera',
        tipo: 'ricco',
        aiuto: 'Perché ci siamo andati e che cosa abbiamo fatto.',
      },
      {
        nome: 'contenuto',
        etichetta: 'Testo della pagina',
        tipo: 'ricco',
        aiuto:
          'Un titolo e sotto due o tre frasi per ogni argomento. Il primo va accanto alla foto, il secondo nella fascia nera, gli altri diventano domande da aprire.',
      },
      {
        nome: 'dati',
        etichetta: 'Tabella dei dati',
        tipo: 'area',
        max: 400,
        aiuto: 'Una riga per ogni dato, con i due punti. Esempio: Espositori: 350 da 24 Paesi.',
      },
      ...google,
    ],
    url: urlEvento,
  },
};

export const eCollezione = (nome: string | undefined): nome is NomeCollezione => !!nome && Object.hasOwn(collezioni, nome);

export const valore = (oggetto: unknown, percorso: string): unknown =>
  percorso.split('.').reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), oggetto);

export const nomeVoce = (c: Collezione, v: Voce) => String(valore(v.it ?? v.en, c.nome) || v.id);
export const immagineVoce = (c: Collezione, v: Voce) => valore(v, c.anteprima) as Immagine | undefined;

export const ancora = (nome: NomeCollezione, id: string) => `${nome}-${id}`;

const giorno = new Intl.DateTimeFormat('it', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const mesi = Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat('it', { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2000, i)));

export function periodo({ inizio, fine }: Pick<Evento, 'inizio' | 'fine'>) {
  if (inizio && fine) return giorno.formatRange(new Date(inizio), new Date(fine)).replace(/\b0(\d)/g, '$1');
  if (inizio) return `Dal ${giorno.format(new Date(inizio))}`;
  return fine ? `Fino al ${giorno.format(new Date(fine))}` : 'Senza data';
}

const data = (iso: string | null) => (iso ? `${dataBreve(iso)} ${mesi[Number(iso.slice(5, 7)) - 1]}` : '');

export function testoRicerca(c: Collezione, v: Voce) {
  const parti = lingue.flatMap((l) => [valore(v[l], c.nome), valore(v[l], c.principale), valore(v[l], 'luogo')]);
  if ('inizio' in v) parti.push(data(v.inizio), data(v.fine), v.inArrivo ? 'coming soon' : (nomiCategoria.it[categoriaEvento(v)!] ?? 'senza data'));
  if (!v.pubblicato) parti.push('nascosto');
  return parti.filter(Boolean).join(' ');
}

export const elencoDi = (c: Collezione) => `/admin/${c.sezione}/`;

export const nomiLingua: Record<Lingua, string> = { it: 'italiano', en: 'inglese' };
