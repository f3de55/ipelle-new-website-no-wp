// Il titolo della CTA va a capo e il suo riquadro resta largo quanto lo spazio che aveva: tra la fine del testo e
// le lineette resterebbe un vuoto diverso da quello tra le lineette e il testo a destra. Si stringe il riquadro
// alla riga più larga, così le due distanze (uguali per costruzione) lo restano in ogni lingua e larghezza.
const DESKTOP = window.matchMedia('(min-width: 1025px)');

function stringi(titolo: HTMLElement) {
  titolo.style.width = '';
  if (!DESKTOP.matches) return;
  const intervallo = document.createRange();
  intervallo.selectNodeContents(titolo);
  const destra = Math.max(...[...intervallo.getClientRects()].map((riga) => riga.right));
  const sinistra = titolo.getBoundingClientRect().left;
  // 1px di margine: un riquadro più stretto della riga più larga la farebbe andare a capo.
  titolo.style.width = `${Math.ceil(destra - sinistra) + 1}px`;
}

document.querySelectorAll<HTMLElement>('.cta h2').forEach((titolo) => {
  const aggiorna = () => stringi(titolo);
  aggiorna();
  document.fonts.ready.then(aggiorna);
  DESKTOP.addEventListener('change', aggiorna);
  window.addEventListener('resize', aggiorna);
});
