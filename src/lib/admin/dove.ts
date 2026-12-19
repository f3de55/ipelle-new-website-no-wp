/** Dove comparirà un evento sul sito, in parole semplici. Usata dal server e, mentre si cambiano le date, dal browser. */
export function dove(inizio: string, fine: string) {
  if (!inizio && !fine) return 'Senza date compare sia in Next sia in Archivio.';
  if (!fine) return 'Senza la data di fine resta sempre in Next.';
  const oggi = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format();
  if (fine < oggi) return 'È già finito: compare in Archivio.';
  const giorno = new Intl.DateTimeFormat('it', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(fine));
  return `Compare in Next fino al ${giorno}, poi passa da solo in Archivio.`;
}
