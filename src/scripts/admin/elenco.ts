import { avvisaErrore, riprendi } from './avvisi';
import { ordinamento, preparaElenco } from './trascina';

const PARTI = ['[data-menu]', '[data-filtri]', '[data-conteggio]', '[data-risultati]'];

async function mostra(risposta: Response, anima = true) {
  const nuova = new DOMParser().parseFromString(await risposta.text(), 'text/html');
  if (!nuova.querySelector('[data-risultati]')) return false;
  const cambia = () => {
    for (const parte of PARTI) {
      const [vecchia, altra] = [document.querySelector(parte), nuova.querySelector(parte)];
      if (vecchia && altra) vecchia.replaceWith(altra);
    }
    preparaElenco();
  };
  if (anima && document.startViewTransition) await document.startViewTransition(cambia).updateCallbackDone;
  else cambia();
  riprendi(nuova);
  return true;
}

const ricarica = async () => {
  const risposta = await fetch(location.href).catch(() => undefined);
  const pulsante = document.activeElement as HTMLButtonElement | null;
  const scheda = pulsante?.closest('[data-voce]')?.id;
  if (risposta?.ok) await mostra(risposta, false);
  if (scheda) document.getElementById(scheda)?.querySelector<HTMLElement>(`[data-ordine] [value="${pulsante!.value}"]`)?.focus({ preventScroll: true });
};
preparaElenco();
ordinamento(ricarica);

document.addEventListener('submit', async (e) => {
  const modulo = e.target as HTMLFormElement;
  if (!modulo.matches('[data-azione]')) return;
  e.preventDefault();
  const pulsante = (e as SubmitEvent).submitter as HTMLButtonElement;
  if (modulo.ariaBusy || (modulo.dataset.conferma && !confirm(modulo.dataset.conferma))) return;
  modulo.ariaBusy = 'true';
  const dati = new FormData(modulo);
  const azione = new URL(pulsante.hasAttribute('formaction') ? pulsante.formAction : modulo.action);
  if (modulo.closest('[data-avvisi]')) azione.pathname = location.pathname;
  const scheda = modulo.closest('[data-voce]')?.id;
  try {
    const risposta = await fetch(azione, { method: 'POST', body: dati });
    const arrivo = new URL(risposta.url);
    if (arrivo.pathname !== location.pathname || !(await mostra(risposta))) return location.assign(risposta.url);
    const voce = document.getElementById(arrivo.searchParams.get('voce') ?? scheda ?? '');
    const fuoco =
      voce?.querySelector<HTMLElement>('[data-azioni] button') ?? document.querySelector<HTMLElement>('[data-avvisi-esito] button, [data-cestino] li button');
    fuoco?.focus({ preventScroll: true });
    if (arrivo.searchParams.get('esito') === 'ripristinato') voce?.scrollIntoView({ block: 'center' });
  } catch {
    modulo.ariaBusy = null;
    avvisaErrore('Connessione assente: non è cambiato niente. Controlla la rete e riprova.');
  }
});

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
