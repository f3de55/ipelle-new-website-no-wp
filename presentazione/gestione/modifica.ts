import { attivo, type Dati, type Valore } from '../schema';
import { avvisa, avvisaErrore, centra, chiediDati, tutti, uno } from './pagina';
import { zona } from './zona';

const BASE = '/admin/presentazione/';
const ATTESA = 350;
const CONTROLLI = 'textarea, select, input:not([type="hidden"]), [contenteditable], button';

const modulo = uno<HTMLFormElement>('[data-modulo]');
const quadro = uno('[data-quadro]');
const stato = uno('[data-stato]');
const pulsante = uno<HTMLButtonElement>('[data-salva]');
const capitolo = document.querySelector<HTMLSelectElement>('[data-capitolo]');
const { id = '', nuova, verso = '' } = modulo.dataset;
const inArrivo = new Set<Promise<void>>();
let quante = 0;
let parte = document.querySelector<HTMLElement>('[data-pagina]');
let attesa = 0;

const campoDi = (el: EventTarget | null) => (el as Element).closest<HTMLElement>('[data-campo]')!;
const valoreIn = (campo: Element) => uno<HTMLInputElement>('[data-valore]', campo);
const vociDi = (campo: Element) => [...uno('[data-voci]', campo).children] as HTMLElement[];
const campiDi = (dentro: Element) => tutti('[data-campo]', dentro).filter((c) => c.parentElement!.closest('[data-voce], [data-modulo]') === dentro);

function valoreDi(campo: HTMLElement): Valore {
  switch (campo.dataset.tipo) {
    case 'elenco':
      return vociDi(campo).map(raccogli);
    case 'scelta':
    case 'icona':
      return uno<HTMLInputElement>(':checked', campo).value;
    case 'testo':
      return valoreIn(campo).innerHTML;
    case 'spunta':
      return valoreIn(campo).checked;
    default:
      return valoreIn(campo).value;
  }
}

const raccogli = (dentro: Element): Dati => Object.fromEntries(campiDi(dentro).map((c) => [c.dataset.campo, valoreDi(c)]));
const adesso = () => ({ id, dentro: capitolo?.value ?? modulo.dataset.dentro ?? '', dati: raccogli(modulo) });

function sistema(dentro: HTMLElement) {
  const dati = raccogli(dentro);
  for (const campo of campiDi(dentro)) {
    const { se, tipo, serve } = campo.dataset;
    const valore = dati[campo.dataset.campo!];
    campo.hidden = !attivo({ se: se && JSON.parse(se) }, dati);
    campo.toggleAttribute('data-vuoto', serve !== undefined && !(Array.isArray(valore) ? valore.length : valore));
    if (tipo === 'elenco') {
      const voci = vociDi(campo);
      const aggiungi = tutti('[data-aggiungi]', campo).at(-1);
      voci.forEach(sistema);
      if (aggiungi?.dataset.massimo) aggiungi.hidden = voci.length >= Number(aggiungi.dataset.massimo);
    } else if (tipo === 'zona') {
      const immagine = campiDi(dentro).find((c) => c.dataset.campo === valoreIn(campo).dataset.di)!;
      const { src } = uno<HTMLImageElement>('img', immagine);
      campo.hidden ||= !valoreIn(immagine).value;
      if (uno<HTMLImageElement>('img', campo).src !== src) uno<HTMLImageElement>('img', campo).src = src;
    }
  }
}

let salvate = JSON.stringify(adesso());
const cambiate = () => !!nuova || JSON.stringify(adesso()) !== salvate;

function racconta(testo?: string) {
  const daSalvare = cambiate();
  stato.textContent = testo ?? (daSalvare ? 'Da salvare' : 'Tutto salvato');
  stato.toggleAttribute('data-da-salvare', daSalvare);
}

function aggiorna() {
  sistema(modulo);
  racconta();
  clearTimeout(attesa);
  attesa = window.setTimeout(anteprima, ATTESA);
}

