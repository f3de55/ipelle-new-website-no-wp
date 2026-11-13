import type { Lingua } from '../i18n/lingue';
import type { Immagine } from './immagini';

export interface Seo {
  titolo?: string;
  descrizione?: string;
}

interface Voce<T> {
  id: string;
  pubblicato: boolean;
  it?: T;
  en?: T;
}

export interface TestiServizio {
  slug: string;
  nome: string;
  titolo: string;
  sottotitolo: string;
  estratto: string;
  contenuto: string;
  seo: Seo;
}

export interface Servizio extends Voce<TestiServizio> {
  sfondo: Immagine;
}

export interface TestiCategoria {
  slug: string;
  nome: string;
  sottotitolo: string;
  seo: Seo;
}

export interface Categoria extends Voce<TestiCategoria> {
  sfondo: Immagine;
  immagine: Immagine;
}

export interface TestiProdotto {
  slug: string;
  nome: string;
  descrizione: string;
  seo: Seo;
}

export interface Prodotto extends Voce<TestiProdotto> {
  categoria: string;
  immagine: Immagine;
}

export interface TestiEvento {
  slug: string;
  titolo: string;
  luogo: string;
  contenuto: string;
  seo: Seo;
}

export interface Evento extends Voce<TestiEvento> {
  creato: string;
  inizio: string | null;
  fine: string | null;
  sfondo: Immagine;
  copertina: Immagine;
}

export interface Contenuti {
  servizi: Servizio[];
  categorie: Categoria[];
  prodotti: Prodotto[];
  eventi: Evento[];
}

export type NomeCollezione = keyof Contenuti;

export type Tradotto<T extends Voce<unknown>> = Omit<T, Lingua> & NonNullable<T[Lingua]>;
