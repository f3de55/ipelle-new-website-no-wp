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

export const seo: Record<Pagina, Record<Lingua, Seo>> = {
  home: {
    it: {
      titolo: 'I.Pelle 2: Servizi Tecnici, Marketing e Commerciali B2B',
      descrizione: 'Partner affidabile per servizi tecnici industriali, marketing avanzato e supporto commerciale B2B. Progettazione CAD 3D e reti vendita.',
      robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
      ogTipo: 'website',
      ogTitolo: 'I.Pelle 2 : Il tuo partner affidabile per servizi tecnici, marketing e commerciali',
      ogDescrizione: 'Servizi tecnici, marketing strategico e sviluppo commerciale per aziende B2B. Dalla progettazione CAD 3D alle reti vendita.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'Home',
    },
    en: {
      titolo: 'I.Pelle 2: B2B Technical, Marketing, and Commercial Services',
      descrizione: 'A reliable partner for industrial technical services, advanced marketing, and B2B sales support. 3D CAD design and sales networks.',
      robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
      ogTipo: 'website',
      ogTitolo: 'I.Pelle 2: Your reliable partner for technical, marketing, and sales services',
      ogDescrizione: 'Technical services, strategic marketing, and business development for B2B companies. From 3D CAD design to sales networks.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'Home',
    },
  },
  servizi: {
    it: {
      titolo: 'Servizi per le Imprese B2B - I.Pelle 2',
      descrizione:
        'Scopri i servizi I.Pelle: engineering, prototipazione, procurement, marketing e business development. Innovazione e precisione per le imprese B2B.',
      robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
      ogTipo: 'article',
      ogTitolo: 'Servizi per le Imprese B2B - I.Pelle 2',
      ogDescrizione:
        'Scopri i servizi I.Pelle: engineering, prototipazione, procurement, marketing e business development. Innovazione e precisione per le imprese B2B.',
      ogImmagine: '/media/condivisione/servizi.jpg',
      ogImmagineAlt: 'Servizi',
    },
    en: {
      titolo: 'Services for B2B Companies - I.Pelle 2',
      descrizione:
        "Discover I.Pelle's services: engineering, prototyping, procurement, marketing, and business development. Innovation and precision for B2B companies.",
      robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
      ogTipo: 'article',
      ogTitolo: 'Services for B2B Companies - I.Pelle 2',
      ogDescrizione:
        "Discover I.Pelle's services: engineering, prototyping, procurement, marketing, and business development. Innovation and precision for B2B companies.",
      ogImmagine: '/media/condivisione/servizi.jpg',
      ogImmagineAlt: 'Services',
    },
  },
  prodotti: {
    it: {
      titolo: 'Prodotti - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica',
      descrizione: 'gwewe',
      robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
      ogTipo: 'article',
      ogTitolo: 'Prodotti - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica',
      ogDescrizione: 'gwewe',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
    en: {
      titolo: 'Products - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry',
      descrizione: 'gwewe',
      robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
      ogTipo: 'article',
      ogTitolo: 'Products - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry',
      ogDescrizione: 'gwewe',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
  },
  azienda: {
    it: {
      titolo: 'La nostra Trasformazione Aziendale - I.Pelle 2',
      descrizione:
        'Christian e Giada Pellegrino: da azienda familiare a partner globale. 30+ anni di esperienza, network Francia-Spagna e strategie internazionali B2B.',
      robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
      ogTipo: 'article',
      ogTitolo: 'La nostra Trasformazione Aziendale - I.Pelle 2',
      ogDescrizione:
        'Christian e Giada Pellegrino: da azienda familiare a partner globale. 30+ anni di esperienza, network Francia-Spagna e strategie internazionali B2B.',
      ogImmagine: '/media/condivisione/mappa.jpg',
      ogImmagineAlt: 'Azienda',
    },
    en: {
      titolo: 'Our Business Transformation - I.Pelle 2',
      descrizione:
        'Christian and Giada Pellegrino: from family business to global partner. 30+ years of experience, a France-Spain network, and international B2B strategies.',
      robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
      ogTipo: 'article',
      ogTitolo: 'Our Business Transformation - I.Pelle 2',
      ogDescrizione:
        'Christian and Giada Pellegrino: from family business to global partner. 30+ years of experience, a France-Spain network, and international B2B strategies.',
      ogImmagine: '/media/condivisione/mappa.jpg',
      ogImmagineAlt: 'Company',
    },
  },
  eventi: {
    it: {
      titolo: 'Eventi & Fiere Industriali - I.Pelle 2',
      descrizione:
        'Partecipa agli eventi con I.Pelle 2: fiere e incontri dedicati a imprese B2B con soluzioni innovative e particolari tecnici per l’industria.',
      robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
      ogTipo: 'website',
      ogTitolo: 'Eventi & Fiere Industriali - I.Pelle 2',
      ogDescrizione:
        'Partecipa agli eventi con I.Pelle 2: fiere e incontri dedicati a imprese B2B con soluzioni innovative e particolari tecnici per l’industria.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
    en: {
      titolo: 'Events & Industrial Fairs - I.Pelle 2',
      descrizione:
        'Attend events with I.Pelle 2: trade shows and meetings dedicated to B2B companies with innovative solutions and technical details for industry.',
      robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
      ogTipo: 'website',
      ogTitolo: 'Events & Industrial Fairs - I.Pelle 2',
      ogDescrizione:
        'Attend events with I.Pelle 2: trade shows and meetings dedicated to B2B companies with innovative solutions and technical details for industry.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
  },
  eventiNext: {
    it: {
      titolo: 'Next - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica',
      robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
      ogTipo: 'article',
      ogTitolo: 'Next - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
    en: {
      titolo: 'Next - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry',
      robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
      ogTipo: 'article',
      ogTitolo: 'Next - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
  },
  eventiArchivio: {
    it: {
      titolo: 'Eventi & Fiere Industriali Terminate - I.Pelle 2',
      descrizione:
        'Scopri tutti gli eventi a cui ha partecipato I.Pelle 2: fiere e incontri dedicati a imprese B2B con soluzioni innovative e particolari tecnici per l’industria.',
      robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
      ogTipo: 'article',
      ogTitolo: 'Eventi & Fiere Industriali Terminate - I.Pelle 2',
      ogDescrizione:
        'Scopri tutti gli eventi a cui ha partecipato I.Pelle 2: fiere e incontri dedicati a imprese B2B con soluzioni innovative e particolari tecnici per l’industria.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
    en: {
      titolo: 'Events & Industrial Fairs Completed - I.Pelle 2',
      descrizione:
        'Discover all the events I.Pelle 2 has attended: trade fairs and meetings dedicated to B2B companies with innovative solutions and technical details for industry.',
      robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
      ogTipo: 'article',
      ogTitolo: 'Events & Industrial Fairs Completed - I.Pelle 2',
      ogDescrizione:
        'Discover all the events I.Pelle 2 has attended: trade fairs and meetings dedicated to B2B companies with innovative solutions and technical details for industry.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
    },
  },
  contatti: {
    it: {
      titolo: 'Richiedi una Consulenza Professionale - I.Pelle 2',
      descrizione: 'Richiedi una consulenza personalizzata per far crescere la tua azienda. Supporto tecnico, marketing strategico e sviluppo commerciale B2B.',
      robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
      ogTipo: 'article',
      ogTitolo: 'Richiedi una Consulenza Professionale - I.Pelle 2',
      ogDescrizione:
        'Richiedi una consulenza personalizzata per far crescere la tua azienda. Supporto tecnico, marketing strategico e sviluppo commerciale B2B.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'Contatti',
    },
    en: {
      titolo: 'Request a Professional Consultation - I.Pelle 2',
      descrizione: 'Request a personalized consultation to help your business grow. Technical support, strategic marketing, and B2B business development.',
      robots: 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large',
      ogTipo: 'article',
      ogTitolo: 'Request a Professional Consultation - I.Pelle 2',
      ogDescrizione: 'Request a personalized consultation to help your business grow. Technical support, strategic marketing, and B2B business development.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'Contacts',
    },
  },
  privacy: {
    it: {
      titolo: 'Privacy Policy - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica',
      descrizione:
        'Titolare del Trattamento dei DatiIl titolare del trattamento dei dati è I.Pelle2 S.R.L.S, con sede legale in Via della Vittoria, 37 20017 Rho MI.Tipologie di',
      robots: 'follow, noindex, nosnippet',
      ogTipo: 'article',
      ogTitolo: 'Privacy Policy - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica',
      ogDescrizione:
        'Titolare del Trattamento dei DatiIl titolare del trattamento dei dati è I.Pelle2 S.R.L.S, con sede legale in Via della Vittoria, 37 20017 Rho MI.Tipologie di',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'Privacy Policy',
    },
    en: {
      titolo: 'Privacy Policy - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry',
      descrizione:
        'Data ControllerThe data controller is I.Pelle2 S.R.L.S, with registered office at Via della Vittoria, 37 20017 Rho MI.Types of Data CollectedThe website',
      robots: 'follow, noindex, nosnippet',
      ogTipo: 'article',
      ogTitolo: 'Privacy Policy - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry',
      ogDescrizione:
        'Data ControllerThe data controller is I.Pelle2 S.R.L.S, with registered office at Via della Vittoria, 37 20017 Rho MI.Types of Data CollectedThe website',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'Privacy Policy',
    },
  },
  termini: {
    it: {
      titolo: 'Termini e condizioni - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica',
      descrizione: 'Per ulteriori informazioni, contattaci a pellegrino@ipelle.eu.',
      robots: 'follow, noindex, nosnippet',
      ogTipo: 'article',
      ogTitolo: 'Termini e condizioni - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica',
      ogDescrizione: 'Per ulteriori informazioni, contattaci a pellegrino@ipelle.eu.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'Termini e condizioni',
    },
    en: {
      titolo: 'Terms and Conditions - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry',
      descrizione: 'For further information, contact us at pellegrino@ipelle.eu.',
      robots: 'follow, noindex, nosnippet',
      ogTipo: 'article',
      ogTitolo: 'Terms and Conditions - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry',
      ogDescrizione: 'For further information, contact us at pellegrino@ipelle.eu.',
      ogImmagine: '/media/condivisione/ipelle.jpg',
      ogImmagineAlt: 'Terms and Conditions',
    },
  },
};
