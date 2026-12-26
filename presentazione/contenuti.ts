import type { NomeIcona } from './icone';
import type { ChiaveVista } from './viste';

export type Percorso = 'restyling' | 'nuovo';
export type TipoSlide = 'schermi' | 'motivi' | 'costo' | 'tappe' | 'righe';

interface Testo {
  testo: string;
}

interface Nome {
  nome: string;
}

interface Foto extends Nome {
  foto?: string;
}

export interface Schermo extends Nome {
  mostra: 'esempio' | 'immagine' | 'sito';
  vista?: ChiaveVista;
  immagine?: string;
  zona?: string;
  indirizzo?: string;
  nuovo?: boolean;
}

export interface Scelta extends Foto {
  domanda: string;
  schermata?: string;
}

interface Voce {
  id: string;
  titolo: string;
  percorso?: Percorso | '';
  nascosta?: boolean;
}

export interface Slide extends Voce {
  tipo: TipoSlide;
  icona?: NomeIcona | '';
  testo?: string;
  difettiTitolo?: string;
  difetti?: Testo[];
  scelte?: Scelta[];
  riapri?: string;
  telefono?: boolean;
  schermi?: Schermo[];
  barrate?: boolean;
  motivi?: { icona: NomeIcona | ''; titolo: string; testo: string }[];
  contoTitolo?: string;
  contoNota?: string;
  conto?: { voce: string; importo: string }[];
  documento?: string;
  compresoTitolo?: string;
  compreso?: Testo[];
  esclusoTitolo?: string;
  escluso?: Testo[];
  tappe?: { titolo: string; testo: string }[];
  righe?: { testo: string; documento?: string }[];
  sfondo?: string;
}

export interface Capitolo extends Voce {
  testo: string;
  foto: string;
  avviso?: boolean;
  slide: Slide[];
}

export interface Cliente {
  nome: string;
  dominio: string;
  settore: string;
  colore: string;
  etichetta: string;
  restyling: string;
  oppure: string;
  nuovo: string;
  studio: string;
  sottotitolo: string;
  foto: string;
}

export interface Esempi {
  nuovo: {
    fascia: string;
    menuServizi: string;
    menuAzienda: string;
    menuEventi: string;
    menuContatti: string;
    contattaci: string;
    titolo: string;
    testo: string;
    pulsante: string;
    foto?: string;
    porteTitolo: string;
    galleriaTitolo: string;
    galleria: Foto[];
    voto: string;
    recensioni: { testo: string; autore: string }[];
    assistente: string;
    percorsoTesto: string;
    percorsoPulsante: string;
    percorsoFoto?: string;
    percorsoTitolo: string;
    percorsoVoci: { titolo: string; testo: string }[];
    eventiTitolo: string;
    eventi: { giorno: string; nome: string }[];
    contattiTitolo: string;
    indirizzo: string;
    telefono: string;
    email: string;
    stato: string;
    orari: { giorni: string; ore: string }[];
    revisioneTitolo: string;
    revisioneSezione: string;
    revisioneTesto: string;
    revisioneFoto: string;
    revisionePulsante: string;
  };
  oggi: {
    menu: Nome[];
    titolo: string;
    testo: string;
    sfondo?: string;
    foto: { foto?: string }[];
    partner: Foto[];
    piede: string;
    errore: string;
  };
  concorrenti: {
    menu: Nome[];
    titolo: string;
    sottotitolo: string;
    blocchi: Foto[];
    testo: string;
  };
  ricerca: {
    domanda: string;
    google: string;
    risultati: Nome[];
    risultatiOggi: Nome[];
    assistenti: { nome: string; risposta?: string; oggi?: string }[];
    nota: string;
  };
  mappa: {
    pagine: { indirizzo: string }[];
    esiste: string;
    manca: string;
    spiegazione: string;
  };
  dashboard: {
    eventiTitolo: string;
    eventiPulsante: string;
    eventi: Foto[];
    documentiTitolo: string;
    documentiPulsante: string;
    documenti: Foto[];
    squadraTitolo: string;
    squadraPulsante: string;
    squadra: Foto[];
    domandeTitolo: string;
    graficoTitolo: string;
    grafico: { giorno: string; valore: string }[];
  };
}

