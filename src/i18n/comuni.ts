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

export const vociMenu = menu.filter(({ pagina }) => pagina !== 'home' && pagina !== 'servizi');

export const etichetta = (pagina: Pagina, lingua: Lingua) => menu.find((m) => m.pagina === pagina)!.etichetta[lingua];

export const briciola = (pagina: Pagina, lingua: Lingua) => ({ nome: etichetta(pagina, lingua), href: pagine[pagina][lingua] });

export const contatti = {
  telefono: { numero: '+39\u00a0376\u00a0004\u00a04178', link: 'tel:+393760044178' },
  cellulare: { numero: '+39\u00a0320\u00a08375767', link: 'tel:+393208375767' },
  email: 'contactme@ipelle.eu',
  ragioneSociale: 'I.Pelle² S.R.L.S.',
  indirizzo: { via: 'Via della Vittoria, 37', cap: '20017', citta: 'Rho', provincia: 'MI' },
  mappa: 'https://maps.app.goo.gl/3EuwJXdeFYSnHN7aA',
  profiloGoogle:
    'https://www.google.com/maps/place/I.Pelle%5E2+SRLS/@45.5156061,9.0263257,17z/data=!3m1!4b1!4m6!3m5!1s0x4786eb6e4ba6749d:0x62d8514557fae33d!8m2!3d45.5156061!4d9.0263257!16s%2Fg%2F11w_dyzzt1',
  rea: '2749559',
  codiceFiscale: '13880860963',
  credits: 'mailto:fedecpz03@gmail.com',
};

const { via, cap, citta, provincia } = contatti.indirizzo;
export const indirizzo = [via, `${cap} ${citta} (${provincia})`];

export const azienda = {
  nome: 'I.Pelle²',
  altriNomi: ['I.Pelle 2', 'IPelle', 'I Pelle 2', 'I.Pelle2'],
  fondazione: '2023',
  slogan: 'Engineering, Marketing & Sales Company',
  fondatore: { nome: 'Christian Pellegrino', ruolo: { it: 'Fondatore', en: 'Founder' } },
  socia: { nome: 'Giada Pellegrino', ruolo: { it: 'Socia', en: 'Partner' } },
  paesi: ['IT', 'FR', 'ES'],
  presentazione: {
    it: 'I.Pelle², nata nel 2023 e con sede a Rho (Milano), offre servizi tecnici, di marketing e commerciali. Affianca le imprese con engineering, progettazione CAD 3D, prototipazione, procurement, vendite e business development in Italia e in Europa, con agenti in Francia e Spagna. Progetta, reperisce, prototipa, ingegnerizza e commercializza su commissione interruttori, ventilatori, elettronica, meccanica specializzata e sistemi di sanificazione, con supporto alla scelta anche per i privati. Nasce dall’esperienza di oltre 30 anni di Christian Pellegrino in ruoli tecnici e commerciali, con Giada Pellegrino e una rete di professionisti e partner.',
    en: 'Founded in 2023, I.Pelle² provides technical services, marketing and sales support from Rho, near Milan, Italy. It supports businesses with engineering, 3D CAD design, prototyping, procurement, sales and business development in Italy and Europe, with agents in France and Spain. On its clients’ behalf it designs, sources, prototypes, engineers and markets switches, fans, electronics, specialized mechanics and sanitization systems, with product selection support also available to individual customers. It draws on Christian Pellegrino’s more than 30 years of technical and commercial experience, together with Giada Pellegrino and a network of specialists and partners.',
  },
  competenze: {
    it: [
      'Progettazione CAD 3D',
      'Ingegneria di prodotto',
      'Prototipazione rapida',
      'Stampi a passo',
      'Sistemi elettrici',
      'Procurement e ricerca fornitori',
      'Marketing e posizionamento di prodotto',
      'Sviluppo commerciale e reti di agenti',
      'Business development',
      'Interruttori e micro switch',
      'Ventilatori industriali',
      'Elettronica per apparati',
      'Meccanica di precisione',
      'Sanificazione di aria e superfici',
      'Elettromeccanica',
      'Apparecchiature a biomassa',
      'Stampaggio termoplastico e termoformatura',
    ],
    en: [
      '3D CAD design',
      'Product engineering',
      'Rapid prototyping',
      'Progressive dies',
      'Electrical systems',
      'Procurement and supplier sourcing',
      'Marketing and product positioning',
      'Sales development and agent networks',
      'Business development',
      'Switches and microswitches',
      'Industrial fans',
      'Electronics for equipment',
      'Precision mechanics',
      'Air and surface sanitization',
      'Electromechanics',
      'Biomass equipment',
      'Thermoplastic molding and thermoforming',
    ],
  },
} as const;

export const comuni = traduzioni({
  it: {
    saltaAlContenuto: 'Vai al contenuto',
    briciole: 'Percorso',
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
    leggiDiPiuSu: (nome: string) => `Leggi di più su «${nome}»`,
    visitaCategoria: (nome: string) => `Vai alla categoria «${nome}»`,
    scopriDiPiu: 'Scopri di più',
    precedente: 'Precedente',
    successiva: 'Successiva',
    apriGalleria: 'Visualizza la galleria di immagini a schermo intero',
    chiudi: 'Chiudi (Esc)',
    cta: {
      titolo: 'Hai un progetto o cerchi una soluzione?',
      testo:
        '<p>Raccontaci di cosa hai bisogno: ti aiutiamo a individuare i <strong>servizi, i prodotti e il supporto</strong> più adatti alle tue esigenze.</p>',
      bottone: 'CONTATTACI',
    },
  },
  en: {
    saltaAlContenuto: 'Skip to content',
    briciole: 'Breadcrumb',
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
    visitaCategoria: (nome: string) => `Go to the “${nome}” category`,
    scopriDiPiu: 'Discover more',
    precedente: 'Previous',
    successiva: 'Next',
    apriGalleria: 'View full-screen image gallery',
    chiudi: 'Close (Esc)',
    cta: {
      titolo: 'Have a project or need a solution?',
      testo: '<p>Tell us what you need: we can help you find the <strong>services, products and support</strong> that suit your requirements.</p>',
      bottone: 'CONTACT US',
    },
  },
});
