import type { Esempi } from './contenuti';
import type { NomeIcona } from './icone';
import { eVista } from './viste';

export type Valore = string | boolean | Dati[];
export type Dati = { [campo: string]: Valore | undefined };

interface Condizione {
  campo: string;
  vale: Valore;
}

interface Base {
  nome: string;
  etichetta: string;
  aiuto?: string;
  se?: Condizione[];
  serve?: true;
}

export type Campo = Base &
  (
    | { tipo: 'riga'; grande?: true; invito?: string }
    | { tipo: 'indirizzo'; invito?: string }
    | { tipo: 'testo' | 'colore' | 'spunta' | 'vista' | 'icona' }
    | { tipo: 'scelta'; opzioni: [valore: string, nome: string][] }
    | { tipo: 'immagine'; pdf?: true }
    | { tipo: 'zona'; di: string }
    | { tipo: 'elenco'; uno: string; campi: Campo[]; fisso?: true; massimo?: number }
  );

export interface Parte {
  titolo: string;
  campi: Campo[];
  pagina?: string;
  mira?: string;
}

export const iconeSlide: NomeIcona[] = [
  'trovano',
  'capiscono',
  'scelgono',
  'menu',
  'paragrafo',
  'pagina',
  'foto',
  'pulsante',
  'telefono',
  'partner',
  'calendario',
];

const riga = (nome: string, etichetta: string, altro: Partial<Extract<Campo, { tipo: 'riga' }>> = {}): Campo => ({ tipo: 'riga', nome, etichetta, ...altro });
const testo = (nome: string, etichetta: string, altro: Partial<Base> = {}): Campo => ({ tipo: 'testo', nome, etichetta, ...altro });
const immagine = (nome: string, etichetta: string, altro: Partial<Extract<Campo, { tipo: 'immagine' }>> = {}): Campo => ({
  tipo: 'immagine',
  nome,
  etichetta,
  ...altro,
});
const elenco = (nome: string, etichetta: string, uno: string, campi: Campo[], altro: Partial<Extract<Campo, { tipo: 'elenco' }>> = {}): Campo => ({
  tipo: 'elenco',
  nome,
  etichetta,
  uno,
  campi,
  ...altro,
});

const titolo = riga('titolo', 'Titolo', { grande: true, serve: true });
const percorso: Campo = {
  tipo: 'scelta',
  nome: 'percorso',
  etichetta: 'In quale presentazione',
  opzioni: [
    ['', 'In tutte e due'],
    ['restyling', 'Solo restyling'],
    ['nuovo', 'Solo nuovo sito'],
  ],
};

const quando = (vale: string): Pick<Base, 'se'> => ({ se: [{ campo: 'tipo', vale }] });
const schermi = quando('schermi');
const mostra = (vale: string): Pick<Base, 'se'> => ({ se: [{ campo: 'mostra', vale }] });

