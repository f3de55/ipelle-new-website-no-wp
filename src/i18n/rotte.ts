import type { Lingua } from './lingue';

export const pagine = {
  home: { it: '/', en: '/en/' },
  servizi: { it: '/servizi/', en: '/en/services/' },
  prodotti: { it: '/prodotti/', en: '/en/products/' },
  azienda: { it: '/azienda/', en: '/en/company/' },
  eventi: { it: '/eventi/', en: '/en/events/' },
  eventiNext: { it: '/eventi/categoria/next/', en: '/en/events/category/next/' },
  eventiArchivio: { it: '/eventi/categoria/archivio/', en: '/en/events/category/archive/' },
  contatti: { it: '/contatti/', en: '/en/contacts/' },
  privacy: { it: '/privacy-policy/', en: '/en/privacy-policy/' },
  termini: { it: '/termini-e-condizioni/', en: '/en/terms-and-conditions/' },
} as const satisfies Record<string, Record<Lingua, string>>;

export type Pagina = keyof typeof pagine;

export const prefissi = {
  servizio: { it: '/servizio/', en: '/en/service/' },
  prodotto: { it: '/prodotti/', en: '/en/products/' },
  categoria: { it: '/categoria-prodotto/', en: '/en/product-category/' },
  evento: { it: '/eventi/', en: '/en/events/' },
  next: { it: '/next/', en: '/en/next/' },
  archivio: { it: '/archivio/', en: '/en/archive/' },
} as const satisfies Record<string, Record<Lingua, string>>;

export type TipoPercorso = keyof typeof prefissi;

export const percorso = (tipo: TipoPercorso, lingua: Lingua, slug: string) => `${prefissi[tipo][lingua]}${slug}/`;
