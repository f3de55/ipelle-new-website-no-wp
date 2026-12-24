import type { Lingua } from './lingue';
import type { Pagina } from './rotte';

export interface Seo {
  titolo: string;
  descrizione?: string;
  robots?: string;
  ogTipo?: string;
  ogTitolo?: string;
  ogDescrizione?: string;
  ogImmagine?: string;
  ogImmagineAlt?: string;
}

export const marchio = 'I.Pelle²';

const nonIndicizzare = 'follow, noindex, nosnippet';

export const seo: Record<Pagina, Record<Lingua, Seo>> = {
  home: {
    it: {
      titolo: 'Servizi tecnici, marketing e commerciali | I.Pelle²',
      descrizione:
        'I.Pelle² a Rho: engineering, prototipazione, procurement, marketing e vendite per le imprese. Componenti e soluzioni anche per privati. Scopri cosa facciamo.',
      ogTitolo: 'I.Pelle²: servizi tecnici, marketing e commerciali',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'I.Pelle², servizi tecnici, marketing e commerciali a Rho (Milano)',
    },
    en: {
      titolo: 'Technical, marketing and sales services | I.Pelle²',
      descrizione:
        'I.Pelle² in Rho, Italy: engineering, prototyping, procurement, marketing and sales for businesses. Components and solutions for individual customers too.',
      ogTitolo: 'I.Pelle²: technical, marketing and sales services',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'I.Pelle², technical, marketing and sales services in Rho (Milan, Italy)',
    },
  },
  servizi: {
    it: {
      titolo: 'Engineering, marketing e sviluppo commerciale | I.Pelle²',
      descrizione:
        'Progettazione CAD 3D, prototipazione, ricerca fornitori, marketing, vendite e business development. I servizi I.Pelle² per sviluppare prodotti e mercati.',
      ogImmagine: '/media/condivisione/servizi.jpg',
      ogImmagineAlt: 'I servizi di I.Pelle²',
    },
    en: {
      titolo: 'Engineering, marketing and business development | I.Pelle²',
      descrizione:
        '3D CAD design, prototyping, supplier sourcing, marketing, sales and business development. I.Pelle² services to support your products and market presence.',
      ogImmagine: '/media/condivisione/servizi.jpg',
      ogImmagineAlt: 'I.Pelle² services',
    },
  },
  prodotti: {
    it: {
      titolo: 'Componenti tecnici e sistemi di sanificazione | I.Pelle²',
      descrizione:
        'Interruttori, ventilatori, elettronica, meccanica specializzata e sistemi di sanificazione: I.Pelle² li progetta, reperisce e commercializza su commissione.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'I prodotti di I.Pelle²',
    },
    en: {
      titolo: 'Technical components and sanitization systems | I.Pelle²',
      descrizione: 'Switches, fans, electronics, specialized mechanics and sanitization systems that I.Pelle² designs, sources and markets on your behalf.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'I.Pelle² products',
    },
  },
  azienda: {
    it: {
      titolo: 'Chi siamo: storia, visione e network | I.Pelle²',
      descrizione:
        'I.Pelle² a Rho: l’esperienza tecnica e commerciale di Christian Pellegrino, con Giada Pellegrino e una rete di partner in Italia e in Europa.',
      ogImmagine: '/media/condivisione/mappa.jpg',
      ogImmagineAlt: 'La rete commerciale europea di I.Pelle²',
    },
    en: {
      titolo: 'About us: story, vision and network | I.Pelle²',
      descrizione:
        'I.Pelle² in Rho, Italy: Christian Pellegrino’s technical and commercial experience, with Giada Pellegrino and a network of partners in Italy and Europe.',
      ogImmagine: '/media/condivisione/mappa.jpg',
      ogImmagineAlt: 'The I.Pelle² European sales network',
    },
  },
  eventi: {
    it: {
      titolo: 'Fiere ed eventi di settore | I.Pelle²',
      descrizione:
        'Fiere e appuntamenti seguiti da I.Pelle²: componentistica, riscaldamento, agroalimentare e nuove tecnologie. Consulta date, luoghi e archivio degli eventi.',
      ogTipo: 'website',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
    en: {
      titolo: 'Trade fairs and industry events | I.Pelle²',
      descrizione: 'Trade fairs and events followed by I.Pelle²: components, heating, food and new technologies. Browse dates, venues and past events.',
      ogTipo: 'website',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
  },
  eventiNext: {
    it: {
      titolo: 'Prossime fiere ed eventi | I.Pelle²',
      descrizione: 'Le prossime fiere di settore a cui partecipa I.Pelle²: date e luoghi per fissare un incontro con il nostro team.',
      ogTipo: 'website',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
    en: {
      titolo: 'Upcoming trade fairs and events | I.Pelle²',
      descrizione: 'The upcoming industry trade fairs I.Pelle² will attend: dates and venues to arrange a meeting with our team.',
      ogTipo: 'website',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
  },
  eventiArchivio: {
    it: {
      titolo: 'Archivio fiere ed eventi | I.Pelle²',
      descrizione:
        'Consulta l’archivio I.Pelle² delle fiere e degli eventi: date, luoghi e temi degli appuntamenti dedicati a prodotti, tecnologie e relazioni commerciali.',
      ogTipo: 'website',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
    en: {
      titolo: 'Past trade fairs and events | I.Pelle²',
      descrizione:
        'Browse the I.Pelle² archive of trade fairs and events: dates, venues and topics covering products, technologies and business relationships.',
      ogTipo: 'website',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
  },
  contatti: {
    it: {
      titolo: 'Contatti: richiedi una consulenza | I.Pelle²',
      descrizione:
        'Contatta I.Pelle² per servizi tecnici, marketing, supporto commerciale e prodotti per aziende e privati. Telefono, e-mail e sede in Via della Vittoria 37, Rho.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'Contatti I.Pelle²',
    },
    en: {
      titolo: 'Contact us: request a consultation | I.Pelle²',
      descrizione:
        'Contact I.Pelle² for technical services, marketing, sales support and products for businesses and individuals. Phone, email and office in Rho, near Milan.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'Contact I.Pelle²',
    },
  },
  privacy: {
    it: {
      titolo: 'Privacy Policy | I.Pelle²',
      descrizione: 'Informativa sul trattamento dei dati personali degli utenti del sito ipelle.eu.',
      robots: nonIndicizzare,
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
    en: {
      titolo: 'Privacy Policy | I.Pelle²',
      descrizione: 'How the ipelle.eu website processes its users’ personal data.',
      robots: nonIndicizzare,
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
  },
  termini: {
    it: {
      titolo: 'Termini e condizioni | I.Pelle²',
      descrizione: 'Termini e condizioni d’uso del sito ipelle.eu.',
      robots: nonIndicizzare,
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
    en: {
      titolo: 'Terms and Conditions | I.Pelle²',
      descrizione: 'Terms and conditions of use of the ipelle.eu website.',
      robots: nonIndicizzare,
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
  },
};