export const parti = {
  cliente: [
    {
      titolo: 'Il cliente',
      campi: [
        riga('nome', 'Nome', { grande: true, serve: true, aiuto: 'Compare in tutta la presentazione e nei siti di esempio.' }),
        riga('dominio', 'Dominio', { serve: true, invito: 'nomecliente.it' }),
        riga('settore', 'Settore'),
        { tipo: 'colore', nome: 'colore', etichetta: 'Colore', aiuto: 'Il colore del cliente nei siti di esempio.' },
      ],
    },
    {
      titolo: 'La copertina',
      campi: [
        riga('etichetta', 'Riga in alto'),
        riga('restyling', 'Prima proposta', { serve: true, aiuto: 'Le due proposte si premono e aprono ognuna la sua presentazione.' }),
        riga('oppure', 'Parola in mezzo'),
        riga('nuovo', 'Seconda proposta', { serve: true }),
        riga('sottotitolo', 'Riga in basso'),
        riga('studio', 'Chi presenta', { serve: true }),
        immagine('foto', 'Foto', { serve: true }),
      ],
    },
  ],
  capitolo: [
    { titolo: 'Copertina del capitolo', campi: [titolo, riga('testo', 'Sottotitolo'), immagine('foto', 'Foto', { serve: true })] },
    { titolo: 'Dove compare', campi: [percorso, { tipo: 'spunta', nome: 'avviso', etichetta: 'Linee rosse: il capitolo parla di problemi' }] },
  ],
  slide: [
    {
      titolo: 'Che cosa dice',
      campi: [
        titolo,
        testo('testo', 'Testo', schermi),
        { tipo: 'icona', nome: 'icona', etichetta: 'Icona del problema', aiuto: 'Rossa e sbarrata, accanto al titolo.', ...schermi },
        riga('difettiTitolo', 'Titolo dell’elenco', { invito: 'Che cosa non va', ...schermi }),
        elenco('difetti', 'Elenco di ciò che non va', 'riga', [riga('testo', 'Testo')], schermi),
        elenco(
          'scelte',
          'Pulsanti da premere',
          'pulsante',
          [
            riga('nome', 'Nome', { serve: true }),
            riga('domanda', 'Domanda'),
            immagine('foto', 'Disegno'),
            immagine('schermata', 'Immagine che si apre', { aiuto: 'Senza, si apre la pagina del sito di esempio con questa domanda.' }),
          ],
          { massimo: 6, ...schermi },
        ),
        riga('riapri', 'Pulsante che riapre il testo', { invito: 'Riapri la spiegazione', ...schermi }),
      ],
    },
    {
      titolo: 'Che cosa mostra',
      campi: [
        {
          tipo: 'scelta',
          nome: 'tipo',
          etichetta: 'Tipo di slide',
          opzioni: [
            ['schermi', 'Sito o immagine'],
            ['motivi', 'Colonne con icone'],
            ['costo', 'Preventivo'],
            ['tappe', 'Fasi numerate'],
            ['righe', 'Elenco con documenti'],
          ],
        },
        elenco(
          'schermi',
          'Schermi',
          'schermo',
          [
            riga('nome', 'Nome', { invito: 'Sito di oggi', aiuto: 'Si legge quando gli schermi sono più di uno.' }),
            {
              tipo: 'scelta',
              nome: 'mostra',
              etichetta: 'Mostra',
              opzioni: [
                ['immagine', 'Un’immagine'],
                ['esempio', 'Un sito di esempio'],
                ['sito', 'Un sito vero'],
              ],
            },
            immagine('immagine', 'Immagine', {
              serve: true,
              aiuto: 'Per esempio uno screenshot di tutta la pagina: quelli lunghi scorrono.',
              ...mostra('immagine'),
            }),
            { tipo: 'zona', nome: 'zona', etichetta: 'Parte da illuminare', di: 'immagine', ...mostra('immagine') },
            { tipo: 'vista', nome: 'vista', etichetta: 'Che cosa si vede', serve: true, ...mostra('esempio') },
            {
              tipo: 'indirizzo',
              nome: 'indirizzo',
              etichetta: 'Indirizzo',
              invito: 'https://www.esempio.it',
              serve: true,
              aiuto: 'Alcuni siti non si lasciano mostrare qui dentro: se l’anteprima resta vuota, usa uno screenshot.',
              ...mostra('sito'),
            },
            { tipo: 'spunta', nome: 'nuovo', etichetta: 'È il nuovo sito: pallino giallo accanto al nome' },
          ],
          { serve: true, massimo: 4, aiuto: 'Con più schermi si confrontano uno accanto all’altro.', ...schermi },
        ),
        { tipo: 'spunta', nome: 'telefono', etichetta: 'Dentro un telefono', ...schermi },
        elenco(
          'motivi',
          'Colonne',
          'colonna',
          [{ tipo: 'icona', nome: 'icona', etichetta: 'Icona' }, riga('titolo', 'Titolo', { serve: true }), testo('testo', 'Testo')],
          {
            massimo: 6,
            ...quando('motivi'),
          },
        ),
        { tipo: 'spunta', nome: 'barrate', etichetta: 'Icone rosse e sbarrate: sono problemi', ...quando('motivi') },
        riga('contoTitolo', 'Titolo del conto', quando('costo')),
        elenco('conto', 'Conto', 'riga', [riga('voce', 'Voce'), riga('importo', 'Importo')], {
          aiuto: 'L’importo della prima riga è anche la cifra in grande.',
          ...quando('costo'),
        }),
        riga('contoNota', 'Scritta accanto alla cifra', quando('costo')),
        immagine('documento', 'Documento', { pdf: true, aiuto: 'Si vede piccolo e si apre a tutto schermo.', ...quando('costo') }),
        riga('compresoTitolo', 'Titolo del primo elenco', quando('costo')),
        elenco('compreso', 'Primo elenco', 'riga', [riga('testo', 'Testo')], quando('costo')),
        riga('esclusoTitolo', 'Titolo del secondo elenco', quando('costo')),
        elenco('escluso', 'Secondo elenco', 'riga', [riga('testo', 'Testo')], quando('costo')),
        elenco('tappe', 'Fasi', 'fase', [riga('titolo', 'Titolo', { serve: true }), testo('testo', 'Testo')], {
          aiuto: 'I numeri si scrivono da soli.',
          ...quando('tappe'),
        }),
        elenco('righe', 'Elenco', 'riga', [riga('testo', 'Testo', { serve: true }), immagine('documento', 'Documento', { pdf: true })], quando('righe')),
      ],
    },
    {
      titolo: 'Sfondo e posto',
      campi: [
        immagine('sfondo', 'Foto di sfondo', {
          se: [
            { campo: 'telefono', vale: true },
            { campo: 'tipo', vale: 'motivi' },
            { campo: 'tipo', vale: 'costo' },
            { campo: 'tipo', vale: 'tappe' },
            { campo: 'tipo', vale: 'righe' },
          ],
        }),
        percorso,
      ],
    },
  ],
} satisfies Record<string, Parte[]>;

