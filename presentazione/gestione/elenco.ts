import { avvisaErrore, centra, chiedi, programma, tutti, uno } from './pagina';

const TIENI = new Set(['open', 'data-pronta', 'style']);

type ConSposta = Element & { moveBefore?: (nodo: Node, prima: Node | null) => void };

const idDi = (nodo: Node | null) => (nodo instanceof Element ? nodo.getAttribute('id') : null);

function allinea(vecchio: ConSposta, nuovo: Element) {
  for (const { name } of [...vecchio.attributes]) if (!nuovo.hasAttribute(name) && !TIENI.has(name)) vecchio.removeAttribute(name);
  for (const { name, value } of nuovo.attributes) if (!TIENI.has(name) && vecchio.getAttribute(name) !== value) vecchio.setAttribute(name, value);
  const conId = new Map([...vecchio.children].map((v) => [idDi(v), v]));
  let i = 0;
  for (const n of [...nuovo.childNodes]) {
    const posto = vecchio.childNodes[i++] ?? null;
    const chiave = idDi(n);
    const suo = chiave ? conId.get(chiave) : posto && !idDi(posto) && posto.nodeName === n.nodeName && posto;
    if (!suo) vecchio.insertBefore(n, posto);
    else {
      if (suo !== posto) (vecchio.moveBefore ?? vecchio.insertBefore).call(vecchio, suo, posto);
      if (suo instanceof Element) allinea(suo, n as Element);
      else if (suo.nodeValue !== n.nodeValue) suo.nodeValue = n.nodeValue;
    }
  }
  while (vecchio.childNodes.length > i) vecchio.lastChild!.remove();
}

function prepara() {
  for (const f of tutti<HTMLIFrameElement>('.mod-miniatura iframe:not([data-pronta])')) {
    const pronta = () => {
      const pagina = f.contentDocument;
      if (!pagina || pagina.URL === 'about:blank' || !pagina.body) return;
      f.dataset.pronta = '';
      if (!f.dataset.mira) return;
      const stile = pagina.createElement('style');
      stile.textContent = `${f.dataset.mira} { outline: 10px solid #d9ca27; outline-offset: 6px; }`;
      pagina.head.append(stile);
      centra(f.dataset.mira, pagina);
    };
    f.addEventListener('load', pronta);
    if (f.contentDocument?.readyState === 'complete') pronta();
  }
}

let occupata = false;

async function manda(dati: FormData, url = location.href) {
  if (occupata) return;
  occupata = true;
  try {
    const risposta = await chiedi(url, dati);
    if (!risposta.ok) throw new Error('Qualcosa non ha funzionato: riprova tra poco.');
    const pagina = new DOMParser().parseFromString(await risposta.text(), 'text/html');
    const attivo = document.activeElement?.closest('form') as HTMLFormElement | null;
    for (const parte of ['[data-elenco]', '[data-avviso]']) allinea(uno(parte), uno(parte, pagina));
    prepara();
    programma();
    const { hash } = new URL(risposta.url);
    const voce = hash && document.getElementById(hash.slice(1));
    if (voce) {
      voce.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      voce.animate({ boxShadow: ['0 0 0 5px #d9ca27', '0 0 0 5px transparent'] }, 1200);
      if (attivo && document.activeElement === document.body) uno('button:not(:disabled)', voce)?.focus({ preventScroll: true });
    }
  } catch (e) {
    avvisaErrore((e as Error).message);
  }
  occupata = false;
}

document.addEventListener('submit', (e) => {
  const modulo = e.target as HTMLFormElement;
  if (!modulo.matches('[data-azione]')) return;
  e.preventDefault();
  void manda(new FormData(modulo, e.submitter), modulo.action);
});

let presa: HTMLElement | undefined;

const bersaglio = (e: DragEvent) => {
  const griglia = (e.target as Element).closest?.<HTMLElement>('[data-griglia]');
  if (!presa || !griglia) return;
  const dopo = tutti('[data-slide]', griglia).find((s) => {
    const r = s.getBoundingClientRect();
    return e.clientY < r.top || (e.clientY < r.bottom && e.clientX < r.left + r.width / 2);
  });
  return { griglia, dopo };
};
const segna = (el?: Element) => {
  tutti('[data-qui]').forEach((s) => s.removeAttribute('data-qui'));
  el?.setAttribute('data-qui', '');
};

document.addEventListener('dragstart', (e) => {
  presa = (e.target as Element).closest?.<HTMLElement>('[data-slide]') ?? undefined;
  if (presa) e.dataTransfer!.effectAllowed = 'move';
  presa?.setAttribute('data-presa', '');
});
document.addEventListener('dragover', (e) => {
  const dove = bersaglio(e);
  if (dove) e.preventDefault();
  segna(dove && (dove.dopo ?? uno('.mod-nuova', dove.griglia)));
});
document.addEventListener('dragend', () => {
  presa?.removeAttribute('data-presa');
  presa = undefined;
  segna();
});
document.addEventListener('drop', (e) => {
  const dove = bersaglio(e);
  if (!dove || dove.dopo === presa) return;
  e.preventDefault();
  const dati = new FormData();
  const { slide = '' } = presa!.dataset;
  for (const [nome, valore] of Object.entries({ azione: 'porta', id: slide, dentro: dove.griglia.dataset.griglia!, prima: dove.dopo?.dataset.slide ?? '' }))
    dati.set(nome, valore);
  void manda(dati);
});

addEventListener('hashchange', () => {
  const capitolo = document.getElementById(location.hash.slice(1));
  if (capitolo instanceof HTMLDetailsElement) capitolo.open = true;
});

prepara();
