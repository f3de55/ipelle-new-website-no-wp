import type { NomeIcona } from './icone';

export const studio = 'I.Pelle²';

export const cliente = {
  nome: 'Nome cliente',
  dominio: 'www.nomecliente.it',
  settore: 'Settore del cliente',
  colore: '#1c5d99',
  domanda: 'Mi consigli un’azienda di [settore] a [città]?',
};

export const percorsi = { restyling: 'Restyling del sito', nuovo: 'Nuovo sito' };
export type Percorso = keyof typeof percorsi;

export interface Schermo {
  nome: string;
  url: string;
  evidenzia?: string;
  telefono?: boolean;
  nuovo?: boolean;
}

export type Pannello = 'perche' | 'costo' | 'pagamento' | 'mancano';

export interface Passo {
  capitolo: string;
  titolo: string;
  errore?: NomeIcona;
  testo?: string;
  copertina?: string;
  pannello?: Pannello;
  schermi?: Schermo[];
  scelte?: Visitatore[];
  difetti?: string[];
  riapri?: string;
}

interface Visitatore {
  nome: string;
  domanda: string;
  foto: string;
  url: string;
}

const esempio = (pagina: string) => `/presentazione/esempio/${pagina}`;
const visitatore = (n: number, nome: string, domanda: string): Visitatore => ({ nome, domanda, foto: `visitatore-${n}`, url: esempio(`percorso/?n=${n}`) });

export const visitatori = [
  visitatore(1, 'Privati', 'È adatto a me?'),
  visitatore(2, 'Aziende', 'Potete seguire il nostro progetto?'),
  visitatore(3, 'Rivenditori', 'Come collaboriamo?'),
  visitatore(4, 'Partner', 'Che cosa possiamo fare insieme?'),
];

export const concorrenti = [
  {
    nome: 'Concorrente 1',
    stile: 'semplice',
    difetti: ['Non ottimizzato per i motori di ricerca', 'Design banale', 'Nessuna pagina di approfondimento per i servizi', 'Due voci di contatto nel menu'],
  },
  {
    nome: 'Concorrente 2',
    stile: 'testo',
    difetti: ['Non ottimizzato per i motori di ricerca', 'Design poco curato', 'Troppo testo', 'Nessuna novità dall’azienda'],
  },
  {
    nome: 'Concorrente 3',
    stile: 'scuro',
    difetti: ['Design ricercato, ma confuso', 'Quasi tutto in bianco e nero', 'Menu disordinato', 'Pochissimo testo nelle pagine'],
  },
  {
    nome: 'Concorrente 4',
    stile: 'vecchio',
    difetti: ['Design da sito di 15 anni fa', 'Testi piccolissimi', 'Menu con voci poco intuitive', 'Non ottimizzato per il telefono'],
  },
  {
    nome: 'Concorrente 5',
    stile: 'griglia',
    difetti: ['Design gradevole, ma impaginazione disordinata', 'Recensioni poco visibili', 'Notizie non aggiornate'],
  },
];

export const assistenti = ['Google', 'Google AI', 'ChatGPT', 'Claude'];

