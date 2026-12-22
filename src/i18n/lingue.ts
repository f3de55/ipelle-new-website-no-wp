export const lingue = ['it', 'en'] as const;

export type Lingua = (typeof lingue)[number];

export const linguaPredefinita: Lingua = 'it';

export const linguaDi = (percorso: string): Lingua => lingue.find((l) => l !== linguaPredefinita && percorso.startsWith(`/${l}/`)) ?? linguaPredefinita;

export const traduzioni = <T>(testi: { it: T } & { [L in Exclude<Lingua, 'it'>]: NoInfer<T> }): Record<Lingua, T> => testi;

export const datiLingua: Record<Lingua, { codice: string; locale: string; nome: string; bandiera: string }> = {
  it: { codice: 'IT', locale: 'it-IT', nome: 'Italiano', bandiera: '/media/bandiere/it.svg' },
  en: { codice: 'EN', locale: 'en-US', nome: 'English', bandiera: '/media/bandiere/en.svg' },
};
