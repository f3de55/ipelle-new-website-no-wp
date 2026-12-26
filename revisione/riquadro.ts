import { caricaFile, durata, Fallito, manda, type FileArrivato } from './invio';
import { PESO_MASSIMO } from './limiti';
import { leggiParti, type Parte } from './parti';

const POSTO = 'revisione-posto';
const CITAZIONE_MASSIMA = 200;

const uno = <T extends Element = HTMLElement>(nome: string) => document.querySelector<T>(`[data-rev-${nome}]`)!;
const radice = document.documentElement;
const pannello = uno<HTMLDialogElement>('pannello');
const modulo = uno<HTMLFormElement>('modulo');
const linguetta = uno<HTMLButtonElement>('apri');
const dove = uno<HTMLButtonElement>('dove');
const lista = uno('lista');
const testo = uno<HTMLTextAreaElement>('testo');
const campoFile = document.querySelector<HTMLInputElement>('[data-rev-file]');
const errore = uno('errore');
const avviso = uno('avviso');
const invia = uno<HTMLButtonElement>('invia');
const testa = uno('testa');
const sposta = uno<HTMLButtonElement>('sposta');
const cita = uno<HTMLButtonElement>('cita');
const modello = uno<HTMLTemplateElement>('modello');

const pagina = [document.querySelector('.briciole [aria-current="page"]')?.textContent?.trim() ?? 'Home', radice.lang.startsWith('en') ? '(inglese)' : '']
  .filter(Boolean)
  .join(' ');
const parti = leggiParti();
const voci = parti.map((parte, i) => {
  const voce = document.createElement('li');
  voce.id = `rev-parte-${i}`;
  voce.role = 'option';
  voce.textContent = parte.nome;
  voce.addEventListener('click', () => scegli(parte));
  voce.addEventListener('pointermove', () => punta(i));
  return voce;
});
lista.append(...voci);
parti.forEach((parte) => parte.elementi.forEach((e) => e.toggleAttribute('data-rev-parte', true)));

let scelta = parti.at(-1)!;
let puntata = 0;
let scelti: File[] = [];
let inCorso: File | undefined;
const arrivati = new Map<File, FileArrivato & { tempo: string }>();
let citazione: { testo: string; parte?: Parte } | undefined;
let premuto = false;
let partenza = { x: 0, y: 0 };
let timer = 0;
let attesaCitazione = 0;

const spiega = (messaggio = '') => (errore.textContent = messaggio);

const segna = (nome: string, quale?: Parte) => parti.forEach((parte) => parte.elementi.forEach((e) => e.toggleAttribute(nome, parte === quale)));

function punta(i: number) {
  puntata = (i + voci.length) % voci.length;
  voci.forEach((voce, n) => voce.toggleAttribute('data-rev-puntata', n === puntata));
  dove.setAttribute('aria-activedescendant', voci[puntata]!.id);
}

function tendina(aperta: boolean) {
  lista.hidden = !aperta;
  dove.ariaExpanded = String(aperta);
  if (!aperta) return dove.removeAttribute('aria-activedescendant');
  punta(parti.indexOf(scelta));
  voci[puntata]!.scrollIntoView({ block: 'nearest' });
}

function scegli(parte: Parte, scorri = true) {
  scelta = parte;
  uno('scritta').textContent = parte.nome;
  voci.forEach((voce, i) => (voce.ariaSelected = String(parti[i] === parte)));
  radice.toggleAttribute('data-rev-scelta', !!parte.elementi.length);
  segna('data-rev-qui', parte);
  tendina(false);
  if (!scorri || !parte.elementi.length) return;
  const { alto, basso } = misure(parte);
  scrollTo({ top: scrollY + alto - Math.max(90, (innerHeight - basso + alto) / 2), behavior: 'smooth' });
}

function misure(parte: Parte) {
  const riquadri = parte.elementi.filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect());
  return { alto: Math.min(...riquadri.map((r) => r.top)), basso: Math.max(...riquadri.map((r) => r.bottom)) };
}

