import { azienda, contatti } from '../i18n/comuni';
import { datiLingua, lingue, type Lingua } from '../i18n/lingue';
import { pagine } from '../i18n/rotte';
import { url as urlImmagine, type Immagine } from './immagini';
import { testoSemplice } from './testo';

export type Nodo = Record<string, unknown>;
export type TipoPagina = 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage' | 'ItemPage';

const idAzienda = (sito: URL) => new URL('/#azienda', sito).href;
const idSito = (sito: URL) => new URL('/#sito', sito).href;
const telefono = contatti.telefono.link.replace('tel:', '');

export function nodoAzienda(sito: URL, lingua: Lingua, servizi: { nome: string; url: string }[]): Nodo {
  const assoluto = (p: string) => new URL(p, sito).href;
  const fondatore = { '@type': 'Person', name: azienda.fondatore.nome, jobTitle: azienda.fondatore.ruolo[lingua] };
  return {
    '@type': 'ProfessionalService',
    '@id': idAzienda(sito),
    name: azienda.nome,
    legalName: contatti.ragioneSociale,
    alternateName: azienda.altriNomi,
    slogan: azienda.slogan,
    description: azienda.presentazione[lingua],
    url: assoluto(pagine.home[lingua]),
    logo: { '@type': 'ImageObject', url: assoluto('/media/logo-ipelle.svg'), width: 350, height: 100 },
    image: assoluto('/media/condivisione/ipelle.jpg'),
    email: contatti.email,
    telephone: telefono,
    taxID: contatti.codiceFiscale,
    identifier: { '@type': 'PropertyValue', propertyID: 'REA', value: `MI-${contatti.rea}` },
    address: {
      '@type': 'PostalAddress',
      streetAddress: contatti.indirizzo.via,
      postalCode: contatti.indirizzo.cap,
      addressLocality: contatti.indirizzo.citta,
      addressRegion: contatti.indirizzo.provincia,
      addressCountry: 'IT',
    },
    hasMap: contatti.mappa,
    sameAs: [contatti.profiloGoogle],
    areaServed: [{ '@type': 'Place', name: 'Europe' }, ...azienda.paesi.map((p) => ({ '@type': 'Country', name: p }))],
    foundingDate: azienda.fondazione,
    founder: fondatore,
    member: [fondatore, { '@type': 'Person', name: azienda.socia.nome, jobTitle: azienda.socia.ruolo[lingua] }],
    knowsAbout: azienda.competenze[lingua],
    knowsLanguage: lingue.map((l) => datiLingua[l].locale),
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: lingua === 'it' ? 'Ufficio commerciale' : 'Sales',
        telephone: telefono,
        email: contatti.email,
        areaServed: ['IT', 'EU'],
        availableLanguage: ['Italian', 'English'],
      },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: lingua === 'it' ? 'Servizi' : 'Services',
      itemListElement: servizi.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.nome, url: assoluto(s.url) },
      })),
    },
  };
}

export const nodoSito = (sito: URL, lingua: Lingua): Nodo => ({
  '@type': 'WebSite',
  '@id': idSito(sito),
  url: new URL(pagine.home[lingua], sito).href,
  name: azienda.nome,
  alternateName: azienda.altriNomi,
  inLanguage: lingue.map((l) => datiLingua[l].locale),
  publisher: { '@id': idAzienda(sito) },
});

const chiSiamo = new Set<TipoPagina>(['AboutPage', 'ContactPage']);