function anteprima() {
  const cornice = document.createElement('iframe');
  cornice.name = `anteprima-${++quante}`;
  cornice.title = 'Anteprima';
  quadro.append(cornice);
  const invio = document.createElement('form');
  invio.method = 'POST';
  invio.target = cornice.name;
  invio.action = parte ? `/presentazione/esempio/${parte.dataset.pagina}` : '/presentazione/anteprima/';
  const { dati, dentro } = adesso();
  for (const [nome, valore] of Object.entries({ id, dentro, dati: JSON.stringify(dati) })) {
    const campo = document.createElement('input');
    campo.name = nome;
    campo.value = valore;
    invio.append(campo);
  }
  invio.hidden = true;
  document.body.append(invio);
  invio.submit();
  invio.remove();
  cornice.addEventListener('load', async () => {
    const pagina = cornice.contentDocument;
    if (!pagina || pagina.URL === 'about:blank') return;
    const { mira } = parte?.dataset ?? {};
    if (mira) centra(mira, pagina);
    for (let i = 0; i < 40 && uno('[data-carica]', pagina); i++) await new Promise((fatto) => setTimeout(fatto, 50));
    if (!cornice.isConnected) return;
    while (cornice.previousElementSibling) cornice.previousElementSibling.remove();
    cornice.dataset.pronta = '';
  });
}

async function salva() {
  sistema(modulo);
  const manca = tutti('[data-vuoto]').find((c) => c.checkVisibility());
  if (manca) {
    uno(CONTROLLI, manca).focus();
    return avvisaErrore(`Manca «${uno('.mod-etichetta', manca).firstChild!.textContent!.trim()}».`);
  }
  pulsante.disabled = true;
  racconta('Salvo…');
  await Promise.all(inArrivo);
  const mandate = adesso();
  try {
    const corpo = JSON.stringify({ ...mandate, impronta: modulo.dataset.impronta });
    const esito = await chiediDati<{ id: string; impronta: string }>(`${BASE}salva/`, corpo, 'application/json');
    const prima = JSON.parse(salvate) as typeof mandate;
    salvate = JSON.stringify(mandate);
    modulo.dataset.impronta = esito.impronta;
    if (nuova || prima.dentro !== mandate.dentro || prima.dati.percorso !== mandate.dati.percorso) {
      removeEventListener('beforeunload', trattieni);
      return location.replace(`${BASE}${esito.id}/${verso}`);
    }
  } catch (e) {
    avvisaErrore((e as Error).message);
  }
  pulsante.disabled = false;
  racconta();
}

function trattieni(e: BeforeUnloadEvent) {
  if (JSON.stringify(adesso()) !== salvate) e.preventDefault();
}

function metti(campo: HTMLElement, file: string) {
  const pdf = file.endsWith('.pdf');
  valoreIn(campo).value = file;
  uno<HTMLImageElement>('img', campo).src = file && !pdf ? file : 'data:,';
  const riquadro = uno('.mod-immagine', campo);
  if (file) riquadro.dataset.piena = pdf ? 'pdf' : 'foto';
  else delete riquadro.dataset.piena;
  const segnata = campo.parentElement!.querySelector(`[data-di="${campo.dataset.campo}"]`) as HTMLInputElement | null;
  if (segnata) zona(campoDi(segnata), '');
  aggiorna();
}

function carica(campo: HTMLElement, file?: File) {
  if (!file) return;
  const riquadro = uno('.mod-immagine', campo);
  const errore = uno('[data-errore]', campo);
  const pdf = 'pdf' in valoreIn(campo).dataset ? '?pdf' : '';
  errore.textContent = '';
  riquadro.dataset.carico = '';
  const arrivo = chiediDati<{ file: string }>(`${BASE}carica/${pdf}`, file, file.type || 'application/octet-stream')
    .then((esito) => metti(campo, esito.file))
    .catch((e: Error) => void (errore.textContent = e.message))
    .finally(() => {
      delete riquadro.dataset.carico;
      inArrivo.delete(arrivo);
    });
  inArrivo.add(arrivo);
}

function aggiungi(campo: HTMLElement) {
  const modello = tutti<HTMLTemplateElement>('template[data-modello]', campo).at(-1)!;
  const voce = (modello.content.cloneNode(true) as DocumentFragment).firstElementChild as HTMLElement;
  quante++;
  tutti<HTMLInputElement>('input[type="radio"]', voce).forEach((r) => (r.name += quante));
  uno('[data-voci]', campo).append(voce);
  aggiorna();
  (tutti('textarea', voce).find((t) => t.checkVisibility()) ?? uno(CONTROLLI, voce)).focus();
}

function muovi(voce: Element, verso: number) {
  if (verso < 0) voce.previousElementSibling?.before(voce);
  else voce.nextElementSibling?.after(voce);
}

