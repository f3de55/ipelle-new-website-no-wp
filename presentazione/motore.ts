import type { Schermo } from './passi';

const PC = 1280;
const TELEFONO = { larghezza: 390, altezza: 756, sopra: 75, sotto: 16, lati: 20 };
const ETICHETTA = 60;
const ARIA = 24;
const BORDO = 8;
const PRONTE = 4;
const ATTESA = 10000;

const uno = <T extends Element = HTMLElement>(selettore: string, dentro: ParentNode = document) => dentro.querySelector<T>(selettore)!;
const tutti = <T extends Element = HTMLElement>(selettore: string, dentro: ParentNode = document) => [...dentro.querySelectorAll<T>(selettore)];

const pres = uno('[data-pres]');
const scena = uno('[data-scena]');
const schermi = uno('[data-schermi]');
const schede = uno('[data-schede]');
const comandi = uno('[data-comandi]');
const riapri = uno<HTMLButtonElement>('[data-riapri-nota]');
const documento = uno<HTMLDialogElement>('[data-documento]');
const passi = tutti('[data-passo]').sort((a, b) => Number(a.dataset.passo) - Number(b.dataset.passo));
const compatta = matchMedia('(max-width: 1200px), (max-height: 700px)');
const viste = tutti('[data-schermo]').map(creaVista);
let attuale = -1;