export const motivi: Record<Percorso, [icona: NomeIcona, titolo: string, testo: string][]> = {
  restyling: [
    ['trovano', 'Non ti trovano', 'Il sito dice poco a Google e agli assistenti AI: chi cerca il tuo settore trova altri.'],
    ['capiscono', 'Non ti capiscono', 'Menu confuso e testo tutto attaccato: chi entra non capisce che cosa fai.'],
    ['scelgono', 'Non ti scelgono', 'Il sito sembra vecchio: chi confronta due aziende si fida di quella che si presenta meglio.'],
  ],
  nuovo: [
    ['trovano', 'Ti trovano', 'Chi cerca un fornitore parte da Google e, sempre più spesso, da un assistente AI.'],
    ['capiscono', 'Ti capiscono', 'In pochi secondi si vede che cosa fai, per chi e perché sceglierti.'],
    ['scelgono', 'Ti scelgono', 'A parità di prodotto, chi si presenta meglio dà più fiducia.'],
  ],
};
export const conto = [
  ['Imponibile', '0.000 €'],
  ['IVA 22%', '000 €'],
  ['Totale', '0.000 €'],
];
export const compreso = ['Tutto il sito, fatto su misura', 'Le modifiche fino al lancio'];
export const escluso = [
  `L’hosting e il dominio ${cliente.dominio.replace('www.', '')}`,
  'I servizi esterni a consumo',
  'La manutenzione, se la volete: 000 € l’anno',
];
export const tappe = [
  ['Alla firma', 'Ci confermate il <strong>preventivo</strong> e versate l’<strong>acconto</strong>: 00%.'],
  ['Durante il lavoro', 'Vedete il sito in anteprima e ci mandate le <strong>correzioni</strong>.'],
  ['A sito finito', 'Vi mandiamo la <strong>fattura</strong> e versate il <strong>saldo</strong>: 00%.'],
  ['Dopo il lancio', 'Il sito è vostro. La <strong>manutenzione</strong> si attiva solo se la volete.'],
];
const hosting = { testo: 'Le credenziali dell’hosting, per pubblicare il sito', documento: 'documento-hosting' };
export const mancano: Record<Percorso, { testo: string; documento?: string }[]> = {
  restyling: [
    hosting,
    { testo: `Sostituire il vecchio sito con il nuovo su ${cliente.dominio}`, documento: 'documento-passaggio' },
    { testo: 'Collegare i vecchi URL alle nuove pagine', documento: 'documento-url' },
  ],
  nuovo: [{ testo: `Registrare il dominio ${cliente.dominio.replace('www.', '')}, se non l’avete già` }, hosting],
};

type Capitolo = [copertina: string, titolo: string, testo: string, passi: Omit<Passo, 'capitolo'>[]];

const oggi = (evidenzia: string, pagina = 'vecchio/'): Schermo[] => [{ nome: 'Sito di oggi', url: esempio(pagina), evidenzia }];
const nuovo = (evidenzia: string, pagina = 'nuovo/'): Schermo[] => [{ nome: 'Nuovo sito', url: esempio(pagina), evidenzia, nuovo: true }];

const analisi: Capitolo = [
  'sito-oggi',
  cliente.nome,
  'Perché rifacciamo il tuo sito.',
  [
    { titolo: 'Oggi stai comunicando male', pannello: 'perche' },
    {
      titolo: '9 tendine',
      errore: 'menu',
      testo: 'Troppe voci, con nomi poco chiari: chi entra <strong>non sa dove andare</strong>.',
      schermi: oggi('.vecchio-menu'),
    },
    {
      titolo: 'Un unico paragrafo',
      errore: 'paragrafo',
      testo: 'Tutto nello stesso paragrafo, sopra una foto: <strong>nessuno lo legge</strong> e nessuno capisce che cosa fai.',
      schermi: oggi('.vecchio-testo'),
    },
    {
      titolo: 'Pagine in errore',
      errore: 'pagina',
      testo: 'Una voce del menu porta a un errore 404: il sito <strong>sembra abbandonato</strong> e chi clicca se ne va.',
      schermi: oggi('.errore', 'errore/'),
    },
    {
      titolo: 'Foto non valorizzate',
      errore: 'foto',
      testo: 'Piccole, in fondo e in bianco e nero: <strong>non mostrano</strong> quanto vale il tuo lavoro.',
      schermi: oggi('.vecchio-foto'),
    },
    {
      titolo: 'Nessun pulsante',
      errore: 'pulsante',
      testo: 'Manca un «Contattaci»: chi è interessato <strong>non sa come proseguire</strong>.',
      schermi: oggi('.vecchio-piede'),
    },
    {
      titolo: 'Dal telefono si legge male',
      errore: 'telefono',
      testo: 'Il tuo nome finisce sotto il menu, poi solo testo: chi cerca dal telefono <strong>lascia perdere</strong>.',
      schermi: [{ nome: 'Sito di oggi', url: esempio('vecchio/'), evidenzia: '.vecchio-menu', telefono: true }],
    },
    {
      titolo: 'Partner quasi invisibili',
      errore: 'partner',
      testo: 'Chi lavora con te dà fiducia, ma con loghi così piccoli <strong>nessuno lo nota</strong>.',
      schermi: oggi('.vecchio-partner'),
    },
  ],
];

