/** «Fiera Città 2026» → «fiera-citta-2026». Usato dalla dashboard (anteprima) e dal salvataggio. */
export const slugDa = (testo: string) =>
  testo
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
