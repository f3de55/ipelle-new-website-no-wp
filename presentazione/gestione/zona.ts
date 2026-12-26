import { uno } from './pagina';

type Punto = [x: number, y: number];

const PASSO = 1;
const MINIMA = 1;
const PRIMA = [30, 30, 40, 20];

const entro = (n: number, da = 0, a = 100) => Math.max(da, Math.min(a, n));
const valoreIn = (campo: Element) => uno<HTMLInputElement>('[data-valore]', campo);

export function zona(campo: Element, valore = valoreIn(campo).value) {
  valoreIn(campo).value = valore;
  mostra(campo, valore ? valore.split(',').map(Number) : undefined);
}

function mostra(campo: Element, misure?: number[]) {
  const segno = uno('[data-segno]', campo);
  segno.hidden = !misure;
  ['left', 'top', 'width', 'height'].forEach((lato, i) => segno.style.setProperty(lato, `${misure?.[i] ?? 0}%`));
}

function segna(campo: Element, misure: number[]) {
  zona(campo, misure.map((n) => Math.round(n * 10) / 10).join(','));
  campo.dispatchEvent(new Event('zona', { bubbles: true }));
}

const tra = ([x1, y1]: Punto, [x2, y2]: Punto) => [Math.min(x1, x2), Math.min(y1, y2), Math.abs(x1 - x2), Math.abs(y1 - y2)];

let area: Element | undefined;
let primo: Punto | undefined;
let trascina = false;

const areaDi = (e: Event) => (e.target as Element).closest?.('[data-area]') ?? undefined;

function puntoIn(quale: Element, { clientX, clientY }: MouseEvent): Punto {
  const r = quale.getBoundingClientRect();
  return [entro(((clientX - r.left) / r.width) * 100), entro(((clientY - r.top) / r.height) * 100)];
}

function chiudi(fine: Punto) {
  const campo = area!.closest('[data-campo]')!;
  const misure = tra(primo!, fine);
  if (misure[2] >= MINIMA && misure[3] >= MINIMA) segna(campo, misure);
  else zona(campo);
  primo = undefined;
}

document.addEventListener('pointerdown', (e) => {
  const qui = areaDi(e);
  if (!qui || e.button || (primo && area === qui)) return;
  area = qui;
  primo = undefined;
  trascina = false;
  if (e.pointerType !== 'mouse') return;
  primo = puntoIn(qui, e);
  qui.setPointerCapture(e.pointerId);
});

document.addEventListener('pointermove', (e) => {
  if (!primo || !area || !(e.buttons & 1) || !area.hasPointerCapture(e.pointerId)) return;
  const misure = tra(primo, puntoIn(area, e));
  trascina ||= Math.max(misure[2], misure[3]) >= MINIMA;
  if (trascina) mostra(area.closest('[data-campo]')!, misure);
});

document.addEventListener('pointerup', (e) => {
  if (trascina && primo) chiudi(puntoIn(area!, e));
});

document.addEventListener('click', (e) => {
  const qui = areaDi(e);
  if (!qui || trascina) return;
  const punto = puntoIn(qui, e);
  if (primo && area === qui && Math.max(...tra(primo, punto).slice(2)) >= MINIMA) return chiudi(punto);
  area = qui;
  primo = punto;
  mostra(qui.closest('[data-campo]')!, tra(punto, punto));
});

document.addEventListener('keydown', (e) => {
  const qui = areaDi(e);
  const [dx, dy] = { ArrowLeft: [-PASSO, 0], ArrowRight: [PASSO, 0], ArrowUp: [0, -PASSO], ArrowDown: [0, PASSO] }[e.key] ?? [0, 0];
  if (!qui || !(dx || dy)) return;
  e.preventDefault();
  const campo = qui.closest('[data-campo]')!;
  const { value } = valoreIn(campo);
  if (!value) return segna(campo, PRIMA);
  const [x, y, w, h] = value.split(',').map(Number);
  segna(
    campo,
    e.shiftKey ? [x, y, entro(w + dx, MINIMA, 100 - x), entro(h + dy, MINIMA, 100 - y)] : [entro(x + dx, 0, 100 - w), entro(y + dy, 0, 100 - h), w, h],
  );
});
