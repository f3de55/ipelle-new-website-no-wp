import { larghezzaRighe } from './righe';

const impilati = window.matchMedia('(max-width: 767px)');

const larghezza = (elemento: Element) => (elemento instanceof SVGElement ? elemento.getBoundingClientRect().width : larghezzaRighe(elemento));

function adatta(griglia: HTMLElement) {
  griglia.style.removeProperty('grid-template-columns');
  if (impilati.matches) return;

  const colonne = [...griglia.children].map((voce) => `${Math.ceil(Math.max(...[...voce.children].map(larghezza)) * 64) / 64}px`);
  griglia.style.gridTemplateColumns = colonne.join(' ');
}

const griglie = document.querySelectorAll<HTMLElement>('.punti .contenitore');
const adattaTutte = () => griglie.forEach(adatta);

document.fonts.ready.then(adattaTutte);
window.addEventListener('resize', adattaTutte);
