import { avvisaErrore, riprendi } from './avvisi';
import { ordinamento, preparaElenchi } from './trascina';

const PARTI = ['[data-menu]', '[data-testa]', '[data-filtri]', '[data-conteggio]', '[data-risultati]'];

/** Mette nella pagina l'elenco appena scaricato. Restituisce `false` se la risposta è un'altra pagina. */
async function mostra(risposta: Response, anima = true) {
  const nuova = new DOMParser().parseFromString(await risposta.text(), 'text/html');
  if (!nuova.querySelector('[data-risultati]')) return false;
  const cambia = () => {
    for (const parte of PARTI) {
      const [vecchia, altra] = [document.querySelector(parte), nuova.querySelector(parte)];
      if (vecchia && altra) vecchia.replaceWith(altra);
    }
    preparaElenchi();
  };
  if (anima && document.startViewTransition) await document.startViewTransition(cambia).updateCallbackDone;
  else cambia();
  riprendi(nuova);
  return true;
}

const ricarica = async () => {
  const risposta = await fetch(location.href).catch(() => undefined);
  if (risposta?.ok) await mostra(risposta, false);
};
preparaElenchi();
ordinamento(ricarica);

// Le azioni sulle voci aggiornano l'elenco senza cambiare pagina.
document.addEventListener('submit', async (e) => {
  const modulo = e.target as HTMLFormElement;
  if (!modulo.matches('[data-azione]')) return;
  e.preventDefault();
  const pulsante = (e as SubmitEvent).submitter as HTMLButtonElement;
  if (modulo.ariaBusy || (modulo.dataset.conferma && !confirm(modulo.dataset.conferma))) return;
  modulo.ariaBusy = 'true';
  const dati = new FormData(modulo);
  const azione = new URL(pulsante.hasAttribute('formaction') ? pulsante.formAction : modulo.action);
  // «Annulla» torna sempre a questo elenco, com'è adesso.
  if (modulo.closest('[data-avvisi]')) azione.pathname = location.pathname;
  const scheda = modulo.closest('[data-voce]')?.id;
  try {
    const risposta = await fetch(azione, { method: 'POST', body: dati });
    const arrivo = new URL(risposta.url);
    if (arrivo.pathname !== location.pathname || !(await mostra(risposta))) return location.assign(risposta.url);
    // Il cursore riparte dalla voce appena toccata o, se non c'è più, da «Annulla».
    const voce = document.getElementById(arrivo.searchParams.get('voce') ?? scheda ?? '');
    const fuoco = voce?.querySelector<HTMLElement>('[data-azioni] button') ?? document.querySelector<HTMLElement>('[data-avvisi-esito] button');
    fuoco?.focus({ preventScroll: true });
    if (arrivo.searchParams.get('esito') === 'ripristinato') voce?.scrollIntoView({ block: 'center' });
  } catch {
    modulo.ariaBusy = null;
    avvisaErrore('Connessione assente: non è cambiato niente. Controlla la rete e riprova.');
  }
});

// Ricerca mentre si scrive: il server filtra, qui si sostituiscono solo i risultati.
const ricerca = document.querySelector<HTMLFormElement>('[data-cerca]');
if (ricerca) {
  const campo = ricerca.querySelector<HTMLInputElement>('input[type="search"]')!;
  let attesa = 0;
  let richiesta: AbortController | undefined;

  const cerca = async () => {
    clearTimeout(attesa);
    richiesta?.abort();
    richiesta = new AbortController();
    const parametri = new URLSearchParams([...new FormData(ricerca)].map(([k, v]) => [k, String(v).trim()]).filter(([, v]) => v));
    const url = parametri.size ? `${ricerca.action}?${parametri}` : ricerca.action;
    try {
      const risposta = await fetch(url, { signal: richiesta.signal });
      // Sessione scaduta o errore: si passa dalla pagina vera, che sa cosa mostrare.
      if (risposta.redirected || !risposta.ok) return location.assign(url);
      await mostra(risposta, false);
      history.replaceState(null, '', url);
    } catch (e) {
      if ((e as Error).name !== 'AbortError') document.querySelector('[data-conteggio]')!.textContent = 'Connessione assente: riprova.';
    }
  };

  campo.addEventListener('input', () => {
    clearTimeout(attesa);
    attesa = window.setTimeout(cerca, 200);
  });
  ricerca.addEventListener('submit', (e) => {
    e.preventDefault();
    cerca();
  });
}