const nome = riga('nome', 'Nome');
const foto = immagine('foto', 'Foto');
const altraFoto = (etichetta: string, campo = 'foto') => immagine(campo, etichetta, { aiuto: 'Senza foto si vede il colore del cliente.' });

export const partiEsempi: Record<keyof Esempi, Parte[]> = {
  nuovo: [
    {
      titolo: 'In alto',
      pagina: 'nuovo/',
      campi: [
        testo('fascia', 'Fascia con la novità'),
        riga('menuServizi', 'Menu, prima voce'),
        riga('menuAzienda', 'Menu, seconda voce'),
        riga('menuEventi', 'Menu, terza voce'),
        riga('menuContatti', 'Menu, quarta voce'),
        riga('contattaci', 'Pulsante'),
      ],
    },
    {
      titolo: 'Apertura',
      pagina: 'nuovo/',
      campi: [riga('titolo', 'Titolo', { grande: true }), riga('testo', 'Testo'), riga('pulsante', 'Pulsante'), altraFoto('Foto di sfondo')],
    },
    {
      titolo: 'Foto dell’azienda',
      pagina: 'nuovo/',
      mira: '.nuovo-porte',
      campi: [
        riga('porteTitolo', 'Titolo sopra i visitatori', { aiuto: 'I visitatori si cambiano nella slide con i pulsanti da premere.' }),
        riga('galleriaTitolo', 'Titolo sopra le foto'),
        elenco('galleria', 'Foto', 'foto', [nome, foto], { massimo: 8 }),
      ],
    },
    {
      titolo: 'Recensioni',
      pagina: 'nuovo/',
      mira: '.nuovo-recensioni',
      campi: [
        riga('voto', 'Voto'),
        elenco('recensioni', 'Recensioni', 'recensione', [riga('testo', 'Testo'), riga('autore', 'Autore')], { massimo: 6 }),
        riga('assistente', 'Pulsante dell’assistente'),
      ],
    },
    {
      titolo: 'Pagina di un visitatore',
      pagina: 'percorso/?n=1',
      campi: [
        riga('percorsoTesto', 'Testo'),
        riga('percorsoPulsante', 'Pulsante'),
        altraFoto('Foto di sfondo', 'percorsoFoto'),
        riga('percorsoTitolo', 'Titolo'),
        elenco('percorsoVoci', 'Riquadri', 'riquadro', [riga('titolo', 'Titolo'), riga('testo', 'Testo')], { massimo: 6 }),
      ],
    },
    {
      titolo: 'Eventi',
      pagina: 'eventi/',
      campi: [riga('eventiTitolo', 'Titolo'), elenco('eventi', 'Eventi', 'evento', [riga('giorno', 'Giorno, da 1 a 28'), nome], { massimo: 28 })],
    },
    {
      titolo: 'Contatti',
      pagina: 'contatti/',
      campi: [
        riga('contattiTitolo', 'Titolo'),
        riga('indirizzo', 'Indirizzo'),
        riga('telefono', 'Telefono'),
        riga('email', 'Email'),
        riga('stato', 'Scritta sopra gli orari'),
        elenco('orari', 'Orari', 'riga', [riga('giorni', 'Giorni'), riga('ore', 'Ore')], { massimo: 7 }),
      ],
    },
    {
      titolo: 'Modalità revisione',
      pagina: 'nuovo/?revisione',
      campi: [
        riga('revisioneTitolo', 'Titolo'),
        riga('revisioneSezione', 'Sezione'),
        riga('revisioneTesto', 'Campo del testo'),
        riga('revisioneFoto', 'Campo della foto'),
        riga('revisionePulsante', 'Pulsante'),
      ],
    },
  ],
  oggi: [
    { titolo: 'Menu', pagina: 'vecchio/', campi: [elenco('menu', 'Voci', 'voce', [nome])] },
    {
      titolo: 'Testo',
      pagina: 'vecchio/',
      campi: [riga('titolo', 'Titolo', { grande: true }), testo('testo', 'Testo'), altraFoto('Foto di sfondo', 'sfondo')],
    },
    {
      titolo: 'Foto e partner',
      pagina: 'vecchio/',
      mira: '.vecchio-foto',
      campi: [
        elenco('foto', 'Foto', 'foto', [foto], { massimo: 6 }),
        elenco('partner', 'Partner', 'partner', [nome, immagine('foto', 'Logo')], { massimo: 8 }),
        riga('piede', 'Riga in fondo'),
      ],
    },
    { titolo: 'Pagina in errore', pagina: 'errore/', campi: [riga('errore', 'Testo sotto 404')] },
  ],
  concorrenti: [
    {
      titolo: 'I siti dei concorrenti',
      pagina: 'concorrente/?stile=semplice',
      campi: [
        elenco('menu', 'Voci del menu', 'voce', [nome]),
        riga('titolo', 'Titolo', {
          grande: true,
          aiuto: 'Uguale in tutti e cinque. Per un concorrente vero, nella sua slide scegli «Un’immagine» e carica lo screenshot.',
        }),
        riga('sottotitolo', 'Sottotitolo'),
        elenco('blocchi', 'Riquadri', 'riquadro', [nome, foto], { massimo: 9 }),
        riga('testo', 'Testo dei riquadri'),
      ],
    },
  ],
  ricerca: [
    {
      titolo: 'Google',
      pagina: 'assistente/?n=0',
      campi: [
        riga('domanda', 'Che cosa si cerca', { grande: true }),
        riga('google', 'Nome'),
        elenco('risultati', 'Risultati con il nuovo sito', 'risultato', [nome], { massimo: 8 }),
        elenco('risultatiOggi', 'Risultati senza il sito', 'risultato', [nome], { massimo: 8 }),
        riga('nota', 'Riga in fondo'),
      ],
    },
    {
      titolo: 'Assistenti AI',
      pagina: 'assistente/?n=1',
      campi: [
        elenco(
          'assistenti',
          'Assistenti',
          'assistente',
          [
            nome,
            testo('risposta', 'Risposta con il nuovo sito', { aiuto: 'Incolla qui la risposta vera. Vuota, si vede un segnaposto.' }),
            testo('oggi', 'Risposta senza il sito'),
          ],
          { fisso: true },
        ),
      ],
    },
  ],
  mappa: [
    {
      titolo: 'Nel nuovo sito',
      pagina: 'mappa/?sito=nuovo',
      campi: [
        elenco('pagine', 'Pagine', 'pagina', [riga('indirizzo', 'Indirizzo')]),
        riga('esiste', 'Scritta in alto', { aiuto: 'Il numero delle pagine si scrive da solo.' }),
      ],
    },
    { titolo: 'Oggi', pagina: 'mappa/?sito=oggi', campi: [riga('manca', 'Scritta in alto'), riga('spiegazione', 'Spiegazione')] },
  ],
  dashboard: [
    {
      titolo: 'Eventi',
      pagina: 'dashboard/',
      campi: [riga('eventiTitolo', 'Nome'), riga('eventiPulsante', 'Pulsante'), elenco('eventi', 'Voci', 'voce', [nome, foto])],
    },
    {
      titolo: 'Documenti',
      pagina: 'dashboard/?sezione=documenti',
      campi: [riga('documentiTitolo', 'Nome'), riga('documentiPulsante', 'Pulsante'), elenco('documenti', 'Voci', 'voce', [nome, foto])],
    },
    {
      titolo: 'Squadra',
      pagina: 'dashboard/?sezione=squadra',
      campi: [riga('squadraTitolo', 'Nome'), riga('squadraPulsante', 'Pulsante'), elenco('squadra', 'Voci', 'voce', [nome, foto])],
    },
    {
      titolo: 'Domande',
      pagina: 'dashboard/?sezione=domande',
      campi: [
        riga('domandeTitolo', 'Nome'),
        riga('graficoTitolo', 'Titolo del grafico'),
        elenco('grafico', 'Colonne', 'colonna', [riga('giorno', 'Giorno'), riga('valore', 'Altezza, da 0 a 100')], { massimo: 12 }),
      ],
    },
  ],
};

