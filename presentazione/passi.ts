import type { Capitolo, Contenuti, Percorso, Scelta, Slide } from './contenuti';
import { foto } from './foto';
import { vista } from './viste';

export interface Schermo {
  nome: string;
  url: string;
  evidenzia?: string;
  telefono?: boolean;
  nuovo?: boolean;
}

export interface Passo {
  id: string;
  sopra: string;
  copertina?: Pick<Capitolo, 'titolo' | 'testo' | 'foto' | 'avviso'>;
  slide?: Slide;
  schermi?: Schermo[];
  sfondo?: string;
}

export const ESEMPIO = '/presentazione/esempio/';
export const percorsoDa = (url: URL): Percorso => (url.searchParams.get('percorso') === 'nuovo' ? 'nuovo' : 'restyling');
export const visibile = (voce: Capitolo | Slide, percorso: Percorso) => !voce.percorso || voce.percorso === percorso;

const schermata = (immagine = '', zona = '') => ({
  url: `${ESEMPIO}immagine/?${new URLSearchParams({ file: immagine, ...(zona && { zona }) })}`,
  evidenzia: zona ? '.schermata-zona' : undefined,
});

export const urlScelta = ({ nome, domanda, schermata: immagine }: Scelta) =>
  immagine ? schermata(immagine).url : `${ESEMPIO}percorso/?${new URLSearchParams({ nome, domanda })}`;

function schermiDi({ titolo, schermi = [], scelte, telefono }: Slide): Schermo[] {
  return schermi.map((s, i) => {
    const comune = { nome: s.nome || titolo, telefono: telefono || undefined, nuovo: s.nuovo || undefined };
    if (!i && scelte?.length) return { ...comune, url: urlScelta(scelte[0]) };
    if (s.mostra === 'sito' && s.indirizzo) return { ...comune, url: s.indirizzo };
    if (s.mostra !== 'esempio' || !s.vista) return { ...comune, ...schermata(s.immagine, s.zona) };
    const { gruppo, pagina, evidenzia } = vista(s.vista);
    const nome = gruppo === 'Concorrente' ? `&${new URLSearchParams({ nome: comune.nome })}` : '';
    return { ...comune, url: ESEMPIO + pagina + nome, evidenzia };
  });
}

export function passoDi(slide: Slide, capitolo?: Capitolo): Passo {
  const schermi = slide.tipo === 'schermi' ? schermiDi(slide) : undefined;
  const telefoni = slide.telefono && schermi ? (schermi.length > 1 ? 'fondale-telefoni' : 'fondale-telefono') : '';
  const sfondo = schermi && !slide.telefono ? undefined : foto(slide.sfondo) || foto(telefoni || 'fondale-costo');
  return { id: slide.id, sopra: capitolo?.titolo ?? '', slide, schermi, sfondo };
}

export const copertina = ({ cliente }: Contenuti): Passo => ({
  id: 'cliente',
  sopra: cliente.etichetta,
  copertina: { titolo: '', testo: cliente.sottotitolo, foto: cliente.foto },
});

const mostrate = <T extends Capitolo | Slide>(voci: T[], percorso: Percorso) => voci.filter((v) => !v.nascosta && visibile(v, percorso));

export function copertinaDi({ capitoli }: Contenuti, capitolo: Capitolo): Passo {
  const prima = capitoli.slice(0, capitoli.indexOf(capitolo));
  const n = mostrate(prima, capitolo.percorso || 'restyling').length + 1;
  return { id: capitolo.id, sopra: `Capitolo ${n}`, copertina: capitolo };
}

export function passi(contenuti: Contenuti, percorso: Percorso): Passo[] {
  return [
    copertina(contenuti),
    ...mostrate(contenuti.capitoli, percorso).flatMap((capitolo) => [
      copertinaDi(contenuti, capitolo),
      ...mostrate(capitolo.slide, percorso).map((slide) => passoDi(slide, capitolo)),
    ]),
  ];
}