function creaVista(el: HTMLElement) {
  const vista = uno('[data-vista]', el);
  const pagina = uno('[data-pagina]', el);
  const faro = uno('[data-faro]', el);
  const cornici = new Map<string, HTMLIFrameElement>();
  let dati: Schermo | undefined;
  let cornice: HTMLIFrameElement | undefined;
  let bersagli: Element[] = [];
  let quanti = 1;
  let scala = 1;
  let altezza = 0;
  let scadenza = 0;

  function carica(s: Schermo) {
    const chiave = `${s.telefono ? 'telefono' : 'pc'} ${s.url}`;
    const pronta = cornici.get(chiave);
    if (pronta) {
      cornici.delete(chiave);
      cornici.set(chiave, pronta);
      if ('toccata' in pronta.dataset) {
        delete pronta.dataset.toccata;
        delete pronta.dataset.pronta;
        pronta.src = s.url;
      }
      return pronta;
    }
    const nuova = document.createElement('iframe');
    nuova.title = `${s.nome}, dal vivo`;
    nuova.src = s.url;
    nuova.addEventListener('load', async () => {
      const doc = nuova.contentDocument;
      if (doc?.URL === 'about:blank') return;
      if (doc) {
        ascolta(doc, nuova, !!s.telefono);
        await doc.fonts.ready;
      }
      nuova.dataset.pronta = '';
      if (nuova === cornice) mostra();
    });
    pagina.prepend(nuova);
    cornici.set(chiave, nuova);
    for (const [vecchia, f] of cornici) {
      if (cornici.size <= PRONTE) break;
      if (f === cornice || f === nuova) continue;
      f.remove();
      cornici.delete(vecchia);
    }
    return nuova;
  }

  function ascolta(doc: Document, sua: HTMLIFrameElement, telefono: boolean) {
    for (const gesto of ['wheel', 'touchmove', 'pointerdown']) doc.addEventListener(gesto, () => sua === cornice && tocca(), { passive: true });
    doc.addEventListener('keydown', tasto);
    new ResizeObserver(() => sua === cornice && illumina()).observe(doc.documentElement);
    if (telefono) comeTelefono(doc);
  }

  function misura() {
    const { clientWidth: w, clientHeight: h } = vista;
    if (!dati || !w || !h) return;
    let larghezza = TELEFONO.larghezza;
    let x = 0;
    let y = 0;
    if (dati.telefono) {
      const { sopra, sotto, lati } = TELEFONO;
      const nome = quanti > 1 ? ETICHETTA : 0;
      const spazio = compatta.matches ? h : Math.min(h, comandi.getBoundingClientRect().top - vista.getBoundingClientRect().top);
      altezza = TELEFONO.altezza;
      scala = Math.min((w - ARIA) / (larghezza + lati * 2), (spazio - ARIA - nome) / (altezza + sopra + sotto));
      x = (w - larghezza * scala) / 2;
      y = (spazio - nome - (altezza + sopra + sotto) * scala) / 2 + nome + sopra * scala;
    } else {
      larghezza = quanti > 1 || compatta.matches ? w : Math.max(w, PC);
      scala = w / larghezza;
      altezza = h / scala;
    }
    for (const [nome, valore] of Object.entries({ w: `${larghezza}px`, h: `${altezza}px`, s: scala, x: `${x}px`, y: `${y}px` }))
      el.style.setProperty(`--${nome}`, String(valore));
    illumina();
  }

  function illumina() {
    const doc = cornice?.contentDocument;
    if (faro.hidden || !doc?.defaultView || !bersagli.length) return;
    const area = vista.getBoundingClientRect();
    const barra = comandi.getBoundingClientRect();
    const intero = altezza - BORDO;
    const fondo = compatta.matches ? intero : Math.min(intero, (barra.top - area.top) / scala - BORDO);
    const testa = Math.max(
      0,
      ...tutti('header', doc)
        .filter((t) => ['fixed', 'sticky'].includes(getComputedStyle(t).position) && !bersagli.some((b) => t.contains(b)))
        .map((t) => t.offsetHeight),
    );
    const nota = compatta.matches || quanti > 1 || dati?.telefono ? 0 : (passi[attuale].offsetHeight + ARIA) / scala;
    doc.body.style.paddingBottom = `${altezza - fondo}px`;
    let r = unione(bersagli);
    doc.defaultView.scrollBy({ top: r.top - testa - Math.max(ARIA, (fondo - testa - r.height - nota) / 2), behavior: 'instant' });
    r = unione(bersagli);
    const libero = area.left + r.left * scala > barra.right || area.left + r.right * scala < barra.left;
    const sinistra = Math.max(BORDO, r.left - BORDO);
    const alto = Math.max(BORDO, r.top - BORDO);
    faro.style.translate = `${sinistra}px ${alto}px`;
    faro.style.width = `${Math.min(pagina.clientWidth - BORDO, r.right + BORDO) - sinistra}px`;
    faro.style.height = `${Math.min(libero ? intero : fondo, r.bottom + BORDO) - alto}px`;
    colloca();
  }

  function mostra() {
    clearTimeout(scadenza);
    const doc = cornice?.contentDocument;
    bersagli = dati?.evidenzia && doc ? tutti(dati.evidenzia, doc).filter((b) => b.getClientRects().length) : [];
    faro.hidden = !bersagli.length;
    delete el.dataset.carica;
    illumina();
    colloca();
  }

  new ResizeObserver(misura).observe(vista);

  return {
    el,
    faro,
    carica,
    apri(s: Schermo, n = quanti) {
      dati = s;
      quanti = n;
      el.hidden = false;
      el.dataset.carica = '';
      el.toggleAttribute('data-telefono', !!s.telefono);
      el.toggleAttribute('data-nuovo', !!s.nuovo);
      uno('[data-nome]', el).textContent = s.nome;
      faro.hidden = true;
      bersagli = [];
      cornice?.removeAttribute('data-attiva');
      cornice = carica(s);
      cornice.dataset.attiva = '';
      misura();
      clearTimeout(scadenza);
      if ('pronta' in cornice.dataset) mostra();
      else scadenza = window.setTimeout(mostra, ATTESA);
    },
    tocca() {
      if (cornice) cornice.dataset.toccata = '';
      faro.hidden = true;
    },
    scorri(top: number) {
      cornice?.contentWindow?.scrollBy({ top });
    },
    possiede: (f: Element | null) => f === cornice,
  };
}

