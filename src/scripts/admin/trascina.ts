// Ordine degli elenchi: trascinamento (con il mouse subito, con il dito tenendo premuto) e frecce.
// Nella pagina: `[data-ordina]` è un elenco, `[data-voce]` una voce, `[data-presa]` la parte che si può afferrare.
import { actions } from 'astro:actions';
import { avvisa, spiegaErrore } from './avvisi';

const SOGLIA = 6;
const BORDO = 80;
/** Quanto tenere premuto il dito prima che la voce si stacchi (se si muove prima, sta scorrendo). */
const ATTESA = 400;
const fermo = matchMedia('(prefers-reduced-motion: reduce)');

const vociDi = (elenco: Element) => [...elenco.children].filter((v): v is HTMLElement => v instanceof HTMLElement && v.dataset.voce !== undefined);
const nomeDi = (voce: HTMLElement) => voce.querySelector('h2, h3')!.textContent!.trim();

/** Esegue `cambia` facendo scivolare le voci dal posto di prima a quello nuovo. */
function anima(elenchi: Set<Element>, cambia: () => void, esclusa?: HTMLElement) {
  const voci = [...elenchi].flatMap((e) => [...e.children]) as HTMLElement[];
  const prima = new Map(voci.map((v) => [v, v.getBoundingClientRect()]));
  cambia();
  if (fermo.matches) return;
  for (const [voce, da] of prima) {
    const a = voce.getBoundingClientRect();
    const [x, y] = [da.left - a.left, da.top - a.top];
    if (voce !== esclusa && (x || y))
      voce.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
  }
}

/** Numeri e frecce dopo uno spostamento: la prima voce non va più indietro, l'ultima non va più avanti (salvo altre pagine). */
function aggiornaPosti(elenco: HTMLElement) {
  const voci = vociDi(elenco);
  const da = Number(elenco.dataset.da ?? 1);
  voci.forEach((voce, i) => {
    const numero = voce.querySelector(':scope > .voce-foto [data-numero], :scope > [data-testa-categoria] [data-numero]');
    if (numero) numero.textContent = String(da + i).padStart(2, '0');
    const modulo = voce.querySelector<HTMLFormElement>('[data-ordine]');
    if (!modulo) return;
    const [su, giu] = modulo.querySelectorAll('button');
    su.disabled = i === 0 && !elenco.hasAttribute('data-altre-prima');
    giu.disabled = i === voci.length - 1 && !elenco.hasAttribute('data-altre-dopo');
  });
}

// Se l'elenco è diviso in pagine lo si capisce dalle frecce ai bordi, che il server lascia attive.
export function preparaElenchi() {
  document.querySelectorAll<HTMLElement>('[data-ordina]').forEach((elenco) => {
    const voci = vociDi(elenco);
    const freccia = (voce: HTMLElement | undefined, verso: string) => voce?.querySelector<HTMLButtonElement>(`[data-ordine] [value="${verso}"]`);
    elenco.toggleAttribute('data-altre-prima', freccia(voci[0], 'su')?.disabled === false);
    elenco.toggleAttribute('data-altre-dopo', freccia(voci.at(-1), 'giu')?.disabled === false);
  });
}

// Salvataggi in fila: ogni spostamento parte quando il precedente è arrivato. Se uno fallisce si torna all'ordine salvato.
let coda: Promise<unknown> = Promise.resolve();
let inAttesa = 0;
let daAggiornare = false;
let salvato: Map<Element, Element[]> | undefined;

const fotografa = () => new Map([...document.querySelectorAll('[data-ordina]')].map((e) => [e, [...e.children]]));

function ripristina() {
  salvato?.forEach((figli, elenco) => elenco.append(...figli));
  salvato?.forEach((_, elenco) => aggiornaPosti(elenco as HTMLElement));
  salvato = undefined;
}

function salva(voce: HTMLElement, prima: Map<Element, Element[]>, aggiorna: () => boolean) {
  const elenco = voce.parentElement as HTMLElement;
  const voci = vociDi(elenco);
  const posto = voci.indexOf(voce);
  const richiesta = {
    collezione: elenco.dataset.ordina as 'prodotti',
    id: voce.dataset.voce!,
    dopo: voci[posto - 1]?.dataset.voce,
    prima: voci[posto + 1]?.dataset.voce,
    categoria: elenco.dataset.categoria,
  };
  const cambiaElenco = !prima.get(elenco)?.includes(voce);
  salvato ??= prima;
  inAttesa++;
  coda = coda.then(async () => {
    inAttesa--;
    if (!salvato) return;
    const esito = await actions.admin.ordina(richiesta).catch(() => undefined);
    if (!esito || esito.error) {
      ripristina();
      return spiegaErrore(esito?.error);
    }
    avvisa(`Ordine salvato: «${nomeDi(voce)}» è ${posto + 1}° su ${voci.length}.`);
    daAggiornare ||= cambiaElenco;
    if (inAttesa) return;
    salvato = undefined;
    if (daAggiornare && aggiorna()) daAggiornare = false;
  });
}