export type Eliminata = { quando: string; capitolo?: string; prima?: string } & ({ slide: Slide } | { intero: Capitolo });

export interface Contenuti {
  cliente: Cliente;
  capitoli: Capitolo[];
  esempi: Esempi;
  eliminate: Eliminata[];
}

const oggi = (vista: ChiaveVista): Schermo[] => [{ nome: 'Sito di oggi', mostra: 'esempio', vista }];
const nuovo = (vista: ChiaveVista): Schermo[] => [{ nome: 'Nuovo sito', mostra: 'esempio', vista, nuovo: true }];
const testi = (...voci: string[]) => voci.map((testo) => ({ testo }));
const nomi = (...voci: string[]) => voci.map((nome) => ({ nome }));
const concorrente = (n: number, vista: ChiaveVista, ...difetti: string[]): Slide => ({
  id: `concorrente-${n}`,
  tipo: 'schermi',
  titolo: `Concorrente ${n}`,
  difettiTitolo: 'Che cosa non va',
  difetti: testi(...difetti),
  riapri: 'Rivedi che cosa non va',
  schermi: [{ nome: `Concorrente ${n}`, mostra: 'esempio', vista }],
});
const hosting = { testo: 'Le credenziali dell’hosting, per pubblicare il sito', documento: 'documento-hosting' };
const revisione = { testo: 'Testi, icone e immagini da rivedere, come vi mostriamo subito dopo' };

