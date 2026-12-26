const viste = {
  nuovo: ['Nuovo sito', 'Tutta la pagina', 'nuovo/'],
  'nuovo-menu': ['Nuovo sito', 'Menu e pulsante', 'nuovo/', '.nuovo-testata nav, .nuovo-testata .pulsante'],
  'nuovo-fascia': ['Nuovo sito', 'Fascia con la novità', 'nuovo/', '.nuovo-fascia'],
  'nuovo-apertura': ['Nuovo sito', 'Apertura della pagina', 'nuovo/', '.nuovo-hero-testo'],
  'nuovo-galleria': ['Nuovo sito', 'Foto dell’azienda', 'nuovo/', '.nuovo-galleria'],
  'nuovo-recensioni': ['Nuovo sito', 'Recensioni', 'nuovo/', '.nuovo-recensioni'],
  'nuovo-assistente': ['Nuovo sito', 'Assistente', 'nuovo/', '.nuovo-assistente'],
  'nuovo-percorso': ['Nuovo sito', 'Pagina per un visitatore', 'percorso/?n=1'],
  'nuovo-eventi': ['Nuovo sito', 'Calendario degli eventi', 'eventi/', '.calendario'],
  'nuovo-orari': ['Nuovo sito', 'Orari', 'contatti/', '.orari'],
  'nuovo-revisione': ['Nuovo sito', 'Modalità revisione', 'nuovo/?revisione', '.revisione'],
  oggi: ['Sito di oggi', 'Tutta la pagina', 'vecchio/'],
  'oggi-menu': ['Sito di oggi', 'Menu', 'vecchio/', '.vecchio-menu'],
  'oggi-testo': ['Sito di oggi', 'Testo', 'vecchio/', '.vecchio-testo'],
  'oggi-foto': ['Sito di oggi', 'Foto', 'vecchio/', '.vecchio-foto'],
  'oggi-partner': ['Sito di oggi', 'Partner', 'vecchio/', '.vecchio-partner'],
  'oggi-piede': ['Sito di oggi', 'Fondo della pagina', 'vecchio/', '.vecchio-piede'],
  'oggi-errore': ['Sito di oggi', 'Pagina in errore', 'errore/', '.errore'],
  google: ['Google e assistenti AI', 'Google', 'assistente/?n=0'],
  'google-oggi': ['Google e assistenti AI', 'Google, senza di te', 'assistente/?n=0&assente', '.assistente-risultati > :nth-child(-n + 3)'],
  'assistente-1': ['Google e assistenti AI', 'Primo assistente', 'assistente/?n=1'],
  'assistente-1-oggi': ['Google e assistenti AI', 'Primo assistente, senza di te', 'assistente/?n=1&assente', '.assistente-risposta'],
  'assistente-2': ['Google e assistenti AI', 'Secondo assistente', 'assistente/?n=2'],
  'assistente-2-oggi': ['Google e assistenti AI', 'Secondo assistente, senza di te', 'assistente/?n=2&assente', '.assistente-risposta'],
  'assistente-3': ['Google e assistenti AI', 'Terzo assistente', 'assistente/?n=3'],
  'assistente-3-oggi': ['Google e assistenti AI', 'Terzo assistente, senza di te', 'assistente/?n=3&assente', '.assistente-risposta'],
  'mappa-nuovo': ['Mappa del sito', 'Nel nuovo sito', 'mappa/?sito=nuovo'],
  'mappa-oggi': ['Mappa del sito', 'Oggi: non esiste', 'mappa/?sito=oggi'],
  'dashboard-menu': ['Dashboard', 'Menu', 'dashboard/', '.cruscotto-menu'],
  'dashboard-eventi': ['Dashboard', 'Eventi', 'dashboard/', '.cruscotto-nuovo'],
  'dashboard-documenti': ['Dashboard', 'Documenti', 'dashboard/?sezione=documenti', '.cruscotto-elenco'],
  'dashboard-squadra': ['Dashboard', 'Squadra', 'dashboard/?sezione=squadra', '.cruscotto-elenco'],
  'dashboard-domande': ['Dashboard', 'Domande dei clienti', 'dashboard/?sezione=domande', '.cruscotto-grafico'],
  'concorrente-semplice': ['Concorrente', 'Semplice', 'concorrente/?stile=semplice'],
  'concorrente-testo': ['Concorrente', 'Troppo testo', 'concorrente/?stile=testo'],
  'concorrente-scuro': ['Concorrente', 'Scuro e confuso', 'concorrente/?stile=scuro'],
  'concorrente-vecchio': ['Concorrente', 'Vecchio, testi piccoli', 'concorrente/?stile=vecchio'],
  'concorrente-griglia': ['Concorrente', 'Griglia disordinata', 'concorrente/?stile=griglia'],
} satisfies Record<string, [gruppo: string, nome: string, pagina: string, evidenzia?: string]>;

export type ChiaveVista = keyof typeof viste;

export const vista = (chiave: ChiaveVista) => {
  const [gruppo, nome, pagina, evidenzia] = viste[chiave] as [string, string, string, string?];
  return { gruppo, nome, pagina, evidenzia };
};

export const eVista = (chiave: unknown): chiave is ChiaveVista => typeof chiave === 'string' && Object.hasOwn(viste, chiave);

export const gruppi = Map.groupBy(Object.keys(viste) as ChiaveVista[], (chiave) => vista(chiave).gruppo);
