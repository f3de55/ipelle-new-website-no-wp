import { immaginiPagine } from '../data/immagini-pagine';
import type { Immagine } from './immagini';

export const sfondoGenerico: Immagine = immaginiPagine['servizi-hero'];

export const sfondoDi = (voce: { sfondo?: Immagine; copertina?: Immagine; immagine?: Immagine }): Immagine =>
  voce.sfondo ?? voce.copertina ?? voce.immagine ?? sfondoGenerico;
