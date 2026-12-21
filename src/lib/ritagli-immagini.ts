import manifest from '../data/ritagli-immagini.json';
import type { Immagine } from './immagini';

export type UsoRitaglio = 'home' | 'hero' | 'ritratto' | 'prodotto' | 'scheda' | 'tecnologia' | 'rete';

interface VarianteRitaglio {
  dispositivo: 'mobile' | 'tablet' | 'desktop' | 'desktopLargo' | 'desktopXL';
  media: string;
  manuale?: boolean;
  immagini: { src: string; larghezza: number; altezza: number }[];
}

const ritagli = manifest as Record<string, VarianteRitaglio[]>;

export function variantiRitaglio(immagine: Immagine, uso: UsoRitaglio, percorso = '') {
  return ritagli[`${uso}:${immagine.src}:${percorso}`] ?? ritagli[`${uso}:${immagine.src}:`] ?? [];
}

export const hasRitaglioManuale = (varianti: VarianteRitaglio[], dispositivo?: VarianteRitaglio['dispositivo']) =>
  varianti.some((variante) => variante.manuale && (!dispositivo || variante.dispositivo === dispositivo));

export function mediaContinua(media: string) {
  const minimo = media.match(/min-width:\s*(\d+)px/)?.[1];
  if (minimo) return `(min-width: ${minimo}px)`;
  const massimo = media.match(/max-width:\s*(\d+)px/)?.[1];
  return massimo ? `(width < ${Number(massimo) + 1}px)` : media;
}

function posto(media: string) {
  const minimo = media.match(/min-width:\s*(\d+)px/)?.[1];
  if (minimo) return -Number(minimo);
  return media.includes('max-width') ? -Infinity : Infinity;
}

export function sorgentiRitaglio(varianti: VarianteRitaglio[]) {
  return [...varianti].sort((a, b) => posto(a.media) - posto(b.media)).map((variante) => ({ ...variante, media: mediaContinua(variante.media) }));
}

export const srcsetRitaglio = (variante: VarianteRitaglio) => variante.immagini.map((immagine) => `${immagine.src} ${immagine.larghezza}w`).join(', ');