export function nodoPagina(
  sito: URL,
  lingua: Lingua,
  dati: { url: string; titolo: string; descrizione?: string; tipo: TipoPagina; immagine?: string; briciole: boolean; principale?: Nodo },
): Nodo {
  return {
    '@type': dati.tipo,
    '@id': `${dati.url}#pagina`,
    url: dati.url,
    name: dati.titolo,
    description: dati.descrizione,
    inLanguage: datiLingua[lingua].locale,
    isPartOf: { '@id': idSito(sito) },
    about: { '@id': idAzienda(sito) },
    primaryImageOfPage: dati.immagine ? { '@type': 'ImageObject', url: dati.immagine } : undefined,
    breadcrumb: dati.briciole ? { '@id': `${dati.url}#briciole` } : undefined,
    mainEntity: dati.principale ? { '@id': dati.principale['@id'] } : chiSiamo.has(dati.tipo) ? { '@id': idAzienda(sito) } : undefined,
  };
}

export const nodoBriciole = (url: string, voci: { nome: string; href?: string }[], sito: URL): Nodo => ({
  '@type': 'BreadcrumbList',
  '@id': `${url}#briciole`,
  itemListElement: voci.map((v, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: v.nome,
    item: new URL(v.href ?? url, sito).href,
  })),
});

export const nodoFaq = (url: string, lingua: Lingua, voci: { domanda: string; risposta: string }[]): Nodo => ({
  '@type': 'FAQPage',
  '@id': `${url}#faq`,
  isPartOf: { '@id': `${url}#pagina` },
  inLanguage: datiLingua[lingua].locale,
  mainEntity: voci.map((v) => ({
    '@type': 'Question',
    name: v.domanda,
    acceptedAnswer: { '@type': 'Answer', text: testoSemplice(v.risposta) },
  })),
});

const ancore = { Service: 'servizio', Product: 'prodotto' };

export const nodoElenco = (sito: URL, pagina: string, voci: { tipo: keyof typeof ancore; nome: string; url: string }[]): Nodo => ({
  '@type': 'ItemList',
  '@id': `${new URL(pagina, sito).href}#elenco`,
  numberOfItems: voci.length,
  itemListElement: voci.map((v, i) => {
    const url = new URL(v.url, sito).href;
    return { '@type': 'ListItem', position: i + 1, item: { '@type': v.tipo, '@id': `${url}#${ancore[v.tipo]}`, name: v.nome, url } };
  }),
});

export const nodoServizio = (url: string, sito: URL, s: { nome: string; titolo: string; descrizione?: string }): Nodo => ({
  '@type': 'Service',
  '@id': `${url}#servizio`,
  name: s.nome,
  alternateName: s.titolo,
  description: s.descrizione,
  url,
  serviceType: s.nome,
  provider: { '@id': idAzienda(sito) },
  areaServed: { '@type': 'Place', name: 'Europe' },
});

export const nodoProdotto = (url: string, sito: URL, p: { nome: string; descrizione?: string; immagine: Immagine }): Nodo => ({
  '@type': 'Product',
  '@id': `${url}#prodotto`,
  name: p.nome,
  description: p.descrizione,
  image: new URL(urlImmagine(p.immagine, 1440), sito).href,
  url,
  mainEntityOfPage: { '@id': `${url}#pagina` },
});

export const nodoEvento = (
  url: string,
  sito: URL,
  e: { titolo: string; luogo?: string; inizio?: string | null; fine?: string | null; descrizione?: string; immagine?: string; organizzatore?: string },
): Nodo => ({
  '@type': 'Event',
  '@id': `${url}#evento`,
  name: e.titolo,
  description: e.descrizione,
  startDate: e.inizio ?? e.fine ?? undefined,
  endDate: e.fine ?? undefined,
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  eventStatus: 'https://schema.org/EventScheduled',
  image: e.immagine && new URL(e.immagine, sito).href,
  organizer: e.organizzatore && { '@type': 'Organization', name: e.organizzatore },
  attendee: { '@id': idAzienda(sito) },
  location: e.luogo ? { '@type': 'Place', name: e.luogo, address: e.luogo } : undefined,
  url,
});

export const jsonLd = (grafo: Nodo[]) => JSON.stringify({ '@context': 'https://schema.org', '@graph': grafo }).replace(/</g, '\\u003c');