const inVista = () => parti.find((p) => p.zone[0]?.closest('main') && misure(p).basso > innerHeight / 2) ?? parti.at(-1)!;

function sotto(nodo: Node, y: number) {
  const vicine = parti.filter((p) => p.zone.some((zona) => zona.contains(nodo)));
  return vicine.findLast((p) => misure(p).alto <= y) ?? vicine[0];
}

function accorcia(frase: string) {
  if (frase.length <= CITAZIONE_MASSIMA) return frase;
  const inizio = frase.slice(0, CITAZIONE_MASSIMA * 0.6).replace(/\s+\S*$/, '');
  const fine = frase.slice(-CITAZIONE_MASSIMA * 0.3).replace(/^\S*\s+/, '');
  return `${inizio} … ${fine}`;
}

function leggiSelezione() {
  const selezione = getSelection();
  const frase = selezione?.toString().replace(/\s+/g, ' ').trim();
  const tratto = frase && selezione!.getRangeAt(0);
  const dentro = tratto && document.querySelector('[data-rev]')!.contains(tratto.commonAncestorContainer);
  cita.hidden = !tratto || dentro || invia.disabled;
  if (!tratto || cita.hidden) return;
  const { top, bottom, left, width } = tratto.getBoundingClientRect();
  const largo = cita.offsetWidth;
  const sopra = matchMedia('(hover: hover)').matches ? top - cita.offsetHeight - 10 : bottom + 14;
  citazione = { testo: accorcia(frase), parte: sotto(tratto.startContainer, tratto.getClientRects()[0]!.bottom) };
  cita.style.left = `${scrollX + Math.max(12, Math.min(left + (width - largo) / 2, radice.clientWidth - largo - 12))}px`;
  cita.style.top = `${scrollY + Math.max(12, Math.min(sopra, innerHeight - cita.offsetHeight - 60))}px`;
}

function aspettaSelezione() {
  clearTimeout(attesaCitazione);
  if (!premuto) attesaCitazione = window.setTimeout(leggiSelezione, 200);
}

function menziona() {
  if (!citazione) return;
  if (!pannello.open) apri();
  if (citazione.parte) scegli(citazione.parte, false);
  const prima = testo.value.trimEnd();
  testo.value = `${prima}${prima && '\n\n'}«${citazione.testo}»: `;
  cita.hidden = true;
  getSelection()?.removeAllRanges();
  testo.focus();
  testo.setSelectionRange(testo.value.length, testo.value.length);
  testo.scrollTop = testo.scrollHeight;
}

function apri() {
  spiega();
  pannello.show();
  radice.toggleAttribute('data-rev-aperta', true);
  scegli(inVista(), false);
  testo.focus({ preventScroll: true });
}

function chiudi() {
  pannello.close();
  radice.removeAttribute('data-rev-aperta');
  radice.removeAttribute('data-rev-scelta');
  segna('data-rev-qui');
  segna('data-rev-sopra');
  linguetta.focus({ preventScroll: true });
}

function peso(byte: number) {
  const mega = byte / 1024 ** 2;
  return mega < 1 ? `${Math.ceil(byte / 1024)} KB` : `${mega.toLocaleString('it', { maximumFractionDigits: 1 })} MB`;
}

function mostraFile() {
  uno('elenco').replaceChildren(
    ...scelti.map((file) => {
      const voce = (modello.content.cloneNode(true) as DocumentFragment).firstElementChild!;
      const togli = voce.querySelector('button')!;
      const nome = voce.querySelector('span')!;
      nome.textContent = nome.title = file.name;
      const arrivato = arrivati.get(file);
      voce.querySelector('small')!.textContent = arrivato ? `Caricato in ${arrivato.tempo}` : file === inCorso ? 'Carico…' : peso(file.size);
      togli.ariaLabel = `Togli ${file.name}`;
      togli.addEventListener('click', () => {
        scelti = scelti.filter((f) => f !== file);
        mostraFile();
        campoFile?.focus();
      });
      return voce;
    }),
  );
}

