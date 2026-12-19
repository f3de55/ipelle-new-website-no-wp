import manifest from '../data/ritagli-immagini.json';
import type { Immagine } from './immagini';

export type UsoRitaglio = 'home' | 'hero' | 'ritratto' | 'prodotto' | 'tecnologia' | 'sede';

interface VarianteRitaglio {
  dispositivo: 'mobile' | 'tablet' | 'desktop' | 'desktopLargo' | 'desktopXL';
  media: string;
  immagini: { src: string; larghezza: number; altezza: number }[];
}

const ritagli = manifest as Record<string, VarianteRitaglio[]>;

export function variantiRitaglio(immagine: Immagine, uso: UsoRitaglio, percorso = '') {
  return ritagli[`${uso}:${immagine.src}:${percorso}`] ?? ritagli[`${uso}:${immagine.src}:`] ?? [];
}

export const srcsetRitaglio = (variante: VarianteRitaglio) => variante.immagini.map((immagine) => `${immagine.src} ${immagine.larghezza}w`).join(', ');