interface Volo {
  voce: HTMLElement;
  fantasma: HTMLElement;
  tipo: string;
  x: number;
  y: number;
  prima: Map<Element, Element[]>;
  casa: { elenco: Element; dopo: Element | null };
}

/** `ricarica` riscrive l'elenco quando un prodotto cambia categoria (cambiano i conteggi). */
export function ordinamento(ricarica: () => void) {
  let presa: { voce: HTMLElement; x: number; y: number; puntatore: number; dito: boolean; attesa?: number } | undefined;
  let volo: Volo | undefined;
  let punto = { x: 0, y: 0 };

  // Mai mentre si sta trascinando: la voce afferrata sparirebbe.
  const aggiorna = () => {
    if (presa || volo) return false;
    ricarica();
    return true;
  };

  function decolla() {
    const { voce, x, y } = presa!;
    const tipo = (voce.parentElement as HTMLElement).dataset.ordina!;
    const testa = voce.querySelector<HTMLElement>(':scope > [data-testa-categoria]');
    const rett = (testa ?? voce).getBoundingClientRect();
    const prima = fotografa();
    if (testa) {
      // Le categorie si chiudono, così si vedono tutte; quella afferrata resta sotto il puntatore.
      document.documentElement.classList.add('ordina-categorie');
      scrollBy({ top: testa.getBoundingClientRect().top - rett.top, behavior: 'instant' });
    }
    const fantasma = (testa ?? voce).cloneNode(true) as HTMLElement;
    fantasma.removeAttribute('id');
    fantasma.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
    fantasma.inert = true;
    fantasma.classList.add('fantasma');
    Object.assign(fantasma.style, {
      left: `${rett.left}px`,
      top: `${rett.top}px`,
      width: `${rett.width}px`,
      height: `${rett.height}px`,
      viewTransitionName: 'none',
    });
    document.body.append(fantasma);
    voce.classList.add('in-volo');
    document.documentElement.classList.add('trascino');
    volo = { voce, fantasma, tipo, x, y, prima, casa: { elenco: voce.parentElement!, dopo: voce.nextElementSibling } };
    requestAnimationFrame(segui);
  }

  function segui() {
    if (!volo) return;
    const { voce, fantasma, tipo, x, y } = volo;
    fantasma.style.transform = `translate(${punto.x - x}px, ${punto.y - y}px)${tipo === 'categorie' ? '' : ' rotate(1.5deg)'}`;
    if (punto.y < BORDO) scrollBy({ top: (punto.y - BORDO) / 5, behavior: 'instant' });
    else if (punto.y > innerHeight - BORDO) scrollBy({ top: (punto.y - innerHeight + BORDO) / 5, behavior: 'instant' });

    const dentro = (e: Element) => {
      const r = e.getBoundingClientRect();
      return punto.x >= r.left && punto.x <= r.right && punto.y >= r.top && punto.y <= r.bottom;
    };
    const elenco = [...document.querySelectorAll(`[data-ordina="${tipo}"]`)].find(dentro);
    if (elenco) {
      const sotto = vociDi(elenco).find((v) => v !== voce && !v.getAnimations().length && dentro(v));
      const casa = voce.parentElement!;
      const toccati = new Set([casa, elenco]);
      if (sotto) {
        const r = sotto.getBoundingClientRect();
        const dopo = elenco === casa ? !!(voce.compareDocumentPosition(sotto) & Node.DOCUMENT_POSITION_FOLLOWING) : punto.x > r.left + r.width / 2;
        anima(toccati, () => sotto[dopo ? 'after' : 'before'](voce), voce);
      } else if (elenco !== casa && !vociDi(elenco).some(dentro)) {
        const ultima = vociDi(elenco).at(-1);
        anima(toccati, () => (ultima ? ultima.after(voce) : elenco.prepend(voce)), voce);
      }
    }
    requestAnimationFrame(segui);
  }

  function atterra(annulla = false) {
    clearTimeout(presa?.attesa);
    presa = undefined;
    if (!volo) return;
    const { voce, fantasma, casa, prima } = volo;
    volo = undefined;
    if (annulla) anima(new Set([casa.elenco, voce.parentElement!]), () => casa.elenco.insertBefore(voce, casa.dopo), voce);
    document.documentElement.classList.remove('trascino', 'ordina-categorie');
    if (fantasma.matches('[data-testa-categoria]')) voce.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    const a = (voce.querySelector(':scope > [data-testa-categoria]') ?? voce).getBoundingClientRect();
    const arrivo = fantasma.animate(
      [{}, { transform: `translate(${a.left - parseFloat(fantasma.style.left)}px, ${a.top - parseFloat(fantasma.style.top)}px)` }],
      {
        duration: fermo.matches ? 0 : 180,
        easing: 'cubic-bezier(0.2, 0, 0, 1)',
      },
    );
    arrivo.onfinish = arrivo.oncancel = () => {
      fantasma.remove();
      voce.classList.remove('in-volo');
    };
    // Il clic che chiude un trascinamento non deve aprire la voce.
    const ferma = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    addEventListener('click', ferma, { capture: true, once: true });
    setTimeout(() => removeEventListener('click', ferma, true));

    const mossa = voce.parentElement !== casa.elenco || voce.nextElementSibling !== casa.dopo;
    if (annulla || !mossa) return;
    aggiornaPosti(casa.elenco as HTMLElement);
    aggiornaPosti(voce.parentElement!);
    salva(voce, prima, aggiorna);
  }

  document.addEventListener('pointerdown', (e) => {
    const bersaglio = e.target as HTMLElement;
    if (volo || e.button !== 0 || !bersaglio.closest('[data-ordina]') || bersaglio.closest('form, .voce-comandi, .aggiungi')) return;
    const voce = bersaglio.closest<HTMLElement>('[data-voce]');
    if (!voce?.hasAttribute('data-presa') || !voce.parentElement?.hasAttribute('data-ordina')) return;
    // Una categoria si afferra dalla sua testata, non dallo spazio tra i prodotti.
    if (voce.querySelector(':scope > [data-testa-categoria]') && !bersaglio.closest('[data-testa-categoria]')) return;
    clearTimeout(presa?.attesa);
    punto = { x: e.clientX, y: e.clientY };
    presa = { voce, x: e.clientX, y: e.clientY, puntatore: e.pointerId, dito: e.pointerType !== 'mouse' };
    if (presa.dito)
      presa.attesa = window.setTimeout(() => {
        decolla();
        navigator.vibrate?.(10);
      }, ATTESA);
  });
  addEventListener('pointermove', (e) => {
    if (presa?.puntatore !== e.pointerId) return;
    punto = { x: e.clientX, y: e.clientY };
    if (volo || Math.hypot(e.clientX - presa.x, e.clientY - presa.y) <= SOGLIA) return;
    // Il dito che si muove subito sta scorrendo la pagina.
    if (!presa.dito) return decolla();
    clearTimeout(presa.attesa);
    presa = undefined;
  });
  addEventListener('pointerup', () => atterra());
  addEventListener('pointercancel', () => atterra(true));
  // Con la voce in mano il dito la sposta, invece di scorrere la pagina o aprire il menu del telefono.
  addEventListener('touchmove', (e) => volo && e.preventDefault(), { passive: false });
  addEventListener('contextmenu', (e) => presa?.dito && e.preventDefault());
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !volo) return;
    e.preventDefault();
    atterra(true);
  });
  // Il trascinamento nativo di link e immagini si metterebbe in mezzo.
  document.addEventListener('dragstart', (e) => (e.target as HTMLElement).closest?.('[data-ordina]') && e.preventDefault());

  // Frecce: la voce si sposta subito. Al bordo di una pagina dell'elenco ci pensa il server, con il modulo normale.
  document.addEventListener('submit', (e) => {
    const modulo = e.target as HTMLFormElement;
    if (!modulo.matches('[data-ordine]')) return;
    const freccia = (e as SubmitEvent).submitter as HTMLButtonElement;
    const voce = modulo.closest<HTMLElement>('[data-voce]')!;
    const elenco = voce.parentElement!;
    const voci = vociDi(elenco);
    const vicina = voci[voci.indexOf(voce) + (freccia.value === 'su' ? -1 : 1)];
    if (!vicina) return;
    e.preventDefault();
    const prima = fotografa();
    anima(new Set([elenco]), () => vicina[freccia.value === 'su' ? 'before' : 'after'](voce));
    aggiornaPosti(elenco);
    // Il cursore resta sulla freccia, così si può premere di nuovo.
    (freccia.disabled ? modulo.querySelector<HTMLButtonElement>('button:not(:disabled)') : freccia)?.focus({ preventScroll: true });
    voce.scrollIntoView({ block: 'nearest' });
    salva(voce, prima, aggiorna);
  });
}
