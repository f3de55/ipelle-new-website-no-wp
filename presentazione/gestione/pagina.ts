export const uno = <T extends Element = HTMLElement>(selettore: string, dentro: ParentNode = document) => dentro.querySelector<T>(selettore)!;
export const tutti = <T extends Element = HTMLElement>(selettore: string, dentro: ParentNode = document) => [...dentro.querySelectorAll<T>(selettore)];

export function centra(selettore: string, pagina: Document) {
  const finestra = pagina.defaultView!;
  const r = pagina.querySelector(selettore)?.getBoundingClientRect();
  if (r) finestra.scrollBy({ top: r.top - Math.max(0, (finestra.innerHeight - r.height) / 2), behavior: 'instant' });
}

export async function chiedi(url: string, corpo: BodyInit, tipo?: string) {
  const risposta = await fetch(url, { method: 'POST', body: corpo, headers: tipo ? { 'Content-Type': tipo } : undefined }).catch(() => {
    throw new Error('Connessione assente: controlla la rete e riprova.');
  });
  if (new URL(risposta.url).pathname.startsWith('/admin/presentazione/') === false)
    throw new Error('La sessione è scaduta: accedi in un’altra scheda, poi torna qui e riprova.');
  return risposta;
}

export async function chiediDati<T>(url: string, corpo: BodyInit, tipo: string): Promise<T> {
  const risposta = await chiedi(url, corpo, tipo);
  const dati = await risposta.json().catch(() => ({}));
  if (!risposta.ok) throw new Error(dati.errore ?? 'Qualcosa non ha funzionato: riprova tra poco.');
  return dati;
}

const avviso = uno('[data-avviso]');
let chiusura = 0;

export function programma(durata = 10000) {
  if (avviso.hidden) return;
  clearTimeout(chiusura);
  chiusura = window.setTimeout(() => (avviso.hidden = true), durata);
}

export function avvisa(testo: string, annulla?: () => void) {
  const pulsante = avviso.querySelector<HTMLButtonElement>('[data-annulla]');
  delete avviso.dataset.errore;
  uno('[data-testo]', avviso).textContent = testo;
  if (pulsante) {
    pulsante.hidden = !annulla;
    pulsante.onclick = () => {
      annulla?.();
      avviso.hidden = true;
    };
  }
  avviso.hidden = false;
  programma(annulla ? undefined : 5000);
}

export function avvisaErrore(testo: string) {
  avvisa(testo);
  avviso.dataset.errore = '';
  programma();
}

programma();