const perche: Capitolo = [
  'perche-comunicare',
  cliente.nome,
  'Perché è importante comunicare sul web.',
  [
    { titolo: 'Che cosa ci guadagni', pannello: 'perche' },
    {
      titolo: 'Su Google trovano gli altri',
      errore: 'trovano',
      testo: 'Chi cerca un’azienda come la tua non ti vede e <strong>sceglie tra i tuoi concorrenti</strong>.',
      schermi: [{ nome: 'Google', url: esempio('assistente/?n=0&assente'), evidenzia: '.assistente-risultati > :nth-child(-n + 3)' }],
    },
    {
      titolo: 'Gli assistenti AI non ti conoscono',
      errore: 'capiscono',
      testo: 'Rispondono con quello che leggono sul web: senza un sito <strong>di te sanno poco o niente</strong>.',
      schermi: [{ nome: 'ChatGPT', url: esempio('assistente/?n=2&assente'), evidenzia: '.assistente-risposta' }],
    },
  ],
];

const sito = (restyling: boolean): Capitolo => [
  'nuovo-sito',
  'Il nuovo sito',
  'Pensato per chi cerca i tuoi servizi.',
  [
    {
      titolo: restyling ? '4 voci al posto di 9 tendine' : 'Solo 4 voci',
      testo: 'Poche voci chiare, con <strong>Contattaci</strong> sempre visibile.',
      schermi: nuovo('.nuovo-testata nav, .nuovo-testata .pulsante'),
    },
    {
      titolo: 'Si capisce subito',
      testo: '<strong>Chi sei, che cosa fai e dove</strong>, con i due pulsanti che servono subito a portata.',
      schermi: nuovo('.nuovo-hero-testo'),
    },
    {
      titolo: 'La prossima novità in vista',
      testo: 'Una fascia su ogni pagina annuncia il prossimo appuntamento e <strong>si aggiorna da sola</strong>.',
      schermi: nuovo('.nuovo-fascia'),
    },
    {
      titolo: 'Una porta per ogni visitatore',
      testo: 'Scegline una:',
      scelte: visitatori,
      riapri: 'Riapri la scelta',
      schermi: [{ nome: 'Nuovo sito', url: visitatori[0].url, nuovo: true }],
    },
    {
      titolo: 'Calendario degli eventi',
      testo: 'Ogni evento ha immagine e dettagli e si condivide su <strong>WhatsApp</strong>.',
      schermi: nuovo('.calendario', 'eventi/'),
    },
    {
      titolo: 'Orari da Google Maps',
      testo: 'Gli orari arrivano dalla scheda Google: il sito dice se siete <strong>aperti adesso</strong>.',
      schermi: nuovo('.orari', 'contatti/'),
    },
    { titolo: 'Recensioni di Google', testo: 'Voto e ultime recensioni, <strong>aggiornati da soli</strong>.', schermi: nuovo('.nuovo-recensioni') },
    {
      titolo: 'L’assistente',
      testo: 'Risponde <strong>a ogni ora</strong> su servizi, tempi e contatti, solo con i contenuti del sito.',
      schermi: nuovo('.nuovo-assistente'),
    },
    { titolo: 'Foto dell’azienda', testo: 'Persone, prodotti e lavorazioni, <strong>grandi e a colori</strong>.', schermi: nuovo('.nuovo-galleria') },
    restyling
      ? {
          titolo: 'Stesso telefono, due siti',
          testo: 'Il sito di oggi e il nuovo, pensato <strong>prima di tutto per il telefono</strong>.',
          schermi: [
            { nome: 'Oggi', url: esempio('vecchio/'), telefono: true },
            { nome: 'Nuovo', url: esempio('nuovo/'), telefono: true, nuovo: true },
          ],
        }
      : {
          titolo: 'Perfetto sul telefono',
          testo: 'Pensato <strong>prima di tutto per il telefono</strong>: si legge e si tocca senza fatica.',
          schermi: [{ nome: 'Nuovo sito', url: esempio('nuovo/'), telefono: true, nuovo: true }],
        },
  ],
];