function occupato(si: boolean) {
  invia.disabled = si;
  invia.textContent = si ? 'Invio…' : 'Invia';
  modulo.querySelectorAll<HTMLElement>('.rev-campo').forEach((campo) => (campo.inert = si));
  uno('avanzamento').hidden = !si || !scelti.length;
  uno('etichetta').textContent = 'Revisione';
  if (!si) return;
  mostraTempo(0, undefined);
  invia.scrollIntoView({ block: 'nearest' });
}

function mostraTempo(quota: number, resta: number | undefined) {
  const percento = `${Math.floor(quota * 100)}%`;
  uno<HTMLProgressElement>('barra').value = quota;
  uno('percento').textContent = percento;
  uno('resta').textContent = resta === undefined ? 'Calcolo quanto manca…' : resta < 1000 ? 'Quasi fatto…' : `Ancora circa ${durata(resta, true)}`;
  if (scelti.length) uno('etichetta').textContent = `Invio ${percento}`;
}

linguetta.addEventListener('click', () => (pannello.open ? chiudi() : apri()));
uno('chiudi').addEventListener('click', chiudi);

function metti(x: number, y: number) {
  localStorage.setItem(POSTO, JSON.stringify([x, y]));
  pannello.style.setProperty('--rev-x', `${x}px`);
  pannello.style.setProperty('--rev-y', `${y}px`);
  pannello.toggleAttribute('data-rev-spostato', true);
}

const posto = JSON.parse(localStorage.getItem(POSTO) ?? 'null');
if (posto) metti(posto[0], posto[1]);

let presa: { x: number; y: number; daX: number; daY: number } | undefined;
let trascinato = false;

testa.addEventListener('pointerdown', (e) => {
  trascinato = false;
  if (e.button || innerWidth < 768 || (e.target as Element).closest('[data-rev-chiudi]')) return;
  const { left, top } = pannello.getBoundingClientRect();
  presa = { x: e.clientX - left, y: e.clientY - top, daX: e.clientX, daY: e.clientY };
});
addEventListener('pointermove', (e) => {
  if (!presa) return;
  if (!trascinato && Math.hypot(e.clientX - presa.daX, e.clientY - presa.daY) < 5) return;
  if (!trascinato) testa.setPointerCapture(e.pointerId);
  trascinato = true;
  metti(e.clientX - presa.x, e.clientY - presa.y);
});
addEventListener('dragstart', (e) => presa && e.preventDefault());
for (const fine of ['pointerup', 'pointercancel'] as const) addEventListener(fine, () => (presa = undefined));

sposta.addEventListener('click', (e) => {
  if (trascinato && e.detail) return;
  const { left, top, width } = pannello.getBoundingClientRect();
  metti(left + width / 2 > innerWidth / 2 ? 24 : innerWidth - width - 24, top);
});
sposta.addEventListener('keydown', (e) => {
  const passi: Record<string, [number, number]> = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -40], ArrowDown: [0, 40] };
  const passo = passi[e.key];
  if (!passo) return;
  e.preventDefault();
  const { left, top } = pannello.getBoundingClientRect();
  metti(left + passo[0], top + passo[1]);
});

dove.addEventListener('click', () => tendina(lista.hidden === true));
dove.addEventListener('blur', () => tendina(false));
lista.addEventListener('pointerdown', (e) => e.preventDefault());
dove.addEventListener('keydown', (e) => {
  const chiusa = lista.hidden;
  if (e.key === 'Escape' && !chiusa) e.stopPropagation();
  else if (e.key === 'ArrowDown') punta(chiusa ? parti.indexOf(scelta) : puntata + 1);
  else if (e.key === 'ArrowUp') punta(chiusa ? parti.indexOf(scelta) : puntata - 1);
  else if (e.key === 'Home') punta(0);
  else if (e.key === 'End') punta(-1);
  else if ((e.key === 'Enter' || e.key === ' ') && !chiusa) scegli(parti[puntata]!);
  else return;
  e.preventDefault();
  if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') return tendina(false);
  lista.hidden = false;
  dove.ariaExpanded = 'true';
  voci[puntata]!.scrollIntoView({ block: 'nearest' });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && pannello.open) chiudi();
});

