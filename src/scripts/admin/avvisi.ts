// Avvisi in basso: quelli già nella pagina (dopo un redirect) e quelli creati qui.
const zona = document.querySelector<HTMLElement>('[data-avvisi]')!;
const DURATA = 5000;
const DURATA_CON_AZIONE = 12000;

function programma(avviso: HTMLElement) {
  if (avviso.classList.contains('avviso--errore')) return;
  let timer = 0;
  const chiudi = () => avviso.remove();
  const avvia = () => (timer = window.setTimeout(chiudi, avviso.querySelector('button') ? DURATA_CON_AZIONE : DURATA));
  // Mentre lo si legge o lo si usa, l'avviso non scappa.
  avviso.addEventListener('pointerenter', () => clearTimeout(timer));
  avviso.addEventListener('pointerleave', avvia);
  avviso.addEventListener('focusin', () => clearTimeout(timer));
  avviso.addEventListener('focusout', avvia);
  avvia();
}

function crea(tipo: 'esito' | 'errore', testo: string, link?: { href: string; testo: string }) {
  const modello = zona.querySelector<HTMLTemplateElement>(`[data-modello-${tipo}]`)!;
  const avviso = (modello.content.cloneNode(true) as DocumentFragment).firstElementChild as HTMLElement;
  const corpo = avviso.querySelector('p')!;
  corpo.textContent = testo;
  if (link) corpo.append(' ', Object.assign(document.createElement('a'), { href: link.href, textContent: link.testo, target: '_blank' }));
  zona.querySelector(`[data-avvisi-${tipo}]`)!.replaceChildren(avviso);
  programma(avviso);
}

export function avvisa(testo: string) {
  togliErrore();
  crea('esito', testo);
}

export const avvisaErrore = (testo: string, link?: { href: string; testo: string }) => crea('errore', testo, link);
export const togliErrore = () => zona.querySelector('[data-avvisi-errore]')!.replaceChildren();

/** Copia gli avvisi da una pagina appena scaricata. */
export function riprendi(pagina: Document) {
  for (const tipo of ['esito', 'errore']) {
    const nuovi = [...(pagina.querySelector(`[data-avvisi-${tipo}]`)?.children ?? [])] as HTMLElement[];
    zona.querySelector(`[data-avvisi-${tipo}]`)!.replaceChildren(...nuovi);
    nuovi.forEach(programma);
  }
}

/** Errore di un'azione, detto in modo che si sappia cosa fare. */
export function spiegaErrore(errore?: { code: string; message: string }) {
  if (!errore) avvisaErrore('Connessione assente: niente è stato salvato. Controlla la rete e riprova.');
  else if (errore.code === 'UNAUTHORIZED')
    avvisaErrore('Sessione scaduta.', { href: '/admin/accedi/', testo: 'Accedi in un’altra scheda, poi torna qui e riprova.' });
  else if (errore.code === 'CONTENT_TOO_LARGE') avvisaErrore('Le foto pesano troppo: usane di più leggere.');
  else if (errore.code === 'BAD_REQUEST') avvisaErrore(errore.message);
  else avvisaErrore('Qualcosa non ha funzionato e niente è stato salvato. Riprova tra poco.');
}

zona.addEventListener('click', (e) => {
  (e.target as HTMLElement).closest('[data-chiudi]')?.closest('.avviso')?.remove();
});
zona.querySelectorAll<HTMLElement>('.avviso').forEach(programma);

// L'esito si mostra una volta sola: ricaricando la pagina non deve ricomparire.
const indirizzo = new URL(location.href);
if (indirizzo.searchParams.has('esito')) {
  indirizzo.searchParams.delete('esito');
  indirizzo.searchParams.delete('annulla');
  history.replaceState(null, '', indirizzo);
}
