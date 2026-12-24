import type { Lingua } from '../i18n/lingue';
import type { Immagine } from './immagini';

interface Seo {
  titolo?: string;
  descrizione?: string;
}

interface Voce<T> {
  id: string;
  pubblicato: boolean;
  it?: T;
  en?: T;
  precedenti?: Partial<Record<Lingua, string[]>>;
  daRivedere?: boolean;
}

interface TestiServizio {
  slug: string;
  nome: string;
  titolo: string;
  sottotitolo: string;
  estratto: string;
  contenuto: string;
  seo: Seo;
}

export interface Servizio extends Voce<TestiServizio> {
  sfondo?: Immagine;
}

interface TestiCategoria {
  slug: string;
  nome: string;
  titolo?: string;
  sottotitolo: string;
  seo: Seo;
}

export interface Categoria extends Voce<TestiCategoria> {
  sfondo?: Immagine;
  immagine: Immagine;
}

interface TestiProdotto {
  slug: string;
  nome: string;
  titolo?: string;
  sottotitolo?: string;
  descrizione: string;
  seo: Seo;
}

export interface Prodotto extends Voce<TestiProdotto> {
  categoria: string;
  immagine: Immagine;
}

interface TestiEvento {
  slug: string;
  titolo: string;
  luogo: string;
  breve?: string;
  partecipazione?: string;
  dati?: string;
  contenuto: string;
  seo: Seo;
}

export interface Evento extends Voce<TestiEvento> {
  creato: string;
  inizio: string | null;
  fine: string | null;
  sfondo?: Immagine;
  copertina: Immagine;
  foto?: Immagine;
  aMano?: boolean;
  inArrivo?: true;
}

export interface Contenuti {
  servizi: Servizio[];
  categorie: Categoria[];
  prodotti: Prodotto[];
  eventi: Evento[];
}

export type NomeCollezione = keyof Contenuti;

export type Tradotto<T extends Voce<unknown>> = Omit<T, Lingua> & NonNullable<T[Lingua]>;