document.querySelectorAll<HTMLElement>('[data-rev-parte] :is(a, img)').forEach((e) => (e.draggable = false));
document.addEventListener('selectionchange', aspettaSelezione);
document.addEventListener(
  'pointerdown',
  (e) => {
    premuto = e.pointerType === 'mouse' && !cita.contains(e.target as Node);
    partenza = { x: e.clientX, y: e.clientY };
    if (pannello.open && !(e.target as Element).closest('[data-rev]')) e.stopPropagation();
  },
  true,
);
for (const fine of ['pointerup', 'pointercancel'] as const)
  addEventListener(
    fine,
    () => {
      premuto = false;
      aspettaSelezione();
    },
    true,
  );
cita.addEventListener('pointerdown', (e) => e.preventDefault());
cita.addEventListener('click', menziona);

document.addEventListener(
  'click',
  (e) => {
    const cliccato = e.target as Element;
    const mosso = e.detail > 0 && Math.hypot(e.clientX - partenza.x, e.clientY - partenza.y) > 5;
    if (cliccato.closest('[data-rev]') || !(pannello.open || mosso)) return;
    e.preventDefault();
    e.stopPropagation();
    const parte = pannello.open && sotto(cliccato, e.clientY);
    if (parte) scegli(parte, false);
  },
  true,
);

document.addEventListener('pointerover', (e) => {
  if (pannello.open) segna('data-rev-sopra', sotto(e.target as Node, e.clientY));
});

campoFile?.addEventListener('change', () => {
  const nuovi = [...campoFile.files!];
  campoFile.value = '';
  const troppo = nuovi.filter((f) => !f.size || f.size > PESO_MASSIMO);
  scelti.push(...nuovi.filter((f) => !troppo.includes(f)));
  mostraFile();
  spiega(troppo.length ? `Vuoti o più pesanti di 2 GB, non aggiunti: ${troppo.map((f) => f.name).join(', ')}` : '');
});

function ringrazia() {
  uno('grazie').textContent = 'Inviato, grazie!';
  avviso.toggleAttribute('data-rev-mostra', true);
  clearTimeout(timer);
  timer = window.setTimeout(() => avviso.removeAttribute('data-rev-mostra'), 4500);
}

modulo.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (invia.disabled) return;
  if (!testo.value.trim() && !scelti.length) {
    spiega('Scrivi un testo o aggiungi un file.');
    return testo.focus();
  }
  spiega();
  occupato(true);
  try {
    await caricaFile(
      scelti.filter((file) => !arrivati.has(file)),
      pagina,
      {
        inizia: (file) => {
          inCorso = file;
          mostraFile();
        },
        finito: (file, arrivato, millisecondi) => {
          arrivati.set(file, { ...arrivato, tempo: durata(millisecondi) });
          inCorso = undefined;
          mostraFile();
        },
        avanza: mostraTempo,
      },
    );
    const file = scelti.map((scelto) => arrivati.get(scelto)!).map(({ nome, url }) => ({ nome, url }));
    await manda({ tipo: 'richiesta', pagina, indirizzo: location.pathname, sezione: scelta.nome, testo: testo.value, file });
    modulo.reset();
    scelti = [];
    if (pannello.open) chiudi();
    ringrazia();
  } catch (e) {
    if (!pannello.open) apri();
    spiega(e instanceof Fallito ? e.message : 'Invio non riuscito: controlla la rete e riprova. Il testo resta qui.');
  } finally {
    inCorso = undefined;
    occupato(false);
    if (campoFile) mostraFile();
  }
});

addEventListener('beforeunload', (e) => {
  if (testo.value.trim() || scelti.length) e.preventDefault();
});
