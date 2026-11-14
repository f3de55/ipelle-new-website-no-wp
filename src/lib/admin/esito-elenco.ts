import { actions } from 'astro:actions';
import type { AstroGlobal } from 'astro';

const messaggi: Record<string, string> = { salvato: 'Modifiche salvate.', eliminato: 'Eliminazione completata.' };

/** Esito di elimina/sposta tornando sulla pagina dell'elenco: o un redirect (PRG) o il messaggio da mostrare. */
export function esitoElenco(Astro: AstroGlobal, qui: string) {
  const eliminata = Astro.getActionResult(actions.admin.elimina);
  const spostata = Astro.getActionResult(actions.admin.sposta);
  if (eliminata && !eliminata.error) return { vai: `${qui}?esito=eliminato` };
  if (spostata && !spostata.error) return { vai: `${qui}#${Astro.url.searchParams.get('voce') ?? ''}` };
  return { messaggio: messaggi[Astro.url.searchParams.get('esito') ?? ''], errore: (eliminata ?? spostata)?.error?.message };
}
