import { immaginiPagine } from '../data/immagini-pagine';
import type { Immagine } from './immagini';

/** Foto di ripiego per le voci che non ne hanno nessuna propria. */
export const sfondoGenerico: Immagine = immaginiPagine['servizi-hero'];

/** Sfondo in alto nella pagina: senza uno sfondo proprio si usa la foto della card, poi quella generica. */
export const sfondoDi = (voce: { sfondo?: Immagine; copertina?: Immagine; immagine?: Immagine }): Immagine =>
  voce.sfondo ?? voce.copertina ?? voce.immagine ?? sfondoGenerico;
