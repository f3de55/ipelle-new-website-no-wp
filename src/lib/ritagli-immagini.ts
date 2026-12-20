import manifest from '../data/ritagli-immagini.json';
import type { Immagine } from './immagini';

export type UsoRitaglio = 'home' | 'hero' | 'ritratto' | 'prodotto' | 'scheda' | 'tecnologia';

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

export const srcsetRitaglio = (variante: VarianteRitaglio) => variante.immagini.map((immagine) => `${immagine.src} ${immagine.larghezza}w`).join(', ');
