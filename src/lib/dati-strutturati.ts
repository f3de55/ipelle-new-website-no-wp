/**
 * Dati strutturati schema.org (JSON-LD): un unico @graph per pagina con azienda, sito, pagina,
 * briciole, il contenuto principale della pagina (servizio, prodotto, evento, elenco: `mainEntity`) ed
 * eventuali altri nodi (FAQ). Li leggono Google e gli assistenti AI.
 */
import { azienda, contatti } from '../i18n/comuni';
import { datiLingua, lingue, type Lingua } from '../i18n/lingue';
import { pagine } from '../i18n/rotte';
import { url as urlImmagine, type Immagine } from './immagini';
import { testoSemplice } from './testo';

export type Nodo = Record<string, unknown>;
export type TipoPagina = 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage' | 'ItemPage' | 'FAQPage';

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
      streetAddress: 'Via della Vittoria, 37',
      postalCode: '20017',
      addressLocality: 'Rho',
      addressRegion: 'MI',
      addressCountry: 'IT',
    },
    hasMap: contatti.mappa,
    areaServed: [{ '@type': 'Place', name: 'Europe' }, ...azienda.paesi.map((p) => ({ '@type': 'Country', name: p }))],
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
    mainEntity: dati.principale && { '@id': dati.principale['@id'] },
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

/** Domande frequenti: parte della pagina in cui compaiono, con le stesse domande e risposte visibili. */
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

/** Elenco delle voci di una pagina (servizi, categorie, prodotti di una categoria), nell'ordine in cui si vedono. */
export const nodoElenco = (url: string, sito: URL, voci: { nome: string; url: string }[]): Nodo => ({
  '@type': 'ItemList',
  '@id': `${url}#elenco`,
  numberOfItems: voci.length,
  itemListElement: voci.map((v, i) => ({ '@type': 'ListItem', position: i + 1, name: v.nome, url: new URL(v.url, sito).href })),
});

export const nodoServizio = (url: string, sito: URL, lingua: Lingua, s: { nome: string; titolo: string; descrizione?: string }): Nodo => ({
  '@type': 'Service',
  '@id': `${url}#servizio`,
  name: s.nome,
  alternateName: s.titolo,
  description: s.descrizione,
  url,
  serviceType: s.nome,
  provider: { '@id': idAzienda(sito) },
  areaServed: [{ '@type': 'Place', name: 'Europe' }],
  availableLanguage: lingue.map((l) => datiLingua[l].locale),
  inLanguage: datiLingua[lingua].locale,
});

/** Scheda prodotto. Senza prezzo né disponibilità: I.Pelle² non vende online e non vanno dichiarati. */
export const nodoProdotto = (url: string, sito: URL, p: { nome: string; descrizione?: string; categoria?: string; immagine: Immagine }): Nodo => ({
  '@type': 'Product',
  '@id': `${url}#prodotto`,
  name: p.nome,
  description: p.descrizione,
  category: p.categoria,
  image: new URL(urlImmagine(p.immagine, 1440), sito).href,
  url,
  audience: { '@type': 'BusinessAudience' },
  mainEntityOfPage: { '@id': `${url}#pagina` },
});

/** Fiera a cui partecipa I.Pelle²: l'azienda è tra i partecipanti (`attendee`), non l'organizzatrice. */
export const nodoEvento = (
  url: string,
  sito: URL,
  e: { titolo: string; luogo?: string; inizio?: string | null; fine?: string | null; descrizione?: string; immagine?: string },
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
  attendee: { '@id': idAzienda(sito) },
  location: e.luogo ? { '@type': 'Place', name: e.luogo, address: e.luogo } : undefined,
  url,
});

/** JSON sicuro dentro <script>: niente `</script>` né caratteri che chiuderebbero il tag. */
export const jsonLd = (grafo: Nodo[]) => JSON.stringify({ '@context': 'https://schema.org', '@graph': grafo }).replace(/</g, '\\u003c');
