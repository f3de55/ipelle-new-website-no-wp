import { lingue, type Lingua } from '../../i18n/lingue';
import { prefissi } from '../../i18n/rotte';
import { urlProdotto, urlServizio } from '../contenuti';
import { dataBreve } from '../date';
import { categoria as categoriaEvento, nomiCategoria, urlEvento } from '../eventi';
import type { NomeIcona } from '../icone';
import type { Immagine } from '../immagini';
import type { Contenuti, Evento, NomeCollezione } from '../modello';

type Posto = 'hero' | 'card' | 'google';

export type CampoComune = { nome: string; etichetta: string; posto?: Posto; aiuto?: string } & (
  { tipo: 'immagine'; facoltativa?: boolean; mancante?: string } | { tipo: 'data' } | { tipo: 'spunta' }
);

export interface CampoTesto {
  nome: string;
  etichetta: string;
  tipo: 'riga' | 'area' | 'ricco' | 'righe' | 'slug';
  posto?: Posto;
  grande?: boolean;
  soloStile?: boolean;
  aParti?: boolean;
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
  titolo: string;
  nuovo: string;
  uno: string;
  basta: string;
  parti: { hero: string; testi: string; card: string };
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

const titolo: CampoTesto = { nome: 'titolo', etichetta: 'Titolo', tipo: 'riga', posto: 'hero', grande: true, max: 120 };
const sfondo: CampoComune = { nome: 'sfondo', etichetta: 'Foto di sfondo', tipo: 'immagine', posto: 'hero', facoltativa: true };

export const collezioni: Record<NomeCollezione, Collezione> = {
  servizi: {
    titolo: 'Servizi',
    prefisso: 'servizio',
    nuovo: 'Nuovo servizio',
    uno: 'questo servizio',
    basta: 'Basta il titolo',
    parti: { hero: 'Titolo', testi: 'Testo', card: 'Card' },
    nome: 'nome',
    principale: 'titolo',
    anteprima: 'sfondo',
    comuni: [sfondo],
    testi: [
      titolo,
      {
        nome: 'sottotitolo',
        etichetta: 'Frase sotto il titolo',
        tipo: 'area',
        posto: 'hero',
        max: 200,
        aiuto: 'Una frase breve che dice di cosa parla la pagina.',
      },
      { nome: 'contenuto', etichetta: 'Testo', tipo: 'ricco', aiuto: 'Dividilo in blocchi: un titolo e sotto due o tre frasi.' },
      { nome: 'nome', etichetta: 'Nome nella card', tipo: 'riga', posto: 'card', max: 80, aiuto: 'Due o tre parole. Se vuoto è uguale al titolo.' },
      {
        nome: 'estratto',
        etichetta: 'Testo della card',
        tipo: 'ricco',
        posto: 'card',
        soloStile: true,
        aiuto: 'Una frase, con le parole importanti in grassetto.',
      },
      ...google,
    ],
    url: urlServizio,
  },
  prodotti: {
    titolo: 'Prodotti',
    prefisso: 'prodotto',
    nuovo: 'Nuovo prodotto',
    uno: 'questo prodotto',
    basta: 'Bastano il nome e la foto',
    parti: { hero: 'Nome e titolo', testi: 'Testo', card: 'Foto e card' },
    nome: 'nome',
    principale: 'nome',
    anteprima: 'immagine',
    comuni: [
      {
        nome: 'immagine',
        etichetta: 'Foto del prodotto',
        tipo: 'immagine',
        posto: 'card',
        mancante: 'la foto del prodotto',
        aiuto: 'La stessa foto va nella card e nella pagina del prodotto.',
      },
    ],
    testi: [
      { nome: 'nome', etichetta: 'Nome del prodotto', tipo: 'riga', posto: 'hero', max: 120, aiuto: 'Compare nella card e nel percorso in alto.' },
      {
        nome: 'titolo',
        etichetta: 'Titolo grande',
        tipo: 'riga',
        posto: 'hero',
        grande: true,
        max: 60,
        aiuto: 'Due o tre parole a effetto. Se vuoto c’è il nome.',
      },
      { nome: 'sottotitolo', etichetta: 'Titolo sopra il testo', tipo: 'riga', max: 80, aiuto: 'Una frase breve. Se vuoto c’è il nome del prodotto.' },
      { nome: 'descrizione', etichetta: 'Descrizione', tipo: 'ricco', aiuto: 'Due paragrafi brevi: che cos’è e per chi è.' },
      ...google,
    ],
    url: urlProdotto,
  },
  eventi: {
    titolo: 'Eventi',
    prefisso: 'evento',
    nuovo: 'Nuovo evento',
    uno: 'questo evento',
    basta: 'Bastano il titolo e la foto della card',
    parti: { hero: 'Titolo e date', testi: 'Testi', card: 'Card' },
    nome: 'titolo',
    principale: 'titolo',
    anteprima: 'copertina',
    comuni: [
      { nome: 'inArrivo', etichetta: 'Coming soon', tipo: 'spunta', posto: 'hero' },
      { nome: 'inizio', etichetta: 'Dal', tipo: 'data', posto: 'hero' },
      { nome: 'fine', etichetta: 'Al', tipo: 'data', posto: 'hero' },
      sfondo,
      { nome: 'copertina', etichetta: 'Foto della card', tipo: 'immagine', posto: 'card', mancante: 'la foto della card' },
      {
        nome: 'foto',
        etichetta: 'Foto nella pagina',
        tipo: 'immagine',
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
        tipo: 'ricco',
        soloStile: true,
        aiuto: 'Una o due frasi: che cos’è, dove e quando. Aprono la pagina; le prime parole si leggono anche nella card.',
      },
      {
        nome: 'partecipazione',
        etichetta: 'Perché I.Pelle² partecipa',
        tipo: 'ricco',
        aiuto: 'Due frasi. Il titolo si scrive da solo: «Perché ci saremo» prima della fiera, «Perché c’eravamo» dopo.',
      },
      {
        nome: 'contenuto',
        etichetta: 'La fiera, un argomento alla volta',
        tipo: 'ricco',
        aParti: true,
        aiuto: 'Per ogni argomento un titolo e sotto due o tre frasi. L’etichetta gialla dice dove finisce sul sito.',
      },
      { nome: 'dati', etichetta: 'Tabella dei dati', tipo: 'righe', max: 1000, aiuto: 'Compare accanto al secondo argomento, nella fascia nera.' },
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

export const nomiLingua: Record<Lingua, string> = { it: 'italiano', en: 'inglese' };