function unione(elementi: Element[]) {
  const r = elementi.map((e) => e.getBoundingClientRect());
  const left = Math.min(...r.map((x) => x.left));
  const top = Math.min(...r.map((x) => x.top));
  return new DOMRect(left, top, Math.max(...r.map((x) => x.right)) - left, Math.max(...r.map((x) => x.bottom)) - top);
}

function comeTelefono(doc: Document) {
  const stile = doc.createElement('style');
  stile.textContent = 'html{scrollbar-width:none}*{cursor:grab!important;user-select:none}';
  doc.head.append(stile);
  let da = 0;
  let mosso = false;
  doc.addEventListener('mousedown', (e) => {
    da = e.clientY;
    mosso = false;
  });
  doc.addEventListener('mousemove', (e) => {
    if (!(e.buttons & 1) || (!mosso && Math.abs(e.clientY - da) < 6)) return;
    mosso = true;
    doc.defaultView?.scrollBy({ top: da - e.clientY, behavior: 'instant' });
    da = e.clientY;
  });
  doc.addEventListener('click', (e) => mosso && (e.preventDefault(), e.stopPropagation()), true);
}

function colloca() {
  const nota = passi[attuale];
  if (nota?.dataset.modo !== 'schermi') return;
  const aperte = viste.filter((v) => !v.el.hidden);
  const attesa = aperte.some((v) => 'carica' in v.el.dataset);
  nota.toggleAttribute('data-attesa', attesa);
  if (attesa || compatta.matches) return;
  const p = pres.getBoundingClientRect();
  const n = nota.getBoundingClientRect();
  const fine = comandi.getBoundingClientRect().top - ARIA;
  const [prima] = aperte;
  const sola = aperte.length === 1;
  const luce = sola && ('telefono' in prima.el.dataset ? uno('[data-pagina]', prima.el) : !prima.faro.hidden && prima.faro);
  let x = sola ? p.width - n.width - ARIA : (p.width - n.width) / 2;
  let y = fine - n.height;
  if (luce) {
    const r = luce.getBoundingClientRect();
    const entro = (v: number, max: number) => Math.max(ARIA, Math.min(max, v));
    const centro = entro(r.left + (r.width - n.width) / 2, p.width - n.width - ARIA);
    const fianco = entro(r.top, fine - n.height);
    const posti = [
      [centro, r.bottom + ARIA],
      [centro, r.top - ARIA - n.height],
      [r.right + ARIA, fianco],
      [r.left - ARIA - n.width, fianco],
    ];
    [x, y] = posti.find(([a, b]) => a >= ARIA && b >= ARIA && a + n.width <= p.width - ARIA && b + n.height <= fine) ?? [x, y];
  }
  nota.style.translate = `${Math.round(x)}px ${Math.round(y)}px`;
}

function chiudiNota() {
  const nota = passi[attuale];
  if (nota.dataset.modo !== 'schermi' || 'muta' in nota.dataset) return;
  nota.hidden = true;
  riapri.hidden = false;
}

function tocca() {
  viste.forEach((v) => !v.el.hidden && v.tocca());
  if (!compatta.matches) chiudiNota();
}

function scegliScheda(n: number) {
  viste.forEach((v, i) => v.el.toggleAttribute('data-scelto', i === n));
  tutti('button', schede).forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
}

function prepara(n: number) {
  const passo = passi[n];
  if (!passo) return;
  tutti<HTMLImageElement>('img', passo).forEach((i) => (i.loading = 'eager'));
  tutti<HTMLImageElement>('[data-fondale]').forEach((f) => f.dataset.fondale === passo.dataset.sfondo && (f.loading = 'eager'));
  datiDi(passo).forEach((s, i) => viste[i].carica(s));
}

const datiDi = (passo?: HTMLElement): Schermo[] => JSON.parse(passo?.dataset.dati ?? '[]');

