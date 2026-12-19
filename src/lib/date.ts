// Date degli eventi: funzioni pure, usate dal sito, dalla dashboard e dal browser.

const dataRoma = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' });
let giorno = { scade: 0, data: '' };

/** Data di oggi a Roma (`2026-12-19`), ricalcolata al massimo una volta al secondo: con migliaia di eventi la si chiede per ognuno. */
export function oggi() {
  const ora = Date.now();
  if (ora >= giorno.scade) giorno = { scade: ora + 1000, data: dataRoma.format(ora) };
  return giorno.data;
}

/** «2026-12-19» → «19/12/2026». */
export const dataBreve = (iso: string | null) => (iso ? iso.split('-').reverse().join('/') : '');
