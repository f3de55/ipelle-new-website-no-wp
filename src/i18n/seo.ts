import type { Lingua } from './lingue';
import type { Pagina } from './rotte';

/**
 * Meta di una pagina. `ogTitolo` e `ogDescrizione` servono solo se diversi da titolo e descrizione;
 * `robots` solo per le pagine da non indicizzare (il predefinito è in Base.astro).
 */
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

/** Marchio aggiunto in coda ai titoli delle voci della dashboard. */
export const marchio = 'I.Pelle²';

const nonIndicizzare = 'follow, noindex, nosnippet';

export const seo: Record<Pagina, Record<Lingua, Seo>> = {
  home: {
    it: {
      titolo: 'Partner tecnico-commerciale B2B per l’industria | I.Pelle²',
      descrizione:
        'I.Pelle² unisce 30 anni di esperienza industriale a strategie progettuali e commerciali per far crescere le aziende sui mercati nazionali e internazionali.',
      ogTitolo: 'I.Pelle²: ingegneria, marketing e vendite per l’industria',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'I.Pelle², partner tecnico-commerciale B2B a Rho (Milano)',
    },
    en: {
      titolo: 'B2B technical and sales partner for industry | I.Pelle²',
      descrizione:
        'I.Pelle² combines 30 years of industrial experience with design and sales strategies to help companies grow in national and international markets.',
      ogTitolo: 'I.Pelle²: engineering, marketing and sales for industry',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'I.Pelle², B2B technical and sales partner in Rho (Milan, Italy)',
    },
  },
  servizi: {
    it: {
      titolo: 'Servizi B2B: engineering, marketing e vendite | I.Pelle²',
      descrizione:
        'Engineering, prototipazione, procurement, marketing, vendite e business development: soluzioni per ottimizzare i processi e far crescere la tua azienda.',
      ogImmagine: '/media/condivisione/servizi.jpg',
      ogImmagineAlt: 'I servizi di I.Pelle²',
    },
    en: {
      titolo: 'B2B services: engineering, marketing and sales | I.Pelle²',
      descrizione:
        'Engineering, prototyping, procurement, marketing, sales and business development: solutions to optimize your processes and grow your business.',
      ogImmagine: '/media/condivisione/servizi.jpg',
      ogImmagineAlt: 'I.Pelle² services',
    },
  },
  prodotti: {
    it: {
      titolo: 'Prodotti e componenti per l’industria | I.Pelle²',
      descrizione:
        'Interruttori e microswitch, ventilatori industriali, elettronica, meccanica specializzata e sanificazione senza chimica: soluzioni per l’industria.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'I prodotti di I.Pelle²',
    },
    en: {
      titolo: 'Industrial products and components | I.Pelle²',
      descrizione: 'Switches and microswitches, industrial fans, electronics, specialized mechanics and chemical-free sanitization: solutions for industry.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'I.Pelle² products',
    },
  },
  azienda: {
    it: {
      titolo: 'Chi siamo: storia, visione e network | I.Pelle²',
      descrizione:
        'Azienda di famiglia con sede a Rho (Milano), nata dai 30 anni di esperienza industriale di Christian Pellegrino, con una rete in Italia, Francia e Spagna.',
      ogImmagine: '/media/condivisione/mappa.jpg',
      ogImmagineAlt: 'La rete commerciale europea di I.Pelle²',
    },
    en: {
      titolo: 'About us: story, vision and network | I.Pelle²',
      descrizione:
        'A family business based in Rho (Milan), built on Christian Pellegrino’s 30 years of industrial experience, with a sales network in Italy, France and Spain.',
      ogImmagine: '/media/condivisione/mappa.jpg',
      ogImmagineAlt: 'The I.Pelle² European sales network',
    },
  },
  eventi: {
    it: {
      titolo: 'Fiere ed eventi di settore | I.Pelle²',
      descrizione:
        'Le fiere internazionali in cui incontrare I.Pelle²: HVAC e refrigerazione, automazione, elettrotecnica, food equipment ed energia, in Italia e in Europa.',
      ogTipo: 'website',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
    en: {
      titolo: 'Trade fairs and industry events | I.Pelle²',
      descrizione:
        'The international trade fairs where you can meet I.Pelle²: HVAC and refrigeration, automation, electrical engineering, food equipment and energy across Europe.',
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
        'Le fiere e gli eventi a cui ha partecipato I.Pelle²: HVAC e refrigerazione, automazione, elettrotecnica, food equipment ed energia, in Italia e in Europa.',
      ogTipo: 'website',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
    en: {
      titolo: 'Past trade fairs and events | I.Pelle²',
      descrizione:
        'The trade fairs and events I.Pelle² has attended: HVAC and refrigeration, automation, electrical engineering, food equipment and energy across Europe.',
      ogTipo: 'website',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
  },
  contatti: {
    it: {
      titolo: 'Contatti: richiedi una consulenza | I.Pelle²',
      descrizione:
        'Parla con I.Pelle² del tuo progetto: telefono, e-mail e sede a Rho (Milano), in Via della Vittoria 37. Supporto tecnico, marketing e commerciale B2B.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'Contatti I.Pelle²',
    },
    en: {
      titolo: 'Contact us: request a consultation | I.Pelle²',
      descrizione:
        'Talk to I.Pelle² about your project: phone, e-mail and our office in Rho (Milan), Via della Vittoria 37. B2B technical, marketing and sales support.',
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
