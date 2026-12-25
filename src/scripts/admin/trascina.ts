import { actions } from 'astro:actions';
import { avvisa, spiegaErrore } from './avvisi';

const SOGLIA = 6;
const BORDO = 80;
const ATTESA = 400;
const fermo = matchMedia('(prefers-reduced-motion: reduce)');

const vociDi = (elenco: Element) => [...elenco.children] as HTMLElement[];
const nomeDi = (voce: HTMLElement) => voce.querySelector('h2')!.textContent!.trim();

function anima(elenco: Element, cambia: () => void, esclusa?: HTMLElement) {
  const prima = new Map(vociDi(elenco).map((v) => [v, v.getBoundingClientRect()]));
  cambia();
  if (fermo.matches) return;
  for (const [voce, da] of prima) {
    const a = voce.getBoundingClientRect();
    const [x, y] = [da.left - a.left, da.top - a.top];
    if (voce !== esclusa && (x || y))
      voce.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
  }
}

function aggiornaPosti(elenco: HTMLElement) {
  const voci = vociDi(elenco);
  const da = Number(elenco.dataset.da);
  voci.forEach((voce, i) => {
    voce.querySelector('[data-numero]')!.textContent = String(da + i).padStart(2, '0');
    const modulo = voce.querySelector<HTMLFormElement>('[data-ordine]');
    if (!modulo) return;
    const [su, giu] = modulo.querySelectorAll('button');
    su.disabled = voci[i - 1] ? voci[i - 1].hasAttribute('data-fissa') : !elenco.hasAttribute('data-altre-prima');
    giu.disabled = i === voci.length - 1 && !elenco.hasAttribute('data-altre-dopo');
  });
}

export function preparaElenco() {
  const elenco = document.querySelector<HTMLElement>('[data-ordina]');
  if (!elenco) return;
  const voci = vociDi(elenco);
  const freccia = (voce: HTMLElement | undefined, verso: string) => voce?.querySelector<HTMLButtonElement>(`[data-ordine] [value="${verso}"]`);
  elenco.toggleAttribute('data-altre-prima', freccia(voci[0], 'su')?.disabled === false);
  elenco.toggleAttribute('data-altre-dopo', freccia(voci.at(-1), 'giu')?.disabled === false);
}

interface Foto {
  elenco: HTMLElement;
  voci: HTMLElement[];
}

let coda: Promise<unknown> = Promise.resolve();
let inAttesa = 0;
let daAggiornare = false;
let salvato: Foto | undefined;

const fotografa = (elenco: HTMLElement): Foto => ({ elenco, voci: vociDi(elenco) });

function ripristina() {
  if (!salvato) return;
  salvato.elenco.append(...salvato.voci);
  aggiornaPosti(salvato.elenco);
  salvato = undefined;
}

function salva(voce: HTMLElement, prima: Foto, aggiorna: () => boolean) {
  const { elenco } = prima;
  const voci = vociDi(elenco);
  const posto = voci.indexOf(voce);
  const richiesta = {
    collezione: elenco.dataset.ordina as 'prodotti',
    id: voce.dataset.voce!,
    dopo: voci[posto - 1]?.dataset.voce,
    prima: voci[posto + 1]?.dataset.voce,
  };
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
    avvisa(`Ordine salvato: «${nomeDi(voce)}» ora è in posizione ${Number(elenco.dataset.da) + posto}.`);
    daAggiornare ||= elenco.hasAttribute('data-per-data');
    if (inAttesa) return;
    salvato = undefined;
    if (daAggiornare && aggiorna()) daAggiornare = false;
  });
}

interface Volo {
  voce: HTMLElement;
  fantasma: HTMLElement;
  x: number;
  y: number;
  prima: Foto;
  dopo: Element | null;
}

