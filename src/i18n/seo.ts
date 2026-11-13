import type { Lingua } from './lingue';
import type { ChiaveRotta } from './rotte';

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

export const seo: Record<ChiaveRotta, Record<Lingua, Seo>> = {
  "azienda": {
    "it": {
      "titolo": "La nostra Trasformazione Aziendale - I.Pelle 2",
      "descrizione": "Christian e Giada Pellegrino: da azienda familiare a partner globale. 30+ anni di esperienza, network Francia-Spagna e strategie internazionali B2B.",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "La nostra Trasformazione Aziendale - I.Pelle 2",
      "ogDescrizione": "Christian e Giada Pellegrino: da azienda familiare a partner globale. 30+ anni di esperienza, network Francia-Spagna e strategie internazionali B2B.",
      "ogImmagine": "/media/2025/02/mappa-ipelle-2-mercati-internazionali-e1756905362303.jpg",
      "ogImmagineAlt": "Azienda"
    },
    "en": {
      "titolo": "Our Business Transformation - I.Pelle 2",
      "descrizione": "Christian and Giada Pellegrino: from family business to global partner. 30+ years of experience, a France-Spain network, and international B2B strategies.",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Our Business Transformation - I.Pelle 2",
      "ogDescrizione": "Christian and Giada Pellegrino: from family business to global partner. 30+ years of experience, a France-Spain network, and international B2B strategies.",
      "ogImmagine": "/media/2025/02/mappa-ipelle-2-mercati-internazionali-e1756905362303.jpg",
      "ogImmagineAlt": "Company"
    }
  },
  "categoria-prodotto/01-sistemi-sanificazione": {
    "it": {
      "titolo": "Sistemi di sanificazione - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Sistemi di sanificazione - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogImmagine": "/media/2025/05/iStock-1215023248-1024x683.jpg"
    },
    "en": {
      "titolo": "Sanitization systems - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Sanitization systems - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogImmagine": "/media/2025/05/iStock-1215023248-1024x683.jpg"
    }
  },
  "categoria-prodotto/02-meccanica-specializzata": {
    "it": {
      "titolo": "Meccanica specializzata - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Meccanica specializzata - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogImmagine": "/media/2025/05/iStock-1354525986-1024x683.jpg"
    },
    "en": {
      "titolo": "Specialized mechanics - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Specialized mechanics - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogImmagine": "/media/2025/05/iStock-1354525986-1024x683.jpg"
    }
  },
  "categoria-prodotto/03-interruttori": {
    "it": {
      "titolo": "Interruttori - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Interruttori - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogImmagine": "/media/2025/05/iStock-2151191776-1024x1024.jpg"
    },
    "en": {
      "titolo": "Switches - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Switches - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogImmagine": "/media/2025/05/iStock-2151191776-1024x1024.jpg"
    }
  },
  "categoria-prodotto/04-elettronica": {
    "it": {
      "titolo": "Elettronica - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Elettronica - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogImmagine": "/media/2025/05/iStock-1070599350-1024x683.jpg"
    },
    "en": {
      "titolo": "Electronics - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Electronics - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogImmagine": "/media/2025/05/iStock-1070599350-1024x683.jpg"
    }
  },
  "categoria-prodotto/05-apparati-ventilanti": {
    "it": {
      "titolo": "Apparati ventilanti - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Apparati ventilanti - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogImmagine": "/media/2025/05/iStock-1954061764-1024x684.jpg"
    },
    "en": {
      "titolo": "Ventilation systems - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Ventilation systems - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogImmagine": "/media/2025/05/iStock-1954061764-1024x684.jpg"
    }
  },
  "contatti": {
    "it": {
      "titolo": "Richiedi una Consulenza Professionale - I.Pelle 2",
      "descrizione": "Richiedi una consulenza personalizzata per far crescere la tua azienda. Supporto tecnico, marketing strategico e sviluppo commerciale B2B.",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Richiedi una Consulenza Professionale - I.Pelle 2",
      "ogDescrizione": "Richiedi una consulenza personalizzata per far crescere la tua azienda. Supporto tecnico, marketing strategico e sviluppo commerciale B2B.",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Contatti"
    },
    "en": {
      "titolo": "Request a Professional Consultation - I.Pelle 2",
      "descrizione": "Request a personalized consultation to help your business grow. Technical support, strategic marketing, and B2B business development.",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Request a Professional Consultation - I.Pelle 2",
      "ogDescrizione": "Request a personalized consultation to help your business grow. Technical support, strategic marketing, and B2B business development.",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Contacts"
    }
  },
  "eventi": {
    "it": {
      "titolo": "Eventi & Fiere Industriali - I.Pelle 2",
      "descrizione": "Partecipa agli eventi con I.Pelle 2: fiere e incontri dedicati a imprese B2B con soluzioni innovative e particolari tecnici per l’industria.",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "website",
      "ogTitolo": "Eventi & Fiere Industriali - I.Pelle 2",
      "ogDescrizione": "Partecipa agli eventi con I.Pelle 2: fiere e incontri dedicati a imprese B2B con soluzioni innovative e particolari tecnici per l’industria.",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png"
    },
    "en": {
      "titolo": "Events & Industrial Fairs - I.Pelle 2",
      "descrizione": "Attend events with I.Pelle 2: trade shows and meetings dedicated to B2B companies with innovative solutions and technical details for industry.",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "website",
      "ogTitolo": "Events & Industrial Fairs - I.Pelle 2",
      "ogDescrizione": "Attend events with I.Pelle 2: trade shows and meetings dedicated to B2B companies with innovative solutions and technical details for industry.",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png"
    }
  },
  "eventi/categoria/archivio": {
    "it": {
      "titolo": "Eventi & Fiere Industriali Terminate - I.Pelle 2",
      "descrizione": "Scopri tutti gli eventi a cui ha partecipato I.Pelle 2: fiere e incontri dedicati a imprese B2B con soluzioni innovative e particolari tecnici per l’industria.",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Eventi & Fiere Industriali Terminate - I.Pelle 2",
      "ogDescrizione": "Scopri tutti gli eventi a cui ha partecipato I.Pelle 2: fiere e incontri dedicati a imprese B2B con soluzioni innovative e particolari tecnici per l’industria.",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png"
    },
    "en": {
      "titolo": "Events & Industrial Fairs Completed - I.Pelle 2",
      "descrizione": "Discover all the events I.Pelle 2 has attended: trade fairs and meetings dedicated to B2B companies with innovative solutions and technical details for industry.",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Events & Industrial Fairs Completed - I.Pelle 2",
      "ogDescrizione": "Discover all the events I.Pelle 2 has attended: trade fairs and meetings dedicated to B2B companies with innovative solutions and technical details for industry.",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png"
    }
  },
  "eventi/categoria/next": {
    "it": {
      "titolo": "Next - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Next - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png"
    },
    "en": {
      "titolo": "Next - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Next - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png"
    }
  },
  "home": {
    "it": {
      "titolo": "I.Pelle 2: Servizi Tecnici, Marketing e Commerciali B2B",
      "descrizione": "Partner affidabile per servizi tecnici industriali, marketing avanzato e supporto commerciale B2B. Progettazione CAD 3D e reti vendita.",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "website",
      "ogTitolo": "I.Pelle 2 : Il tuo partner affidabile per servizi tecnici, marketing e commerciali",
      "ogDescrizione": "Servizi tecnici, marketing strategico e sviluppo commerciale per aziende B2B. Dalla progettazione CAD 3D alle reti vendita.",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Home"
    },
    "en": {
      "titolo": "I.Pelle 2: B2B Technical, Marketing, and Commercial Services",
      "descrizione": "A reliable partner for industrial technical services, advanced marketing, and B2B sales support. 3D CAD design and sales networks.",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "website",
      "ogTitolo": "I.Pelle 2: Your reliable partner for technical, marketing, and sales services",
      "ogDescrizione": "Technical services, strategic marketing, and business development for B2B companies. From 3D CAD design to sales networks.",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Home"
    }
  },
  "privacy-policy": {
    "it": {
      "titolo": "Privacy Policy - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "descrizione": "Titolare del Trattamento dei DatiIl titolare del trattamento dei dati è I.Pelle2 S.R.L.S, con sede legale in Via della Vittoria, 37 20017 Rho MI.Tipologie di",
      "robots": "follow, noindex, nosnippet",
      "ogTipo": "article",
      "ogTitolo": "Privacy Policy - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogDescrizione": "Titolare del Trattamento dei DatiIl titolare del trattamento dei dati è I.Pelle2 S.R.L.S, con sede legale in Via della Vittoria, 37 20017 Rho MI.Tipologie di",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Privacy Policy"
    },
    "en": {
      "titolo": "Privacy Policy - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "descrizione": "Data ControllerThe data controller is I.Pelle2 S.R.L.S, with registered office at Via della Vittoria, 37 20017 Rho MI.Types of Data CollectedThe website",
      "robots": "follow, noindex, nosnippet",
      "ogTipo": "article",
      "ogTitolo": "Privacy Policy - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogDescrizione": "Data ControllerThe data controller is I.Pelle2 S.R.L.S, with registered office at Via della Vittoria, 37 20017 Rho MI.Types of Data CollectedThe website",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Privacy Policy"
    }
  },
  "prodotti": {
    "it": {
      "titolo": "Prodotti - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "descrizione": "gwewe",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Prodotti - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogDescrizione": "gwewe",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png"
    },
    "en": {
      "titolo": "Products - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "descrizione": "gwewe",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Products - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogDescrizione": "gwewe",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png"
    }
  },
  "prodotti/elettronica": {
    "it": {
      "titolo": "Elettronica - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "descrizione": "Ti supportiamo nella progettazione e scelta dell’elettronica per i tuoi apparati.",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "product",
      "ogTitolo": "Elettronica - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogDescrizione": "Ti supportiamo nella progettazione e scelta dell’elettronica per i tuoi apparati.",
      "ogImmagine": "/media/2025/05/iStock-1070599350-1024x683.jpg",
      "ogImmagineAlt": "Elettronica"
    },
    "en": {
      "titolo": "Electronics - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "descrizione": "We support you in the design and selection of the electronics for your equipment.",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "product",
      "ogTitolo": "Electronics - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogDescrizione": "We support you in the design and selection of the electronics for your equipment.",
      "ogImmagine": "/media/2025/05/iStock-1070599350-1024x683.jpg",
      "ogImmagineAlt": "Electronics"
    }
  },
  "prodotti/interruttori": {
    "it": {
      "titolo": "Interruttori - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "descrizione": "Ti guidiamo nella scelta e ti offriamo i migliori interruttori e micro switch, progettati per garantire sicurezza, precisione e lunga durata.",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "product",
      "ogTitolo": "Interruttori - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogDescrizione": "Ti guidiamo nella scelta e ti offriamo i migliori interruttori e micro switch, progettati per garantire sicurezza, precisione e lunga durata.",
      "ogImmagine": "/media/2025/05/iStock-2151191776-1024x1024.jpg",
      "ogImmagineAlt": "Interruttori"
    },
    "en": {
      "titolo": "Switches - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "descrizione": "We guide you in the selection process and offer the best switches and microswitches, designed to ensure safety, precision, and long-lasting performance.",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "product",
      "ogTitolo": "Switches - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogDescrizione": "We guide you in the selection process and offer the best switches and microswitches, designed to ensure safety, precision, and long-lasting performance.",
      "ogImmagine": "/media/2025/05/iStock-2151191776-1024x1024.jpg",
      "ogImmagineAlt": "Switches"
    }
  },
  "prodotti/meccanica-specializzata": {
    "it": {
      "titolo": "Meccanica specializzata - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "descrizione": "Ti affianchiamo nella definizione delle migliori soluzioni meccaniche su misura per applicazioni industriali ad alta precisione, accompagnandoti nella scelta",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "product",
      "ogTitolo": "Meccanica specializzata - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogDescrizione": "Ti affianchiamo nella definizione delle migliori soluzioni meccaniche su misura per applicazioni industriali ad alta precisione, accompagnandoti nella scelta",
      "ogImmagine": "/media/2025/05/iStock-1354525986-1024x683.jpg",
      "ogImmagineAlt": "Meccanica specializzata"
    },
    "en": {
      "titolo": "Specialized mechanics - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "descrizione": "We support you in defining the most effective tailor-made mechanical solutions for high-precision industrial applications, assisting you in the selection of",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "product",
      "ogTitolo": "Specialized mechanics - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogDescrizione": "We support you in defining the most effective tailor-made mechanical solutions for high-precision industrial applications, assisting you in the selection of",
      "ogImmagine": "/media/2025/05/iStock-1354525986-1024x683.jpg",
      "ogImmagineAlt": "Specialized mechanics"
    }
  },
  "prodotti/sanificazione-ambientale": {
    "it": {
      "titolo": "Sanificazione ambientale - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "descrizione": "Respira e vivi sicuro. I dispositivi che ti proponiamo sanificano aria e superfici senza utilizzo di sostanze chimiche, proteggendo persone, animali e piante,",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "product",
      "ogTitolo": "Sanificazione ambientale - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogDescrizione": "Respira e vivi sicuro. I dispositivi che ti proponiamo sanificano aria e superfici senza utilizzo di sostanze chimiche, proteggendo persone, animali e piante,",
      "ogImmagine": "/media/2025/05/iStock-1215023248-1024x683.jpg",
      "ogImmagineAlt": "Sanificazione ambientale"
    },
    "en": {
      "titolo": "Environmental sanitation - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "descrizione": "Breathe and live safely. The devices we offer sanitize air and surfaces without using chemicals, protecting people, animals, and plants by eliminating",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "product",
      "ogTitolo": "Environmental sanitation - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogDescrizione": "Breathe and live safely. The devices we offer sanitize air and surfaces without using chemicals, protecting people, animals, and plants by eliminating",
      "ogImmagine": "/media/2025/05/iStock-1215023248-1024x683.jpg",
      "ogImmagineAlt": "Environmental sanitation"
    }
  },
  "prodotti/ventilatori": {
    "it": {
      "titolo": "Ventilatori - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "descrizione": "Ti orientiamo alla scelta migliore per ogni tua esigenza, proponendoti ventilatori industriali ad alte prestazioni, progettati per garantire efficienza e",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "product",
      "ogTitolo": "Ventilatori - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogDescrizione": "Ti orientiamo alla scelta migliore per ogni tua esigenza, proponendoti ventilatori industriali ad alte prestazioni, progettati per garantire efficienza e",
      "ogImmagine": "/media/2025/05/iStock-528721694-1024x683.jpg",
      "ogImmagineAlt": "Ventilatori"
    },
    "en": {
      "titolo": "Fans - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "descrizione": "We guide you toward the best choice for every need, offering high-performance industrial fans designed to ensure efficiency and low noise levels. Available in",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "product",
      "ogTitolo": "Fans - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogDescrizione": "We guide you toward the best choice for every need, offering high-performance industrial fans designed to ensure efficiency and low noise levels. Available in",
      "ogImmagine": "/media/2025/05/iStock-528721694-1024x683.jpg",
      "ogImmagineAlt": "Fans"
    }
  },
  "servizi": {
    "it": {
      "titolo": "Servizi per le Imprese B2B - I.Pelle 2",
      "descrizione": "Scopri i servizi I.Pelle: engineering, prototipazione, procurement, marketing e business development. Innovazione e precisione per le imprese B2B.",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Servizi per le Imprese B2B - I.Pelle 2",
      "ogDescrizione": "Scopri i servizi I.Pelle: engineering, prototipazione, procurement, marketing e business development. Innovazione e precisione per le imprese B2B.",
      "ogImmagine": "/media/2025/05/thumbnail_IMG_0200-e1756825654447.jpg",
      "ogImmagineAlt": "Servizi"
    },
    "en": {
      "titolo": "Services for B2B Companies - I.Pelle 2",
      "descrizione": "Discover I.Pelle's services: engineering, prototyping, procurement, marketing, and business development. Innovation and precision for B2B companies.",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Services for B2B Companies - I.Pelle 2",
      "ogDescrizione": "Discover I.Pelle's services: engineering, prototyping, procurement, marketing, and business development. Innovation and precision for B2B companies.",
      "ogImmagine": "/media/2025/05/thumbnail_IMG_0200-e1756825654447.jpg",
      "ogImmagineAlt": "Services"
    }
  },
  "servizio/business-development": {
    "it": {
      "titolo": "Business development - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "descrizione": "Il tuo business si eleva, si espande e trova spazio in nuovi mercati",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Business development - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogDescrizione": "Il tuo business si eleva, si espande e trova spazio in nuovi mercati",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Business development"
    },
    "en": {
      "titolo": "Business development - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "descrizione": "Your business rises, expands and finds its place in new markets",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Business development - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogDescrizione": "Your business rises, expands and finds its place in new markets",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Business development"
    }
  },
  "servizio/engineering": {
    "it": {
      "titolo": "Engineering - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "descrizione": "Non solo soluzioni tecniche, ma la capacità di vedere il futuro nascosto nei dettagli",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Engineering - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogDescrizione": "Non solo soluzioni tecniche, ma la capacità di vedere il futuro nascosto nei dettagli",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Engineering"
    },
    "en": {
      "titolo": "Engineering - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "descrizione": "Not just technical solutions, but the ability to see the future hidden in the details",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Engineering - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogDescrizione": "Not just technical solutions, but the ability to see the future hidden in the details",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Engineering"
    }
  },
  "servizio/marketing": {
    "it": {
      "titolo": "Marketing - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "descrizione": "Raccontiamo la tua unicità con parole che il mercato sa ascoltare",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Marketing - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogDescrizione": "Raccontiamo la tua unicità con parole che il mercato sa ascoltare",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Marketing"
    },
    "en": {
      "titolo": "Marketing - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "descrizione": "We communicate your uniqueness in language the market understands",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Marketing - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogDescrizione": "We communicate your uniqueness in language the market understands",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Marketing"
    }
  },
  "servizio/procurement": {
    "it": {
      "titolo": "Procurement - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "descrizione": "Ottimizziamo la gestione degli acquisti per garantirti efficienza, qualità e risparmio",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Procurement - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogDescrizione": "Ottimizziamo la gestione degli acquisti per garantirti efficienza, qualità e risparmio",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Procurement"
    },
    "en": {
      "titolo": "Procurement - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "descrizione": "We optimize procurement management to ensure efficiency, quality and cost savings",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Procurement - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogDescrizione": "We optimize procurement management to ensure efficiency, quality and cost savings",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Procurement"
    }
  },
  "servizio/prototyping": {
    "it": {
      "titolo": "Prototyping - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "descrizione": "Prototipi funzionali, per validare i progetti prima della produzione",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Prototyping - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogDescrizione": "Prototipi funzionali, per validare i progetti prima della produzione",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Prototyping"
    },
    "en": {
      "titolo": "Prototyping - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "descrizione": "Functional prototypes to validate projects before production",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Prototyping - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogDescrizione": "Functional prototypes to validate projects before production",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Prototyping"
    }
  },
  "servizio/sales": {
    "it": {
      "titolo": "Sales - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "descrizione": "Vendere è riconoscere un bisogno prima ancora che venga espresso",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Sales - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogDescrizione": "Vendere è riconoscere un bisogno prima ancora che venga espresso",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Sales"
    },
    "en": {
      "titolo": "Sales - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "descrizione": "Selling is recognizing a need even before it's expressed",
      "robots": "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
      "ogTipo": "article",
      "ogTitolo": "Sales - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogDescrizione": "Selling is recognizing a need even before it's expressed",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Sales"
    }
  },
  "termini-e-condizioni": {
    "it": {
      "titolo": "Termini e condizioni - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "descrizione": "Per ulteriori informazioni, contattaci a pellegrino@ipelle.eu.",
      "robots": "follow, noindex, nosnippet",
      "ogTipo": "article",
      "ogTitolo": "Termini e condizioni - I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica",
      "ogDescrizione": "Per ulteriori informazioni, contattaci a pellegrino@ipelle.eu.",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Termini e condizioni"
    },
    "en": {
      "titolo": "Terms and Conditions - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "descrizione": "For further information, contact us at pellegrino@ipelle.eu.",
      "robots": "follow, noindex, nosnippet",
      "ogTipo": "article",
      "ogTitolo": "Terms and Conditions - I.Pelle 2 s.r.l.s – Precision and Innovation in the Metalworking Industry",
      "ogDescrizione": "For further information, contact us at pellegrino@ipelle.eu.",
      "ogImmagine": "/media/2025/05/ipelle-2-socials-share.png",
      "ogImmagineAlt": "Terms and Conditions"
    }
  }
};
