import type { Lingua } from './lingue';
import type { ChiaveRotta } from './rotte';

export const menuPrincipale: { chiave: ChiaveRotta; etichetta: Record<Lingua, string> }[] = [
  { chiave: 'home', etichetta: { it: 'Home', en: 'Home' } },
  { chiave: 'servizi', etichetta: { it: 'Servizi', en: 'Services' } },
  { chiave: 'prodotti', etichetta: { it: 'Prodotti', en: 'Products' } },
  { chiave: 'azienda', etichetta: { it: 'Azienda', en: 'Company' } },
  { chiave: 'eventi', etichetta: { it: 'Eventi', en: 'Events' } },
  { chiave: 'contatti', etichetta: { it: 'Contatti', en: 'Contacts' } },
];

export const passaA: Record<Lingua, (codice: string) => string> = {
  it: (codice) => `Passa a ${codice}(${codice})`,
  en: (codice) => `Switch to ${codice}(${codice})`,
};
