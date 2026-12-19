import { traduzioni, type Lingua } from './lingue';
import { pagine, type Pagina } from './rotte';

export const menu: { pagina: Pagina; etichetta: Record<Lingua, string> }[] = [
  { pagina: 'home', etichetta: { it: 'Home', en: 'Home' } },
  { pagina: 'servizi', etichetta: { it: 'Servizi', en: 'Services' } },
  { pagina: 'prodotti', etichetta: { it: 'Prodotti', en: 'Products' } },
  { pagina: 'azienda', etichetta: { it: 'Azienda', en: 'Company' } },
  { pagina: 'eventi', etichetta: { it: 'Eventi', en: 'Events' } },
  { pagina: 'contatti', etichetta: { it: 'Contatti', en: 'Contacts' } },
];

/** Nome di una pagina del menu, lo stesso usato nelle briciole. */
export const etichetta = (pagina: Pagina, lingua: Lingua) => menu.find((m) => m.pagina === pagina)!.etichetta[lingua];

/** Briciola che porta a una pagina del menu. */
export const briciola = (pagina: Pagina, lingua: Lingua) => ({ nome: etichetta(pagina, lingua), href: pagine[pagina][lingua] });

export const contatti = {
  telefono: { numero: '+39 376 004 4178', link: 'tel:+393760044178' },
  cellulare: { numero: '+39 320 8375767', link: 'tel:+393208375767' },
  email: 'contactme@ipelle.eu',
  ragioneSociale: 'I.Pelle² S.R.L.S.',
  indirizzo: ['Via della Vittoria, 37', '20017 Rho (MI)'],
  mappa: 'https://maps.app.goo.gl/3EuwJXdeFYSnHN7aA',
  rea: '2749559',
  codiceFiscale: '13880860963',
  credits: 'mailto:fedecpz03@gmail.com',
};

/**
 * Chi è I.Pelle², in poche frasi fattuali: la usano i dati strutturati (JSON-LD) e /llms.txt,
 * cioè quello che leggono Google e gli assistenti AI. Va tenuta allineata ai testi del sito.
 */
export const azienda = {
  nome: 'I.Pelle²',
  altriNomi: ['I.Pelle 2', 'IPelle', 'I Pelle 2', 'I.Pelle2'],
  slogan: 'Engineering, Marketing & Sales Company',
  fondatore: { nome: 'Christian Pellegrino', ruolo: { it: 'CEO e fondatore', en: 'CEO and founder' } },
  socia: { nome: 'Giada Pellegrino', ruolo: { it: 'Socia', en: 'Partner' } },
  paesi: ['IT', 'FR', 'ES'],
  presentazione: {
    it: 'I.Pelle² è un partner tecnico-commerciale B2B con sede a Rho (Milano). Affianca le aziende industriali lungo tutta la vita di un prodotto: progettazione CAD 3D, prototipazione, procurement, marketing, vendite e business development, in Italia e in Europa, con agenti a provvigione in Francia e Spagna. Nata dagli oltre 30 anni di esperienza industriale e commerciale di Christian Pellegrino, è guidata insieme a Giada Pellegrino.',
    en: 'I.Pelle² is a B2B technical and sales partner based in Rho (Milan, Italy). It supports industrial companies throughout the life of a product: 3D CAD design, prototyping, procurement, marketing, sales and business development, in Italy and across Europe, with commission-based agents in France and Spain. Built on Christian Pellegrino’s more than 30 years of industrial and sales experience, it is run together with Giada Pellegrino.',
  },
  competenze: {
    it: [
      'Progettazione CAD 3D',
      'Ingegneria di prodotto',
      'Prototipazione rapida',
      'Stampi a passo',
      'Sistemi elettrici',
      'Procurement e ricerca fornitori',
      'Marketing B2B',
      'Vendite B2B e reti di agenti',
      'Business development',
      'Interruttori e micro switch',
      'Ventilatori industriali',
      'Elettronica per apparati',
      'Meccanica di precisione',
      'Sanificazione di aria e superfici',
    ],
    en: [
      '3D CAD design',
      'Product engineering',
      'Rapid prototyping',
      'Progressive dies',
      'Electrical systems',
      'Procurement and supplier sourcing',
      'B2B marketing',
      'B2B sales and agent networks',
      'Business development',
      'Switches and microswitches',
      'Industrial fans',
      'Electronics for equipment',
      'Precision mechanics',
      'Air and surface sanitization',
    ],
  },
} as const;

export const comuni = traduzioni({
  it: {
    saltaAlContenuto: 'Vai al contenuto',
    recapiti: 'Recapiti',
    ufficio: 'Ufficio:',
    mobile: 'Mobile',
    apriMenu: 'Apri il menu',
    chiudiMenu: 'Chiudi il menu',
    navigazione: 'Menu principale',
    passaA: (lingua: string) => `Passa a ${lingua}`,
    sede: 'Sede legale e operativa',
    rea: 'REA MI',
    codiceFiscale: 'Codice fiscale',
    apriMappa: 'Apri la sede in Google Maps (nuova finestra)',
    linkUtili: 'Link Utili',
    informativa: 'Informativa',
    privacy: 'Privacy Policy',
    termini: 'Termini e condizioni',
    credits: 'Credits',
    leggiTutto: 'Leggi tutto',
    leggiDiPiuSu: (nome: string) => `Leggi di più su "${nome}"`,
    visitaCategoria: (nome: string) => `Visita categoria del prodotto ${nome}`,
    scopriDiPiu: 'Scopri di più',
    precedente: 'Precedente',
    successiva: 'Successiva',
    apriGalleria: 'Visualizza la galleria di immagini a schermo intero',
    chiudi: 'Chiudi (Esc)',
    cta: {
      titolo: 'Pronto a far crescere il tuo business?',
      testo:
        '<p>Vuoi raggiungere <strong>nuovi traguardi</strong>? Scopri come possiamo aiutarti a <strong>crescere e ad affrontare</strong> le sfide del mercato.</p>',
      bottone: 'CONTATTACI',
    },
  },
  en: {
    saltaAlContenuto: 'Skip to content',
    recapiti: 'Contacts',
    ufficio: 'Office:',
    mobile: 'Mobile',
    apriMenu: 'Open menu',
    chiudiMenu: 'Close menu',
    navigazione: 'Main menu',
    passaA: (lingua: string) => `Switch to ${lingua}`,
    sede: 'Registered office and headquarters',
    rea: 'REA MI',
    codiceFiscale: 'Tax code',
    apriMappa: 'Open our office in Google Maps (new window)',
    linkUtili: 'Useful Links',
    informativa: 'Information',
    privacy: 'Privacy Policy',
    termini: 'Terms and Conditions',
    credits: 'Credits',
    leggiTutto: 'Read more',
    leggiDiPiuSu: (nome: string) => `Read more about “${nome}”`,
    visitaCategoria: (nome: string) => `Visit product category ${nome}`,
    scopriDiPiu: 'Discover more',
    precedente: 'Previous',
    successiva: 'Next',
    apriGalleria: 'View full-screen image gallery',
    chiudi: 'Close (Esc)',
    cta: {
      titolo: 'Ready to grow your business?',
      testo: '<p>Looking to reach <strong>new milestones</strong>? Discover how we can help you <strong>grow and tackle</strong> market challenges.</p>',
      bottone: 'CONTACT US',
    },
  },
});
