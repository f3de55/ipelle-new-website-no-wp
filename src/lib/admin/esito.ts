import { actions } from 'astro:actions';
import type { AstroGlobal } from 'astro';
import type { NomeCollezione } from '../modello';
import { ancora, collezioni, elencoDi } from './schema';
import { indirizzo, statoDi } from './sfoglia';

export interface Avviso {
  testo: string;
  errore?: boolean;
  /** Codice nel cestino: l'avviso propone di annullare l'eliminazione. */
  annulla?: string;
}

const testi: Record<string, string> = {
  salvato: 'Salvato.',
  eliminato: 'Eliminato.',
  ripristinato: 'Ripristinato.',
  mostrato: 'Ora è visibile sul sito.',
  nascosto: 'Nascosto: sul sito non si vede più.',
  duplicato: 'Copia creata, per ora nascosta: modificala e rendila visibile.',
  spostato: 'Ordine salvato.',
  perData: 'Gli eventi sono di nuovo in ordine di data.',
};

/** Avviso chiesto dall'indirizzo dopo un redirect (`?esito=…`). */
export function avvisoDa({ searchParams }: URL): Avviso | undefined {
  const testo = testi[searchParams.get('esito') ?? ''];
  return testo ? { testo, annulla: searchParams.get('annulla') ?? undefined } : undefined;
}

/** Esito di un'azione partita da un elenco: un redirect (così ricaricare non la ripete) oppure l'avviso da mostrare. */
export function esitoElenco(Astro: AstroGlobal, qui: string): { vai?: string; avviso?: Avviso } {
  const stato = statoDi(Astro.url);
  const su = (collezione: NomeCollezione, id: string, altri: Record<string, string>) => {
    const voce = ancora(collezione, id);
    return { vai: `${indirizzo(qui, stato, { voce, ...altri })}#${voce}` };
  };

  const eliminata = Astro.getActionResult(actions.admin.elimina);
  if (eliminata?.data) return { vai: indirizzo(qui, stato, { esito: 'eliminato', annulla: eliminata.data.codice }) };
  const mostrata = Astro.getActionResult(actions.admin.mostra);
  if (mostrata?.data) return su(mostrata.data.collezione, mostrata.data.id, { esito: mostrata.data.visibile ? 'mostrato' : 'nascosto' });
  const spostata = Astro.getActionResult(actions.admin.sposta);
  if (spostata?.data) return su(spostata.data.collezione, spostata.data.id, { esito: 'spostato' });
  const perData = Astro.getActionResult(actions.admin.perData);
  if (perData?.data) return { vai: indirizzo(qui, stato, { esito: 'perData' }) };
  const duplicata = Astro.getActionResult(actions.admin.duplica);
  if (duplicata?.data) return { vai: `/admin/${duplicata.data.collezione}/${duplicata.data.id}/?esito=duplicato` };
  const ripristinata = Astro.getActionResult(actions.admin.ripristina);
  if (ripristinata?.data) {
    const { collezione, id } = ripristinata.data;
    const voce = ancora(collezione, id);
    return { vai: `${elencoDi(collezioni[collezione])}?voce=${voce}&esito=ripristinato#${voce}` };
  }

  const errore = [eliminata, mostrata, spostata, perData, duplicata, ripristinata].find((r) => r?.error)?.error;
  return { avviso: errore ? { testo: errore.message, errore: true } : avvisoDa(Astro.url) };
}