export const iniziali: Contenuti = {
  cliente: {
    nome: 'Nome cliente',
    dominio: 'nomecliente.it',
    settore: 'Settore del cliente',
    colore: '#1c5d99',
    etichetta: 'Proposta per {cliente}',
    restyling: 'Restyling del sito',
    oppure: 'oppure',
    nuovo: 'Nuovo sito',
    studio: 'I.Pelle²',
    sottotitolo: 'di {studio}',
    foto: 'copertina',
  },
  capitoli: [
    {
      id: 'analisi',
      titolo: '{cliente}',
      testo: 'Perché rifacciamo il tuo sito.',
      foto: 'sito-oggi',
      avviso: true,
      percorso: 'restyling',
      slide: [
        {
          id: 'motivi-restyling',
          tipo: 'motivi',
          titolo: 'Oggi stai comunicando male',
          barrate: true,
          motivi: [
            { icona: 'trovano', titolo: 'Non ti trovano', testo: 'Il sito dice poco a Google e agli assistenti AI: chi cerca il tuo settore trova altri.' },
            { icona: 'capiscono', titolo: 'Non ti capiscono', testo: 'Menu confuso e testo tutto attaccato: chi entra non capisce che cosa fai.' },
            {
              icona: 'scelgono',
              titolo: 'Non ti scelgono',
              testo: 'Il sito sembra vecchio: chi confronta due aziende si fida di quella che si presenta meglio.',
            },
          ],
          sfondo: 'fondale-costo',
        },
        {
          id: 'troppe-voci',
          tipo: 'schermi',
          titolo: '9 tendine',
          icona: 'menu',
          testo: 'Troppe voci, con nomi poco chiari: chi entra <strong>non sa dove andare</strong>.',
          schermi: oggi('oggi-menu'),
        },
        {
          id: 'un-paragrafo',
          tipo: 'schermi',
          titolo: 'Un unico paragrafo',
          icona: 'paragrafo',
          testo: 'Tutto nello stesso paragrafo, sopra una foto: <strong>nessuno lo legge</strong> e nessuno capisce che cosa fai.',
          schermi: oggi('oggi-testo'),
        },
        {
          id: 'pagine-in-errore',
          tipo: 'schermi',
          titolo: 'Pagine in errore',
          icona: 'pagina',
          testo: 'Una voce del menu porta a un errore 404: il sito <strong>sembra abbandonato</strong> e chi clicca se ne va.',
          schermi: oggi('oggi-errore'),
        },
        {
          id: 'foto-piccole',
          tipo: 'schermi',
          titolo: 'Foto non valorizzate',
          icona: 'foto',
          testo: 'Piccole, in fondo e in bianco e nero: <strong>non mostrano</strong> quanto vale il tuo lavoro.',
          schermi: oggi('oggi-foto'),
        },
        {
          id: 'nessun-pulsante',
          tipo: 'schermi',
          titolo: 'Nessun pulsante',
          icona: 'pulsante',
          testo: 'Manca un «Contattaci»: chi è interessato <strong>non sa come proseguire</strong>.',
          schermi: oggi('oggi-piede'),
        },
        {
          id: 'telefono-oggi',
          tipo: 'schermi',
          titolo: 'Dal telefono si legge male',
          icona: 'telefono',
          testo: 'Il tuo nome finisce sotto il menu, poi solo testo: chi cerca dal telefono <strong>lascia perdere</strong>.',
          telefono: true,
          schermi: oggi('oggi-menu'),
          sfondo: 'fondale-telefono',
        },
        {
          id: 'partner-piccoli',
          tipo: 'schermi',
          titolo: 'Partner quasi invisibili',
          icona: 'partner',
          testo: 'Chi lavora con te dà fiducia, ma con loghi così piccoli <strong>nessuno lo nota</strong>.',
          schermi: oggi('oggi-partner'),
        },
      ],
    },
    {
      id: 'perche',
      titolo: '{cliente}',
      testo: 'Perché è importante comunicare sul web.',
      foto: 'perche-comunicare',
      percorso: 'nuovo',
      slide: [
        {
          id: 'motivi-nuovo',
          tipo: 'motivi',
          titolo: 'Che cosa ci guadagni',
          motivi: [
            { icona: 'trovano', titolo: 'Ti trovano', testo: 'Chi cerca un fornitore parte da Google e, sempre più spesso, da un assistente AI.' },
            { icona: 'capiscono', titolo: 'Ti capiscono', testo: 'In pochi secondi si vede che cosa fai, per chi e perché sceglierti.' },
            { icona: 'scelgono', titolo: 'Ti scelgono', testo: 'A parità di prodotto, chi si presenta meglio dà più fiducia.' },
          ],
          sfondo: 'fondale-costo',
        },
        {
          id: 'google-senza-sito',
          tipo: 'schermi',
          titolo: 'Su Google trovano gli altri',
          icona: 'trovano',
          testo: 'Chi cerca un’azienda come la tua non ti vede e <strong>sceglie tra i tuoi concorrenti</strong>.',
          schermi: [{ nome: 'Google', mostra: 'esempio', vista: 'google-oggi' }],
        },
        {
          id: 'assistenti-senza-sito',
          tipo: 'schermi',
          titolo: 'Gli assistenti AI non ti conoscono',
          icona: 'capiscono',
          testo: 'Rispondono con quello che leggono sul web: senza un sito <strong>di te sanno poco o niente</strong>.',
          schermi: [{ nome: 'ChatGPT', mostra: 'esempio', vista: 'assistente-2-oggi' }],
        },
      ],
    },
    {
      id: 'nuovo-sito',
      titolo: 'Il nuovo sito',
      testo: 'Pensato per chi cerca i tuoi servizi.',
      foto: 'nuovo-sito',
      slide: [
        {
          id: 'quattro-voci-restyling',
          tipo: 'schermi',
          titolo: '4 voci al posto di 9 tendine',
          testo: 'Poche voci chiare, con <strong>Contattaci</strong> sempre visibile.',
          percorso: 'restyling',
          schermi: nuovo('nuovo-menu'),
        },
        {
          id: 'quattro-voci-nuovo',
          tipo: 'schermi',
          titolo: 'Solo 4 voci',
          testo: 'Poche voci chiare, con <strong>Contattaci</strong> sempre visibile.',
          percorso: 'nuovo',
          schermi: nuovo('nuovo-menu'),
        },
        {
          id: 'si-capisce-subito',
          tipo: 'schermi',
          titolo: 'Si capisce subito',
          testo: '<strong>Chi sei, che cosa fai e dove</strong>, con i due pulsanti che servono subito a portata.',
          schermi: nuovo('nuovo-apertura'),
        },
        {
          id: 'prossima-novita',
          tipo: 'schermi',
          titolo: 'La prossima novità in vista',
          testo: 'Una fascia su ogni pagina annuncia il prossimo appuntamento e <strong>si aggiorna da sola</strong>.',
          schermi: nuovo('nuovo-fascia'),
        },
        {
          id: 'una-porta',
          tipo: 'schermi',
          titolo: 'Una porta per ogni visitatore',
          testo: 'Scegline una:',
          scelte: [
            { nome: 'Privati', domanda: 'È adatto a me?', foto: 'visitatore-1' },
            { nome: 'Aziende', domanda: 'Potete seguire il nostro progetto?', foto: 'visitatore-2' },
            { nome: 'Rivenditori', domanda: 'Come collaboriamo?', foto: 'visitatore-3' },
            { nome: 'Partner', domanda: 'Che cosa possiamo fare insieme?', foto: 'visitatore-4' },
          ],
          riapri: 'Riapri la scelta',
          schermi: nuovo('nuovo-percorso'),
        },
        {
          id: 'calendario',
          tipo: 'schermi',
          titolo: 'Calendario degli eventi',
          testo: 'Ogni evento ha immagine e dettagli e si condivide su <strong>WhatsApp</strong>.',
          schermi: nuovo('nuovo-eventi'),
        },
        {
          id: 'orari',
          tipo: 'schermi',
          titolo: 'Orari da Google Maps',
          testo: 'Gli orari arrivano dalla scheda Google: il sito dice se siete <strong>aperti adesso</strong>.',
          schermi: nuovo('nuovo-orari'),
        },
        {
          id: 'recensioni',
          tipo: 'schermi',
          titolo: 'Recensioni di Google',
          testo: 'Voto e ultime recensioni, <strong>aggiornati da soli</strong>.',
          schermi: nuovo('nuovo-recensioni'),
        },
        {
          id: 'assistente',
          tipo: 'schermi',
          titolo: 'L’assistente',
          testo: 'Risponde <strong>a ogni ora</strong> su servizi, tempi e contatti, solo con i contenuti del sito.',
          schermi: nuovo('nuovo-assistente'),
        },
        {
          id: 'foto-azienda',
          tipo: 'schermi',
          titolo: 'Foto dell’azienda',
          testo: 'Persone, prodotti e lavorazioni, <strong>grandi e a colori</strong>.',
          schermi: nuovo('nuovo-galleria'),
        },
        {
          id: 'due-telefoni',
          tipo: 'schermi',
          titolo: 'Stesso telefono, due siti',
          testo: 'Il sito di oggi e il nuovo, pensato <strong>prima di tutto per il telefono</strong>.',
          percorso: 'restyling',
          telefono: true,
          schermi: [
            { nome: 'Oggi', mostra: 'esempio', vista: 'oggi' },
            { nome: 'Nuovo', mostra: 'esempio', vista: 'nuovo', nuovo: true },
          ],
          sfondo: 'fondale-telefoni',
        },
        {
          id: 'telefono-nuovo',
          tipo: 'schermi',
          titolo: 'Perfetto sul telefono',
          testo: 'Pensato <strong>prima di tutto per il telefono</strong>: si legge e si tocca senza fatica.',
          percorso: 'nuovo',
          telefono: true,
          schermi: nuovo('nuovo'),
          sfondo: 'fondale-telefono',
        },
      ],
    },
    {
      id: 'google',
      titolo: 'Motori di ricerca e AI',
      testo: 'Come il sito si presenta a chi cerca su Google o chiede a un assistente AI.',
      foto: 'google',
      slide: [
        {
          id: 'google-e-assistenti',
          tipo: 'schermi',
          titolo: 'Google, ChatGPT e Claude',
          schermi: [
            { nome: 'Google', mostra: 'esempio', vista: 'google', nuovo: true },
            { nome: 'Google AI', mostra: 'esempio', vista: 'assistente-1', nuovo: true },
            { nome: 'ChatGPT', mostra: 'esempio', vista: 'assistente-2', nuovo: true },
            { nome: 'Claude', mostra: 'esempio', vista: 'assistente-3', nuovo: true },
          ],
        },
        {
          id: 'mappa-restyling',
          tipo: 'schermi',
          titolo: 'La mappa del sito',
          testo: 'L’elenco delle pagine da consegnare a Google: oggi <strong>non esiste</strong>, nel nuovo sito si aggiorna da sola.',
          percorso: 'restyling',
          schermi: [...oggi('mappa-oggi'), ...nuovo('mappa-nuovo')],
        },
        {
          id: 'mappa-nuovo',
          tipo: 'schermi',
          titolo: 'La mappa del sito',
          testo: 'L’elenco delle pagine da consegnare a Google: <strong>si aggiorna da sola</strong>.',
          percorso: 'nuovo',
          schermi: nuovo('mappa-nuovo'),
        },
      ],
    },
    {
      id: 'concorrenti',
      titolo: 'I concorrenti',
      testo: 'I siti delle altre aziende del settore, uno per uno.',
      foto: 'concorrenti',
      slide: [
        concorrente(
          1,
          'concorrente-semplice',
          'Non ottimizzato per i motori di ricerca',
          'Design banale',
          'Nessuna pagina di approfondimento per i servizi',
          'Due voci di contatto nel menu',
        ),
        concorrente(2, 'concorrente-testo', 'Non ottimizzato per i motori di ricerca', 'Design poco curato', 'Troppo testo', 'Nessuna novità dall’azienda'),
        concorrente(
          3,
          'concorrente-scuro',
          'Design ricercato, ma confuso',
          'Quasi tutto in bianco e nero',
          'Menu disordinato',
          'Pochissimo testo nelle pagine',
        ),
        concorrente(
          4,
          'concorrente-vecchio',
          'Design da sito di 15 anni fa',
          'Testi piccolissimi',
          'Menu con voci poco intuitive',
          'Non ottimizzato per il telefono',
        ),
        concorrente(5, 'concorrente-griglia', 'Design gradevole, ma impaginazione disordinata', 'Recensioni poco visibili', 'Notizie non aggiornate'),
      ],
    },
    {
      id: 'dashboard',
      titolo: 'La dashboard',
      testo: 'L’area riservata per aggiornare il sito da soli, senza codice.',
      foto: 'dashboard',
      slide: [
        {
          id: 'area-riservata',
          tipo: 'schermi',
          titolo: 'La tua area riservata',
          testo: 'Con una password aggiorni il sito <strong>da solo</strong>, senza codice.',
          schermi: nuovo('dashboard-menu'),
        },
        {
          id: 'dashboard-eventi',
          tipo: 'schermi',
          titolo: 'Eventi',
          testo: 'Crei l’evento, carichi <strong>l’immagine</strong> e lo vedi subito sul sito.',
          schermi: nuovo('dashboard-eventi'),
        },
        {
          id: 'dashboard-documenti',
          tipo: 'schermi',
          titolo: 'Documenti',
          testo: 'Cataloghi e schede in <strong>PDF</strong>, sempre all’ultima versione.',
          schermi: nuovo('dashboard-documenti'),
        },
        {
          id: 'dashboard-squadra',
          tipo: 'schermi',
          titolo: 'Squadra',
          testo: 'Foto, ruolo e competenze: compaiono in <strong>Chi siamo</strong>.',
          schermi: nuovo('dashboard-squadra'),
        },
        {
          id: 'dashboard-domande',
          tipo: 'schermi',
          titolo: 'Le domande dei clienti',
          testo: 'Quante domande riceve l’assistente e <strong>che cosa cercano</strong> i clienti.',
          schermi: nuovo('dashboard-domande'),
        },
      ],
    },
    {
      id: 'prossimi',
      titolo: 'Prossimi passi',
      testo: 'Quanto costa, come si paga e che cosa manca per andare online.',
      foto: 'prossimi',
      slide: [
        {
          id: 'costo',
          tipo: 'costo',
          titolo: 'Un costo unico',
          contoTitolo: 'Il compenso',
          contoNota: '+ IVA',
          conto: [
            { voce: 'Imponibile', importo: '0.000 €' },
            { voce: 'IVA 22%', importo: '000 €' },
            { voce: 'Totale', importo: '0.000 €' },
          ],
          documento: 'documento-costo',
          compresoTitolo: 'Che cosa comprende',
          compreso: testi('Tutto il sito, fatto su misura', 'Le modifiche fino al lancio'),
          esclusoTitolo: 'Che cosa non comprende',
          escluso: testi('L’hosting e il dominio {dominio}', 'I servizi esterni a consumo', 'La manutenzione, se la volete: 000 € l’anno'),
          sfondo: 'fondale-costo',
        },
        {
          id: 'pagamento',
          tipo: 'tappe',
          titolo: 'Come funziona il pagamento',
          tappe: [
            { titolo: 'Alla firma', testo: 'Ci confermate il <strong>preventivo</strong> e versate l’<strong>acconto</strong>: 00%.' },
            { titolo: 'Durante il lavoro', testo: 'Vedete il sito in anteprima e ci mandate le <strong>correzioni</strong>.' },
            { titolo: 'A sito finito', testo: 'Vi mandiamo la <strong>fattura</strong> e versate il <strong>saldo</strong>: 00%.' },
            { titolo: 'Dopo il lancio', testo: 'Il sito è vostro. La <strong>manutenzione</strong> si attiva solo se la volete.' },
          ],
          sfondo: 'fondale-costo',
        },
        {
          id: 'manca-restyling',
          tipo: 'righe',
          titolo: 'Che cosa manca',
          percorso: 'restyling',
          righe: [
            revisione,
            hosting,
            { testo: 'Sostituire il vecchio sito con il nuovo su www.{dominio}', documento: 'documento-passaggio' },
            { testo: 'Collegare i vecchi URL alle nuove pagine', documento: 'documento-url' },
          ],
          sfondo: 'fondale-mancano',
        },
        {
          id: 'manca-nuovo',
          tipo: 'righe',
          titolo: 'Che cosa manca',
          percorso: 'nuovo',
          righe: [revisione, { testo: 'Registrare il dominio {dominio}, se non l’avete già' }, hosting],
          sfondo: 'fondale-mancano',
        },
        {
          id: 'testi-e-foto',
          tipo: 'schermi',
          titolo: 'Testi e foto, da parte vostra',
          testo: 'Con la <strong>modalità revisione</strong> ci mandate testi e foto, sezione per sezione.',
          schermi: nuovo('nuovo-revisione'),
        },
      ],
    },
  ],
  esempi: {
    nuovo: {
      fascia: '<strong>Prossimo evento:</strong> nome dell’evento, giorno e luogo',
      menuServizi: 'Servizi',
      menuAzienda: 'Azienda',
      menuEventi: 'Eventi',
      menuContatti: 'Contatti',
      contattaci: 'Contattaci',
      titolo: 'Quello che fai, detto in una frase',
      testo: 'Per chi lavori, dove, e perché scegliere te.',
      pulsante: 'Scopri i servizi',
      porteTitolo: 'Da dove vuoi iniziare?',
      galleriaTitolo: 'Il nostro lavoro',
      galleria: nomi('Persone', 'Prodotti', 'Lavorazioni', 'Sede'),
      voto: '0,0',
      recensioni: [1, 2, 3].map((n) => ({ testo: '«Qui compare il testo vero di una recensione di Google.»', autore: `Cliente ${n}` })),
      assistente: 'Hai una domanda?',
      percorsoTesto: 'La risposta a questa domanda, subito, con parole semplici.',
      percorsoPulsante: 'Parliamone',
      percorsoTitolo: 'Che cosa trovi qui',
      percorsoVoci: ['Il servizio adatto', 'Tempi e fasi', 'Un contatto diretto'].map((titolo) => ({
        titolo,
        testo: 'Due righe chiare, senza giri di parole.',
      })),
      eventiTitolo: 'Eventi',
      eventi: [
        { giorno: '9', nome: 'Fiera di settore' },
        { giorno: '18', nome: 'Porte aperte' },
        { giorno: '26', nome: 'Nuovo prodotto' },
      ],
      contattiTitolo: 'Contatti',
      indirizzo: 'Via dell’azienda 1, Città',
      telefono: '+39 000 000 0000',
      email: 'info@{dominio}',
      stato: 'Aperto adesso',
      orari: [
        { giorni: 'Lunedì – venerdì', ore: '9:00 – 18:00' },
        { giorni: 'Sabato', ore: '9:00 – 12:30' },
        { giorni: 'Domenica', ore: 'Chiuso' },
      ],
      revisioneTitolo: 'Revisione',
      revisioneSezione: 'Sezione: apertura della pagina',
      revisioneTesto: 'Scrivi qui il nuovo testo…',
      revisioneFoto: 'Aggiungi una foto',
      revisionePulsante: 'Invia',
    },
    oggi: {
      menu: nomi('Home', 'Chi siamo', 'La filosofia', 'Aree', 'Altri servizi', 'Info varie', 'Rassegna', 'Link utili', 'Contatti'),
      titolo: '{cliente}',
      testo:
        '{cliente} è una realtà dinamica che da anni opera nel proprio settore con passione e professionalità, rivolgendosi a privati, aziende, rivenditori e partner con un’offerta completa e articolata di prodotti e servizi, pensata per rispondere alle esigenze più diverse e in continua evoluzione del mercato. La nostra filosofia mette al centro la persona, la qualità e l’attenzione al dettaglio, in un percorso di crescita condiviso che ci porta ogni giorno a migliorare e a proporre soluzioni sempre nuove, su misura e all’avanguardia. Il nostro personale qualificato è a disposizione per ogni necessità, dalla consulenza iniziale fino all’assistenza, con la cortesia e la competenza che da sempre ci contraddistinguono. Lavoriamo con i privati che cercano un consiglio, con le aziende che hanno un progetto, con i rivenditori che vogliono ampliare la loro offerta e con i partner che condividono i nostri valori, perché crediamo che solo insieme si possano raggiungere grandi risultati.',
      foto: [{}, {}, {}],
      partner: nomi('Partner 1', 'Partner 2', 'Partner 3', 'Partner 4'),
      piede: '{cliente} · Tutti i diritti riservati',
      errore: 'Not Found: la pagina richiesta non esiste.',
    },
    concorrenti: {
      menu: nomi('Home', 'Azienda', 'Prodotti', 'News', 'Info', 'Contatti'),
      titolo: 'Benvenuti',
      sottotitolo: 'Leader nel settore dal 1900',
      blocchi: nomi('Qualità', 'Esperienza', 'Servizio', 'Prodotti', 'Assistenza', 'News'),
      testo: 'Testo generico che potrebbe stare sul sito di qualunque altra azienda, senza dire che cosa cambia per chi legge.',
    },
    ricerca: {
      domanda: 'Mi consigli un’azienda di [settore] a [città]?',
      google: 'Google',
      risultati: nomi('Concorrente 1', 'Concorrente 2', '{cliente}', 'Concorrente 3'),
      risultatiOggi: nomi('Concorrente 1', 'Concorrente 2', 'Concorrente 3', 'Concorrente 4'),
      assistenti: nomi('Google AI', 'ChatGPT', 'Claude'),
      nota: 'Schermata di esempio',
    },
    mappa: {
      pagine: ['/', '/servizi/', '/servizi/servizio-1/', '/servizi/servizio-2/', '/servizi/servizio-3/', '/azienda/', '/eventi/', '/contatti/'].map(
        (indirizzo) => ({ indirizzo }),
      ),
      esiste: 'pagine consegnate a Google',
      manca: 'Errore 404: la mappa non esiste',
      spiegazione: 'Google non riceve l’elenco delle pagine: quelle che nessuno collega restano fuori.',
    },
    dashboard: {
      eventiTitolo: 'Eventi',
      eventiPulsante: 'Nuovo evento',
      eventi: nomi('Fiera di settore', 'Porte aperte', 'Nuovo prodotto'),
      documentiTitolo: 'Documenti',
      documentiPulsante: 'Carica un PDF',
      documenti: nomi('Catalogo.pdf', 'Scheda tecnica.pdf', 'Condizioni di vendita.pdf'),
      squadraTitolo: 'Squadra',
      squadraPulsante: 'Nuova persona',
      squadra: nomi('Nome Cognome', 'Nome Cognome', 'Nome Cognome'),
      domandeTitolo: 'Domande',
      graficoTitolo: 'Domande della settimana (dati di esempio)',
      grafico: [35, 60, 45, 80, 70, 25, 15].map((valore, i) => ({ giorno: 'LMMGVSD'[i], valore: String(valore) })),
    },
  },
  eliminate: [],
};
