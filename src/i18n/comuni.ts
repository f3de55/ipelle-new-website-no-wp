import type { Lingua } from './lingue';
import type { Pagina } from './rotte';

export const menu: { pagina: Pagina; etichetta: Record<Lingua, string> }[] = [
  { pagina: 'home', etichetta: { it: 'Home', en: 'Home' } },
  { pagina: 'servizi', etichetta: { it: 'Servizi', en: 'Services' } },
  { pagina: 'prodotti', etichetta: { it: 'Prodotti', en: 'Products' } },
  { pagina: 'azienda', etichetta: { it: 'Azienda', en: 'Company' } },
  { pagina: 'eventi', etichetta: { it: 'Eventi', en: 'Events' } },
  { pagina: 'contatti', etichetta: { it: 'Contatti', en: 'Contacts' } },
];

export const contatti = {
  telefono: { numero: '+39 376 004 4178', link: 'tel:393760044178' },
  cellulare: { numero: '+39 320 8375767', link: 'tel:3208375767' },
  email: 'contactme@ipelle.eu',
  credits: 'mailto:fedecpz03@gmail.com',
};

export const comuni = {
  it: {
    saltaAlContenuto: 'Vai al contenuto',
    ufficio: 'Ufficio:',
    mobile: 'Mobile',
    apriMenu: 'Menu di commutazione',
    navigazione: 'Header Navbar',
    passaA: (codice: string) => `Passa a ${codice}(${codice})`,
    ragioneSociale: 'I.Pelle2 s.r.l.s',
    sede: 'Sede legale ed operativa: Via della Vittoria 37, 20017 Rho (MI) - Rea MI: 2749559 - Codice Fiscale: 13880860963',
    linkUtili: 'Link Utili',
    informativa: 'Informativa',
    privacy: 'Privacy Policy',
    termini: 'Termini e condizioni',
    credits: 'Credits',
    leggiTutto: 'Leggi tutto',
    leggiDiPiuSu: (nome: string) => `Leggi di più su "${nome}"`,
    visitaCategoria: (nome: string) => `Visita categoria del prodotto ${nome}`,
    scopriDiPiu: 'Scopri di più',
    home: 'Home',
    precedente: 'Diapositiva precedente',
    apriGalleria: 'Visualizza la galleria di immagini a schermo intero',
    chiudi: 'Chiudi (Esc)',
    successiva: 'Diapositiva successiva',
  },
  en: {
    saltaAlContenuto: 'Skip to content',
    ufficio: 'Office:',
    mobile: 'Mobile',
    apriMenu: 'Menu Toggle',
    navigazione: 'Header Navbar',
    passaA: (codice: string) => `Switch to ${codice}(${codice})`,
    ragioneSociale: 'I.Pelle2 s.r.l.s',
    sede: 'Registered office and operating headquarters: Via della Vittoria 37, 20017 Rho (MI) - REA MI: 2749559 - Tax Code: 13880860963',
    linkUtili: 'Useful Links',
    informativa: 'Information',
    privacy: 'Privacy Policy',
    termini: 'Terms and Conditions',
    credits: 'Credits',
    leggiTutto: 'Read more',
    leggiDiPiuSu: (nome: string) => `Read more about “${nome}”`,
    visitaCategoria: (nome: string) => `Visit product category ${nome}`,
    scopriDiPiu: 'Discover more',
    home: 'Home',
    precedente: 'Previous slide',
    apriGalleria: 'View full-screen image gallery',
    chiudi: 'Close (Esc)',
    successiva: 'Next slide',
  },
} satisfies Record<Lingua, Record<string, unknown>>;
