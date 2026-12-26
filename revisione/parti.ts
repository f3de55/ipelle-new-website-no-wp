export interface Parte {
  nome: string;
  elementi: HTMLElement[];
  zone: HTMLElement[];
}

const VOCE = ':is(article, details, li, a):has(h2, h3, img, svg)';

const trova = (elementi: HTMLElement[], selettore: string) =>
  elementi.flatMap((e) => [...(e.matches(selettore) ? [e] : []), ...e.querySelectorAll<HTMLElement>(selettore)]);
const scritto = (e?: Element | null) => e?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

function vociDi(elementi: HTMLElement[]) {
  const voci = trova(elementi, VOCE).filter((voce, _, tutte) => !tutte.some((altra) => altra !== voce && altra.contains(voce)));
  return voci.length > 1 || voci[0]?.matches(':not(a)') ? voci : [];
}

function nomeDi(elementi: HTMLElement[]) {
  const voci = vociDi(elementi);
  const inizio = trova(elementi, 'h1, h2, p').find((e) => scritto(e) && !voci.some((voce) => voce.contains(e)));
  if (inizio?.matches('h1, h2')) return scritto(inizio);
  if (trova(voci, 'details').length) return 'Domande frequenti';
  if (trova(voci, 'a[href^="tel:"], a[href^="mailto:"]').length) return 'Telefono ed email';
  if (trova(voci, 'a').length) return `Card ${scritto(document.querySelectorAll('.briciole > :not([aria-hidden])')[1]).toLowerCase()}`;
  if (voci.length) return trova(voci, 'h2, h3').map(scritto).join(', ');
  if (trova(elementi, 'blockquote').length) return 'Citazione';
  return trova(elementi, 'img').length ? 'Testo e foto' : 'Testo della pagina';
}

function blocchi(sezione: HTMLElement) {
  const gruppi: HTMLElement[][] = [[]];
  let pieno = false;
  let completo = false;
  for (const elemento of sezione.querySelectorAll<HTMLElement>(':scope > :not(div.contenitore), :scope > div.contenitore > *')) {
    const separatore = elemento.matches('hr');
    const contenuto = elemento.matches('div.contenitore > *') && trova([elemento], 'h2, h3, p, img, a').length > 0;
    if (pieno && (separatore || (contenuto && (completo || elemento.matches('h2, figure'))))) {
      gruppi.push([]);
      pieno = completo = false;
    }
    gruppi.at(-1)!.push(elemento);
    pieno ||= contenuto;
    completo ||= contenuto && vociDi([elemento]).length > 0;
  }
  return gruppi.length > 1 ? gruppi : [[sezione]];
}

const visibili = (selettore: string) => [...document.querySelectorAll<HTMLElement>(selettore)].filter((e) => e.checkVisibility());

export function leggiParti(): Parte[] {
  const menu = visibili('.contatti-rapidi, .testata');
  const piede = visibili('.piede');
  const centro = visibili('main .sezione').flatMap((sezione) => blocchi(sezione).map((elementi) => ({ elementi, zone: [sezione] })));
  return [
    { nome: 'Menu di navigazione', elementi: menu, zone: menu },
    ...centro.map((parte, i) => ({ ...parte, nome: `${i + 1}. ${nomeDi(parte.elementi)}` })),
    { nome: 'Piè di pagina', elementi: piede, zone: piede },
    { nome: 'Una parte nuova', elementi: [], zone: [] },
    { nome: 'Tutta la pagina', elementi: [], zone: [] },
  ];
}
