// Ricerca e pagine degli elenchi. Si fanno sul server: con migliaia di voci il browser riceve solo quelle da mostrare.

export const PER_PAGINA = 48;

/** Sotto questo numero di voci la ricerca non serve e non compare. */
export const MINIMO_RICERCA = 8;

/** Parametri della pagina corrente, da conservare nei link e nelle azioni. */
export interface Stato {
  cerca?: string;
  filtro?: string;
  pagina?: number;
}

const semplifica = (testo: string) => testo.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export const statoDi = ({ searchParams }: URL): Stato => ({
  cerca: (searchParams.get('q') ?? '').trim(),
  filtro: searchParams.get('stato') ?? '',
  pagina: Math.trunc(Number(searchParams.get('pagina'))) || 1,
});

export function sfoglia<T>(voci: T[], url: URL, testo: (voce: T) => string, ancora: (voce: T) => string) {
  const { cerca, filtro, pagina: richiesta } = statoDi(url);
  const parole = semplifica(cerca!).split(/\s+/).filter(Boolean);
  const trovate = parole.length
    ? voci.filter((v) => {
        const contenuto = semplifica(testo(v));
        return parole.every((p) => contenuto.includes(p));
      })
    : voci;

  const pagine = Math.max(1, Math.ceil(trovate.length / PER_PAGINA));
  // Dopo un salvataggio o uno spostamento si apre la pagina in cui è finita la voce.
  const voce = url.searchParams.get('voce');
  const posizione = voce ? trovate.findIndex((v) => ancora(v) === voce) : -1;
  const pagina = Math.min(Math.max(posizione >= 0 ? Math.floor(posizione / PER_PAGINA) + 1 : richiesta!, 1), pagine);

  return { cerca, filtro, pagina, pagine, totale: trovate.length, voci: trovate.slice((pagina - 1) * PER_PAGINA, pagina * PER_PAGINA) };
}

/** Indirizzo dell'elenco con ricerca, filtro e pagina, più eventuali altri parametri. */
export function indirizzo(qui: string, { cerca, filtro, pagina = 1 }: Stato, altri: Record<string, string> = {}) {
  const parametri = new URLSearchParams({
    ...(cerca && { q: cerca }),
    ...(filtro && { stato: filtro }),
    ...(pagina > 1 && { pagina: String(pagina) }),
    ...altri,
  });
  return parametri.size ? `${qui}?${parametri}` : qui;
}

/** Indirizzo a cui un modulo invia un'azione Astro restando su `pagina` (che può avere già dei parametri). */
export const conAzione = (pagina: string, azione: { toString(): string }) => `${pagina}${pagina.includes('?') ? '&' : '?'}${azione.toString().slice(1)}`;
