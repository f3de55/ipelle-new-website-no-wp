export interface Immagine {
  src: string;
  larghezza: number;
  altezza: number;
  larghezze: number[];
  didascalia?: string;
}

export const LARGHEZZE = [480, 960, 1440, 1920, 2560];
export const PESO_MASSIMO = 20 * 1024 * 1024;

const piuVicina = (img: Immagine, larghezza: number) => img.larghezze.find((l) => l >= larghezza) ?? img.larghezze.at(-1)!;

export const url = (img: Immagine, larghezza = 1440) => `${img.src}-${piuVicina(img, larghezza)}.webp`;

export const srcset = (img: Immagine) => img.larghezze.map((l) => `${img.src}-${l}.webp ${l}w`).join(', ');
