import type { Lingua } from './lingue';

export const rotte = {
  azienda: { it: '/azienda/', en: '/en/company/' },
  'categoria-prodotto/01-sistemi-sanificazione': { it: '/categoria-prodotto/01-sistemi-sanificazione/', en: '/en/product-category/01-sanitization-systems/' },
  'categoria-prodotto/02-meccanica-specializzata': { it: '/categoria-prodotto/02-meccanica-specializzata/', en: '/en/product-category/02-specialized-mechanics/' },
  'categoria-prodotto/03-interruttori': { it: '/categoria-prodotto/03-interruttori/', en: '/en/product-category/03-switches/' },
  'categoria-prodotto/04-elettronica': { it: '/categoria-prodotto/04-elettronica/', en: '/en/product-category/04-electronics/' },
  'categoria-prodotto/05-apparati-ventilanti': { it: '/categoria-prodotto/05-apparati-ventilanti/', en: '/en/product-category/05-ventilation-systems/' },
  contatti: { it: '/contatti/', en: '/en/contacts/' },
  eventi: { it: '/eventi/', en: '/en/events/' },
  'eventi/categoria/archivio': { it: '/eventi/categoria/archivio/', en: '/en/events/category/archive/' },
  'eventi/categoria/next': { it: '/eventi/categoria/next/', en: '/en/events/category/next/' },
  home: { it: '/', en: '/en/' },
  'privacy-policy': { it: '/privacy-policy/', en: '/en/privacy-policy/' },
  prodotti: { it: '/prodotti/', en: '/en/products/' },
  'prodotti/elettronica': { it: '/prodotti/elettronica/', en: '/en/products/electronics/' },
  'prodotti/interruttori': { it: '/prodotti/interruttori/', en: '/en/products/switches/' },
  'prodotti/meccanica-specializzata': { it: '/prodotti/meccanica-specializzata/', en: '/en/products/specialized-mechanics/' },
  'prodotti/sanificazione-ambientale': { it: '/prodotti/sanificazione-ambientale/', en: '/en/products/environmental-sanitation/' },
  'prodotti/ventilatori': { it: '/prodotti/ventilatori/', en: '/en/products/fans/' },
  servizi: { it: '/servizi/', en: '/en/services/' },
  'servizio/business-development': { it: '/servizio/business-development/', en: '/en/service/business-development/' },
  'servizio/engineering': { it: '/servizio/engineering/', en: '/en/service/engineering/' },
  'servizio/marketing': { it: '/servizio/marketing/', en: '/en/service/marketing/' },
  'servizio/procurement': { it: '/servizio/procurement/', en: '/en/service/procurement/' },
  'servizio/prototyping': { it: '/servizio/prototyping/', en: '/en/service/prototyping/' },
  'servizio/sales': { it: '/servizio/sales/', en: '/en/service/sales/' },
  'termini-e-condizioni': { it: '/termini-e-condizioni/', en: '/en/terms-and-conditions/' },
} as const satisfies Record<string, Record<Lingua, string>>;

export type ChiaveRotta = keyof typeof rotte;

export const rotta = (lingua: Lingua) => (chiave: ChiaveRotta) => rotte[chiave][lingua];