function togli(voce: Element) {
  const elenco = voce.parentElement!;
  const dopo = voce.nextElementSibling;
  voce.remove();
  avvisa('Tolta dall’elenco.', () => {
    elenco.insertBefore(voce, dopo?.parentElement === elenco ? dopo : null);
    aggiorna();
  });
}

modulo.addEventListener('click', (e) => {
  const b = (e.target as Element).closest('button');
  const voce = b?.closest('[data-voce]');
  if (!b) return;
  if ('grassetto' in b.dataset) {
    valoreIn(campoDi(b)).focus();
    document.execCommand('bold');
  } else if ('svuota' in b.dataset) {
    const campo = campoDi(b);
    if (campo.dataset.tipo === 'zona') zona(campo, '');
    else metti(campo, '');
  } else if ('aggiungi' in b.dataset) return aggiungi(campoDi(b));
  else if (voce && b.dataset.muovi) {
    muovi(voce, Number(b.dataset.muovi));
    b.focus();
  } else if (voce && 'elimina' in b.dataset) togli(voce);
  else return;
  aggiorna();
});

modulo.addEventListener('input', (e) => {
  const el = e.target as HTMLInputElement;
  if (el.name === 'schermo') return quadro.toggleAttribute('data-telefono', el.value === 'telefono');
  if (el.type === 'file') return carica(campoDi(el), el.files?.[0]);
  if (el.dataset.codice !== undefined && /^#[\da-f]{6}$/i.test(el.value)) valoreIn(campoDi(el)).value = el.value;
  if (el.type === 'color') uno<HTMLInputElement>('[data-codice]', campoDi(el)).value = el.value;
  aggiorna();
});
modulo.addEventListener('zona', aggiorna);

modulo.addEventListener('keydown', (e) => {
  const el = e.target as HTMLElement;
  if (e.key !== 'Enter' || !(el.isContentEditable || el.matches('textarea, input'))) return;
  e.preventDefault();
  if (el.isContentEditable) document.execCommand('insertLineBreak');
});

document.addEventListener('keydown', (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 's') return;
  e.preventDefault();
  modulo.requestSubmit();
});

document.addEventListener('paste', (e) => {
  const el = e.target as HTMLElement;
  const [file] = e.clipboardData?.files ?? [];
  if (file) {
    const immagini = tutti('[data-tipo="immagine"]').filter((c) => c.checkVisibility());
    const campo = immagini.find((c) => c.contains(el)) ?? immagini.find((c) => !valoreIn(c).value) ?? immagini[0];
    if (!campo) return;
    campo.scrollIntoView({ block: 'nearest' });
    carica(campo, file);
  } else if (el.isContentEditable) document.execCommand('insertText', false, e.clipboardData?.getData('text/plain'));
  else return;
  e.preventDefault();
});

for (const gesto of ['dragover', 'dragleave', 'drop'] as const)
  addEventListener(gesto, (e) => {
    if (!e.dataTransfer?.types.includes('Files')) return;
    e.preventDefault();
    const riquadro = (e.target as Element).closest?.('.mod-riquadro');
    tutti('[data-sopra]').forEach((r) => r.removeAttribute('data-sopra'));
    if (!riquadro) return;
    riquadro.toggleAttribute('data-sopra', gesto === 'dragover');
    if (gesto === 'drop') carica(campoDi(riquadro), e.dataTransfer.files[0]);
  });

modulo.addEventListener('focusin', (e) => {
  const altra = (e.target as Element).closest<HTMLElement>('[data-pagina]');
  if (!altra || altra === parte) return;
  parte = altra;
  anteprima();
});

modulo.addEventListener('submit', (e) => {
  e.preventDefault();
  void salva();
});
addEventListener('beforeunload', trattieni);

if (!CSS.supports('field-sizing', 'content')) {
  const adatta = (t: HTMLElement) => {
    t.style.height = 'auto';
    t.style.height = `${t.scrollHeight + 2}px`;
  };
  tutti('textarea').forEach(adatta);
  modulo.addEventListener('input', (e) => (e.target as Element).matches('textarea') && adatta(e.target as HTMLElement));
}

document.execCommand('styleWithCSS', false, 'false');
tutti('[data-tipo="zona"]').forEach((c) => zona(c));
sistema(modulo);
racconta();
anteprima();
