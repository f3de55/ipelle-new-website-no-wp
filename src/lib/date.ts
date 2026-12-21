const dataRoma = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' });
let giorno = { scade: 0, data: '' };

export function oggi() {
  const ora = Date.now();
  if (ora >= giorno.scade) giorno = { scade: ora + 1000, data: dataRoma.format(ora) };
  return giorno.data;
}

export const dataBreve = (iso: string | null) => (iso ? iso.split('-').reverse().join('/') : '');
