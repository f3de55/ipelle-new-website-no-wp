export const lingue = ['it', 'en'] as const;

export type Lingua = (typeof lingue)[number];

export const linguaPredefinita: Lingua = 'it';

/**
 * Testi statici in tutte le lingue. L'italiano ne stabilisce la forma: a ogni altra lingua TypeScript
 * fa mancare o avanzare le stesse chiavi, quindi un testo non può restare senza traduzione. Una lingua
 * aggiunta a `lingue` diventa obbligatoria in tutti i file di testi.
 */
export const traduzioni = <T>(testi: { it: T } & { [L in Exclude<Lingua, 'it'>]: NoInfer<T> }): Record<Lingua, T> => testi;

export const datiLingua: Record<Lingua, { codice: string; locale: string; nome: string; bandiera: string }> = {
  it: { codice: 'IT', locale: 'it-IT', nome: 'Italiano', bandiera: '/media/bandiere/it.svg' },
  en: { codice: 'EN', locale: 'en-US', nome: 'English', bandiera: '/media/bandiere/en.svg' },
};
