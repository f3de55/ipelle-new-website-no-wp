// Stringe ogni colonna sulla sua riga più lunga: così tra testo e separatore resta sempre
// la stessa distanza, qualunque sia il contenuto. Il CSS da solo non sa farlo quando il testo va a capo.

// Sotto i 900px le colonne le decide il CSS (due più una centrata, poi una sola).
const impilati = window.matchMedia('(max-width: 899px)');

function larghezzaVisibile(elemento: Element): number {
  if (elemento instanceof SVGElement) return elemento.getBoundingClientRect().width;

  const intervallo = document.createRange();
  intervallo.selectNodeContents(elemento);
  const righe = [...intervallo.getClientRects()];
  if (!righe.length) return 0;
  return Math.max(...righe.map((r) => r.right)) - Math.min(...righe.map((r) => r.left));
}

function adatta(griglia: HTMLElement) {
  // Prima si torna alle colonne del CSS, che decidono dove il testo va a capo.
  griglia.style.removeProperty('grid-template-columns');
  if (impilati.matches) return;

  const colonne = [...griglia.children].map((voce) => {
    const larghezza = Math.max(...[...voce.children].map(larghezzaVisibile));
    return `${Math.ceil(larghezza * 64) / 64}px`;
  });
  griglia.style.gridTemplateColumns = colonne.join(' ');
}

const griglie = document.querySelectorAll<HTMLElement>('.punti .contenitore');
const adattaTutte = () => griglie.forEach(adatta);

document.fonts.ready.then(adattaTutte);
window.addEventListener('resize', adattaTutte);