function vai(n: number) {
  if (n < 0 || n >= passi.length || n === attuale) return;
  attuale = n;
  const passo = passi[n];
  const dati = datiDi(passo);
  pres.dataset.modo = passo.dataset.modo;
  passi.forEach((p) => (p.hidden = p !== passo || 'muta' in p.dataset));
  tutti('[data-fondale]').forEach((f) => (f.hidden = f.dataset.fondale !== passo.dataset.sfondo));
  uno('[data-numero]').textContent = String(n);
  uno('[data-titolo]').textContent = uno('h2', passo).innerText;
  uno<HTMLButtonElement>('[data-verso="-1"]').disabled = n === 0;
  uno<HTMLButtonElement>('[data-verso="1"]').disabled = n === passi.length - 1;
  history.replaceState(null, '', n ? `#passo-${n}` : location.pathname + location.search);
  riapri.hidden = true;
  riapri.textContent = passo.dataset.riapri ?? '';
  tutti('[data-url]', passo).forEach((b, i) => b.setAttribute('aria-pressed', String(i === 0)));

  scena.hidden = !dati.length;
  schermi.dataset.quanti = String(dati.length);
  schermi.toggleAttribute('data-telefoni', !!dati[0]?.telefono);
  schede.hidden = dati.length < 2 || !!dati[0].telefono;
  schede.replaceChildren(
    ...dati.map((s, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = s.nome;
      b.addEventListener('click', () => scegliScheda(i));
      return b;
    }),
  );
  scegliScheda(0);
  viste.forEach((v, i) => (dati[i] ? v.apri(dati[i], dati.length) : (v.el.hidden = true)));
  colloca();
  setTimeout(() => attuale === n && [n + 1, n - 1].forEach(prepara), 300);
}

function tasto(e: KeyboardEvent) {
  if (documento.open || e.altKey || e.ctrlKey || e.metaKey || (e.target as Element).closest?.('input, textarea, select')) return;
  const verso = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
  if (!verso) return;
  e.preventDefault();
  vai(attuale + verso);
}

function daIndirizzo() {
  vai(Math.min(passi.length - 1, Number(location.hash.match(/^#passo-(\d+)$/)?.[1] ?? 0)));
}

document.addEventListener('keydown', tasto);
addEventListener('hashchange', daIndirizzo);
compatta.addEventListener('change', colloca);
new ResizeObserver(colloca).observe(pres);
addEventListener('blur', () =>
  setTimeout(() => {
    const cornice = document.activeElement as HTMLIFrameElement;
    if (!viste.some((v) => v.possiede(cornice)) || cornice.contentDocument) return;
    tocca();
    pres.focus({ preventScroll: true });
  }),
);

pres.addEventListener(
  'wheel',
  (e) => {
    if (compatta.matches || !(e.target as Element).closest('.pres-nota')) return;
    tocca();
    viste[0].scorri(e.deltaY);
  },
  { passive: true },
);

pres.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('button, dialog, a[data-apri]');
  if (!b) return;
  const { verso, url, apri, chiudi } = b.dataset;
  if (verso) vai(attuale + Number(verso));
  else if (chiudi !== undefined) {
    viste.forEach((v) => (v.faro.hidden = true));
    chiudiNota();
    riapri.focus({ preventScroll: true });
  } else if (b === riapri) {
    const n = attuale;
    attuale = -1;
    vai(n);
    pres.focus({ preventScroll: true });
  } else if (url) {
    tutti('[data-url]', passi[attuale]).forEach((s) => s.setAttribute('aria-pressed', String(s === b)));
    viste[0].apri({ ...datiDi(passi[attuale])[0], url });
    chiudiNota();
  } else if (apri !== undefined) {
    const pdf = b instanceof HTMLAnchorElement;
    if (pdf && !(navigator.pdfViewerEnabled && matchMedia('(hover: hover)').matches)) return;
    e.preventDefault();
    const foglio = document.createElement(pdf ? 'iframe' : 'img');
    foglio.src = pdf ? b.href : uno<HTMLImageElement>('img', b).src;
    documento.replaceChildren(uno('button', documento), foglio);
    documento.showModal();
  } else documento.close();
});

daIndirizzo();
