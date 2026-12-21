import manifest from '../data/ritagli-immagini.json';
import type { Immagine } from './immagini';

export type UsoRitaglio = 'home' | 'hero' | 'ritratto' | 'prodotto' | 'scheda' | 'tecnologia' | 'rete';

interface VarianteRitaglio {
  dispositivo: 'mobile' | 'tablet' | 'desktop' | 'desktopLargo' | 'desktopXL';
  media: string;
  /* Foto rielaborata a mano: usata così com'è, senza velo a sfumatura né versione «intera» su mobile. */
  manuale?: boolean;
  immagini: { src: string; larghezza: number; altezza: number }[];
}

const ritagli = manifest as Record<string, VarianteRitaglio[]>;

export function variantiRitaglio(immagine: Immagine, uso: UsoRitaglio, percorso = '') {
  return ritagli[`${uso}:${immagine.src}:${percorso}`] ?? ritagli[`${uso}:${immagine.src}:`] ?? [];
}

export const hasRitaglioManuale = (varianti: VarianteRitaglio[], dispositivo?: VarianteRitaglio['dispositivo']) =>
  varianti.some((variante) => variante.manuale && (!dispositivo || variante.dispositivo === dispositivo));

/* Il browser sceglie il primo <source> che combacia. Con intervalli chiusi (min-width: 768px e max-width: 899px)
   tra 899px e 900px, cioè con larghezze frazionarie come quelle di DevTools o dello zoom, non combacia nessuno e
   per un istante compare l'immagine di riserva, cioè quella vecchia. Perciò ogni voce usa solo il limite inferiore
   (le più larghe per prime) e la più stretta, che ha solo il limite superiore, va in testa con un confronto stretto. */
export function mediaContinua(media: string) {
  const minimo = media.match(/min-width:\s*(\d+)px/)?.[1];
  if (minimo) return `(min-width: ${minimo}px)`;
  const massimo = media.match(/max-width:\s*(\d+)px/)?.[1];
  return massimo ? `(width < ${Number(massimo) + 1}px)` : media;
}

/* Posto nell'elenco: prima la versione più stretta (solo limite superiore), poi le altre dalla più larga
   alla più stretta, in fondo quella valida sempre. */
function posto(media: string) {
  const minimo = media.match(/min-width:\s*(\d+)px/)?.[1];
  if (minimo) return -Number(minimo);
  return media.includes('max-width') ? -Infinity : Infinity;
}

/* Le varianti nell'ordine giusto per i <source>, ognuna con il suo media senza buchi. */
export function sorgentiRitaglio(varianti: VarianteRitaglio[]) {
  return [...varianti]
    .sort((a, b) => posto(a.media) - posto(b.media))
    .map((variante) => ({ ...variante, media: mediaContinua(variante.media) }));
}

export const srcsetRitaglio = (variante: VarianteRitaglio) => variante.immagini.map((immagine) => `${immagine.src} ${immagine.larghezza}w`).join(', ');
