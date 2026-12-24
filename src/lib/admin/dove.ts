import { oggi } from '../date';

export function dove(inizio: string, fine: string, inArrivo: boolean) {
  if (inArrivo) return 'È sempre il primo, sia in Next sia in Archivio, con l’etichetta al posto di date e luogo.';
  if (!inizio && !fine) return 'Senza date compare sia in Next sia in Archivio.';
  if (!fine) return 'Senza la data di fine resta sempre in Next.';
  if (fine < oggi()) return 'È già finito: compare in Archivio.';
  const giorno = new Intl.DateTimeFormat('it', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(fine));
  return `Compare in Next fino al ${giorno}, poi passa da solo in Archivio.`;
}