export const nomiEsempi: Record<keyof Esempi, string> = {
  nuovo: 'Il nuovo sito',
  oggi: 'Il sito di oggi',
  concorrenti: 'I concorrenti',
  ricerca: 'Google e assistenti AI',
  mappa: 'La mappa del sito',
  dashboard: 'La dashboard',
};

export class Errore extends Error {}

export const PESO_MASSIMO = 40 * 1024 * 1024;
const MASSIMO = 40;
const LUNGO = 5000;
const FILE = /^(?:[\w-]+|\/presentazione\/file\/[\w-]+\.(webp|pdf))$/;
const ZONA = /^\d{1,3}(\.\d+)?(,\d{1,3}(\.\d+)?){3}$/;

export const eFile = (nome: string) => FILE.test(nome);
export const eZona = (zona: string) => ZONA.test(zona);
export const attivo = (campo: Pick<Base, 'se'>, dati: Dati) => !campo.se || campo.se.some(({ campo: altro, vale }) => dati[altro] === vale);

const soloTesto = (html: string) => html.replace(/<[^>]*>/g, '').trim();

export function pulisciHtml(html: string) {
  const pulito = html
    .replace(/<(script|style|template|iframe)[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<(\/?)b(?=[\s>])[^>]*>/gi, '<$1strong>')
    .replace(/<\/(?:p|div|li|h\d)>(?=\s*\S)/gi, '<br>')
    .replace(/<(\/?)(strong|br)\b[^>]*>/gi, (_, chiusa: string, tag: string) => `<${chiusa}${tag.toLowerCase()}>`)
    .replace(/<(?!\/?strong>|br>)\/?[a-z!][^>]*>?/gi, '')
    .replace(/<(?!\/?strong>|br>)/g, '&lt;')
    .replace(/&nbsp;/g, ' ')
    .replace(/^(\s|<br>)+|(\s|<br>)+$/g, '');
  return soloTesto(pulito) ? pulito : '';
}

function valore(campo: Campo, v: unknown): Valore {
  if (campo.tipo === 'spunta') return v === true;
  if (campo.tipo === 'elenco') {
    const voci = (Array.isArray(v) ? v : []).slice(0, campo.massimo ?? MASSIMO).map((x) => pulisci(campo.campi, x));
    if (campo.fisso || campo.campi.every((c) => c.tipo === 'immagine')) return voci;
    return voci.filter((voce) => campo.campi.some((c) => c.tipo !== 'scelta' && voce[c.nome] && voce[c.nome] !== true));
  }
  const s = typeof v === 'string' ? v.trim().slice(0, LUNGO) : '';
  switch (campo.tipo) {
    case 'testo':
      return pulisciHtml(s);
    case 'colore':
      return /^#[\da-f]{6}$/i.test(s) ? s : '#1c5d99';
    case 'scelta':
      return campo.opzioni.some(([o]) => o === s) ? s : campo.opzioni[0][0];
    case 'vista':
      return eVista(s) ? s : '';
    case 'icona':
      return iconeSlide.includes(s as NomeIcona) ? s : '';
    case 'immagine':
      return eFile(s) ? s : '';
    case 'zona':
      return eZona(s) ? s : '';
    case 'indirizzo':
      return URL.canParse(s) && /^https?:$/.test(new URL(s).protocol) ? s : '';
    default:
      return s.replace(/\s+/g, ' ');
  }
}

export function pulisci(campi: Campo[], dati: unknown): Dati {
  const d = (dati && typeof dati === 'object' ? dati : {}) as Record<string, unknown>;
  return Object.fromEntries(campi.map((c) => [c.nome, valore(c, d[c.nome])]));
}

export function controlla(campi: Campo[], dati: Dati) {
  for (const campo of campi) {
    if (!attivo(campo, dati)) continue;
    const v = dati[campo.nome];
    if (campo.serve && (Array.isArray(v) ? !v.length : !v)) throw new Errore(`Manca «${campo.etichetta}».`);
    if (campo.tipo === 'elenco') (v as Dati[]).forEach((voce) => controlla(campo.campi, voce));
  }
}