const google = (restyling: boolean): Capitolo => [
  'google',
  'Motori di ricerca e AI',
  'Come il sito si presenta a chi cerca su Google o chiede a un assistente AI.',
  [
    { titolo: 'Google, ChatGPT e Claude', schermi: assistenti.map((nome, n) => ({ nome, url: esempio(`assistente/?n=${n}`), nuovo: true })) },
    {
      titolo: 'La mappa del sito',
      testo: restyling
        ? 'L’elenco delle pagine da consegnare a Google: oggi <strong>non esiste</strong>, nel nuovo sito si aggiorna da sola.'
        : 'L’elenco delle pagine da consegnare a Google: <strong>si aggiorna da sola</strong>.',
      schermi: [
        ...(restyling ? [{ nome: 'Sito di oggi', url: esempio('mappa/?sito=oggi') }] : []),
        { nome: 'Nuovo sito', url: esempio('mappa/?sito=nuovo'), nuovo: true },
      ],
    },
  ],
];

const confronto: Capitolo = [
  'concorrenti',
  'I concorrenti',
  'I siti delle altre aziende del settore, uno per uno.',
  concorrenti.map(({ nome, difetti }, n) => ({
    titolo: nome,
    difetti,
    riapri: 'Rivedi che cosa non va',
    schermi: [{ nome, url: esempio(`concorrente/?n=${n}`) }],
  })),
];

const dashboard: Capitolo = [
  'dashboard',
  'La dashboard',
  'L’area riservata per aggiornare il sito da soli, senza codice.',
  [
    {
      titolo: 'La tua area riservata',
      testo: 'Con una password aggiorni il sito <strong>da solo</strong>, senza codice.',
      schermi: nuovo('.cruscotto-menu', 'dashboard/'),
    },
    {
      titolo: 'Eventi',
      testo: 'Crei l’evento, carichi <strong>l’immagine</strong> e lo vedi subito sul sito.',
      schermi: nuovo('.cruscotto-nuovo', 'dashboard/'),
    },
    {
      titolo: 'Documenti',
      testo: 'Cataloghi e schede in <strong>PDF</strong>, sempre all’ultima versione.',
      schermi: nuovo('.cruscotto-elenco', 'dashboard/?sezione=documenti'),
    },
    {
      titolo: 'Squadra',
      testo: 'Foto, ruolo e competenze: compaiono in <strong>Chi siamo</strong>.',
      schermi: nuovo('.cruscotto-elenco', 'dashboard/?sezione=squadra'),
    },
    {
      titolo: 'Le domande dei clienti',
      testo: 'Quante domande riceve l’assistente e <strong>che cosa cercano</strong> i clienti.',
      schermi: nuovo('.cruscotto-grafico', 'dashboard/?sezione=domande'),
    },
  ],
];

const prossimi: Capitolo = [
  'prossimi',
  'Prossimi passi',
  'Quanto costa, come si paga e che cosa manca per andare online.',
  [
    { titolo: 'Un costo unico', pannello: 'costo' },
    { titolo: 'Come funziona il pagamento', pannello: 'pagamento' },
    { titolo: 'Che cosa manca', pannello: 'mancano' },
    {
      titolo: 'Testi e foto, da parte vostra',
      testo: 'Con la <strong>modalità revisione</strong> ci mandate testi e foto, sezione per sezione.',
      schermi: nuovo('.revisione', 'nuovo/?revisione'),
    },
  ],
];

export function passi(percorso: Percorso): Passo[] {
  const restyling = percorso === 'restyling';
  const capitoli = [restyling ? analisi : perche, sito(restyling), google(restyling), confronto, dashboard, prossimi];
  return [
    { capitolo: `Proposta per ${cliente.nome}`, titolo: Object.values(percorsi).join(' oppure '), testo: `di ${studio}`, copertina: 'copertina' },
    ...capitoli.flatMap(([copertina, titolo, testo, passi], n) => [
      { capitolo: `Capitolo ${n + 1}`, titolo, testo, copertina },
      ...passi.map((p) => ({ capitolo: titolo, ...p })),
    ]),
  ];
}
