import { larghezzaRighe } from './righe';

const DESKTOP = window.matchMedia('(min-width: 1025px)');

function stringi(titolo: HTMLElement) {
  titolo.style.width = '';
  if (DESKTOP.matches) titolo.style.width = `${Math.ceil(larghezzaRighe(titolo)) + 1}px`;
}

const titoli = document.querySelectorAll<HTMLElement>('.cta h2');
const aggiorna = () => titoli.forEach(stringi);

aggiorna();
document.fonts.ready.then(aggiorna);
window.addEventListener('resize', aggiorna);