export function ordinamento(ricarica: () => void) {
  let presa: { voce: HTMLElement; x: number; y: number; puntatore: number; dito: boolean; attesa?: number } | undefined;
  let volo: Volo | undefined;
  let punto = { x: 0, y: 0 };

  const aggiorna = () => {
    if (presa || volo) return false;
    ricarica();
    return true;
  };

  function decolla() {
    const { voce, x, y } = presa!;
    const rett = voce.getBoundingClientRect();
    const fantasma = voce.cloneNode(true) as HTMLElement;
    fantasma.removeAttribute('id');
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
    volo = { voce, fantasma, x, y, prima: fotografa(voce.parentElement!), dopo: voce.nextElementSibling };
    voce.classList.add('in-volo');
    document.documentElement.classList.add('trascino');
    requestAnimationFrame(segui);
  }

  function segui() {
    if (!volo) return;
    const { voce, fantasma, x, y } = volo;
    fantasma.style.transform = `translate(${punto.x - x}px, ${punto.y - y}px) rotate(1.5deg)`;
    if (punto.y < BORDO) scrollBy({ top: (punto.y - BORDO) / 5, behavior: 'instant' });
    else if (punto.y > innerHeight - BORDO) scrollBy({ top: (punto.y - innerHeight + BORDO) / 5, behavior: 'instant' });

    const elenco = voce.parentElement!;
    const sotto = vociDi(elenco).find((v) => {
      if (v === voce || v.hasAttribute('data-fissa') || v.getAnimations().length) return false;
      const r = v.getBoundingClientRect();
      return punto.x >= r.left && punto.x <= r.right && punto.y >= r.top && punto.y <= r.bottom;
    });
    if (sotto) {
      const dopo = voce.compareDocumentPosition(sotto) & Node.DOCUMENT_POSITION_FOLLOWING;
      anima(elenco, () => sotto[dopo ? 'after' : 'before'](voce), voce);
    }
    requestAnimationFrame(segui);
  }

  function atterra(annulla = false) {
    clearTimeout(presa?.attesa);
    presa = undefined;
    if (!volo) return;
    const { voce, fantasma, prima, dopo } = volo;
    const { elenco } = prima;
    volo = undefined;
    if (annulla) anima(elenco, () => elenco.insertBefore(voce, dopo), voce);
    document.documentElement.classList.remove('trascino');
    const a = voce.getBoundingClientRect();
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
    const ferma = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    addEventListener('click', ferma, { capture: true, once: true });
    setTimeout(() => removeEventListener('click', ferma, true));

    if (annulla || voce.nextElementSibling === dopo) return;
    aggiornaPosti(elenco);
    salva(voce, prima, aggiorna);
  }

  document.addEventListener('pointerdown', (e) => {
    const bersaglio = e.target as HTMLElement;
    const voce = bersaglio.closest<HTMLElement>('[data-ordina] > [data-presa]');
    if (volo || e.button !== 0 || !voce || bersaglio.closest('form')) return;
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
    if (!presa.dito) return decolla();
    clearTimeout(presa.attesa);
    presa = undefined;
  });
  addEventListener('pointerup', () => atterra());
  addEventListener('pointercancel', () => atterra(true));
  addEventListener('touchmove', (e) => volo && e.preventDefault(), { passive: false });
  addEventListener('contextmenu', (e) => presa?.dito && e.preventDefault());
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !volo) return;
    e.preventDefault();
    atterra(true);
  });
  document.addEventListener('dragstart', (e) => (e.target as HTMLElement).closest?.('[data-ordina]') && e.preventDefault());

  document.addEventListener('submit', (e) => {
    const modulo = e.target as HTMLFormElement;
    if (!modulo.matches('[data-ordine]')) return;
    const freccia = (e as SubmitEvent).submitter as HTMLButtonElement;
    const voce = modulo.closest<HTMLElement>('[data-voce]')!;
    const elenco = voce.parentElement!;
    const su = freccia.value === 'su';
    const vicina = su ? voce.previousElementSibling : voce.nextElementSibling;
    if (!vicina) return;
    e.preventDefault();
    const prima = fotografa(elenco);
    anima(elenco, () => vicina[su ? 'before' : 'after'](voce));
    aggiornaPosti(elenco);
    (freccia.disabled ? modulo.querySelector<HTMLButtonElement>('button:not(:disabled)') : freccia)?.focus({ preventScroll: true });
    voce.scrollIntoView({ block: 'nearest' });
    salva(voce, prima, aggiorna);
  });
}
