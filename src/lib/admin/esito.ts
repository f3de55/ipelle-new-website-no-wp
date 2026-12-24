import { actions } from 'astro:actions';
import type { AstroGlobal } from 'astro';
import type { NomeCollezione } from '../modello';
import { ancora, collezioni, elencoDi } from './schema';
import { indirizzo, statoDi } from './sfoglia';

export interface Avviso {
  testo: string;
  errore?: boolean;
  annulla?: string;
}

const testi: Record<string, string> = {
  salvato: 'Salvato.',
  eliminato: 'Spostato nel cestino: sul sito non si vede più.',
  distrutto: 'Eliminato per sempre.',
  svuotato: 'Il cestino è vuoto.',
  ripristinato: 'Ripristinato.',
  mostrato: 'Ora è visibile sul sito.',
  nascosto: 'Nascosto: sul sito non si vede più.',
  duplicato: 'Copia creata, per ora nascosta: modificala e rendila visibile.',
  spostato: 'Ordine salvato.',
  perData: 'Gli eventi sono di nuovo in ordine di data.',
};

export function avvisoDa({ searchParams }: URL): Avviso | undefined {
  const testo = testi[searchParams.get('esito') ?? ''];
  return testo ? { testo, annulla: searchParams.get('annulla') ?? undefined } : undefined;
}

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

  const distrutta = Astro.getActionResult(actions.admin.eliminaPerSempre);
  if (distrutta?.data) return { vai: indirizzo(qui, stato, { esito: 'distrutto' }) };
  const svuotato = Astro.getActionResult(actions.admin.svuotaCestino);
  if (svuotato?.data) return { vai: indirizzo(qui, stato, { esito: 'svuotato' }) };

  const errore = [eliminata, mostrata, spostata, perData, duplicata, ripristinata, distrutta, svuotato].find((r) => r?.error)?.error;
  return { avviso: errore ? { testo: errore.message, errore: true } : avvisoDa(Astro.url) };
}
