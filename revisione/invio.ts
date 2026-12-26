import { PEZZO } from './limiti';

export interface FileArrivato {
  nome: string;
  url: string;
}

interface Tempi {
  apertura?: number;
  velocita?: number;
}

interface Segnali {
  inizia: (file: File) => void;
  finito: (file: File, arrivato: FileArrivato, millisecondi: number) => void;
  avanza: (quota: number, resta: number | undefined) => void;
}

const INDIRIZZO = '/admin/revisione/invia/';
const TEMPI = 'revisione-tempi';
const TENTATIVI = 4;
const UNITA = 256 * 1024;
const DURATA_PEZZO = 4000;

export class Fallito extends Error {}

const tempi: Tempi = JSON.parse(localStorage.getItem(TEMPI) ?? '{}');

function misura(quale: keyof Tempi, valore: number) {
  const prima = tempi[quale];
  tempi[quale] = prima ? (prima + valore) / 2 : valore;
  localStorage.setItem(TEMPI, JSON.stringify(tempi));
}

const chiama = <T>(metodo: string, corpo: XMLHttpRequestBodyInit, intestazioni: Record<string, string>, caricati?: (byte: number) => void) =>
  new Promise<T>((riuscito, fallito) => {
    const richiesta = new XMLHttpRequest();
    richiesta.open(metodo, INDIRIZZO);
    for (const [nome, valore] of Object.entries(intestazioni)) richiesta.setRequestHeader(nome, valore);
    if (caricati) richiesta.upload.addEventListener('progress', (e) => caricati(e.loaded));
    richiesta.addEventListener('error', () => fallito(new Error('Rete')));
    richiesta.addEventListener('load', () => {
      if (new URL(richiesta.responseURL).pathname !== INDIRIZZO)
        return fallito(new Fallito('Sessione scaduta: accedi di nuovo in un’altra scheda, poi premi Invia.'));
      try {
        const dati = JSON.parse(richiesta.responseText);
        if (richiesta.status < 400) riuscito(dati);
        else fallito(new Fallito(dati.errore));
      } catch (e) {
        fallito(e);
      }
    });
    richiesta.send(corpo);
  });

export const manda = <T>(dati: unknown) => chiama<T>('POST', JSON.stringify(dati), { 'Content-Type': 'application/json' });

export async function caricaFile(files: File[], pagina: string, { inizia, finito, avanza }: Segnali) {
  const partenza = performance.now();
  let daAprire = files.length;
  let byteDopo = files.reduce((somma, f) => somma + f.size, 0);
  let passo: { da: number; peso: number; caricati: number } | undefined;
  let quota = 0;

  function resta() {
    const { apertura, velocita } = tempi;
    const trascorso = passo ? performance.now() - passo.da : 0;
    if ((daAprire && !apertura) || (byteDopo && !velocita) || !passo) return;
    const aperture = daAprire * (apertura ?? 0);
    const dopo = byteDopo / (velocita ?? 1);
    if (!passo.peso) return Math.max(0, aperture - trascorso) + dopo;
    const attese = [velocita ? passo.peso / velocita : 0, passo.caricati ? (trascorso * passo.peso) / passo.caricati : 0];
    if (!Math.max(...attese)) return;
    return aperture + Math.max(0, Math.max(...attese) - trascorso) + dopo;
  }

  const orologio = setInterval(() => {
    const manca = resta();
    const trascorso = performance.now() - partenza;
    if (manca !== undefined) quota = Math.max(quota, Math.min(0.99, trascorso / (trascorso + manca)));
    avanza(quota, manca);
  }, 250);

  async function carica(file: File) {
    const inizio = performance.now();
    passo = { da: inizio, peso: 0, caricati: 0 };
    const { sessione } = await manda<{ sessione: string }>({
      tipo: 'file',
      pagina,
      nome: file.name,
      formato: file.type || 'application/octet-stream',
      peso: file.size,
    });
    misura('apertura', performance.now() - inizio);
    daAprire--;
    const altri = byteDopo - file.size;
    let da = 0;
    for (let falliti = 0; ;) {
      const misurato = Math.round(((tempi.velocita ?? 0) * DURATA_PEZZO) / UNITA) * UNITA;
      const pezzo = file.slice(da, falliti ? da : da + Math.min(PEZZO, Math.max(UNITA, misurato)));
      const questo = { da: performance.now(), peso: pezzo.size, caricati: 0 };
      passo = falliti ? undefined : questo;
      byteDopo = altri + file.size - da - pezzo.size;
      try {
        const esito = await chiama<{ arrivati?: number; file?: FileArrivato }>(
          'PUT',
          pezzo,
          { 'Content-Type': 'application/octet-stream', 'X-Sessione': sessione, 'X-Da': String(da), 'X-Peso': String(file.size) },
          (byte) => (questo.caricati = Math.min(byte, pezzo.size)),
        );
        if (pezzo.size >= UNITA || (pezzo.size && !tempi.velocita)) misura('velocita', pezzo.size / (performance.now() - questo.da));
        if (esito.file) return finito(file, esito.file, performance.now() - inizio);
        da = esito.arrivati ?? 0;
        falliti = 0;
      } catch (e) {
        passo = undefined;
        if (++falliti >= TENTATIVI) throw e;
        await new Promise((r) => setTimeout(r, 1000 * falliti));
      }
    }
  }

  try {
    for (const file of files) {
      inizia(file);
      await carica(file);
    }
  } finally {
    clearInterval(orologio);
  }
}

export function durata(millisecondi: number, circa = false) {
  const esatti = Math.max(1, Math.round(millisecondi / 1000));
  const passo = !circa || esatti < 20 ? 1 : esatti < 120 ? 5 : 60;
  const secondi = Math.round(esatti / passo) * passo;
  const parti = [
    [Math.floor(secondi / 3600), 'hour'],
    [Math.floor(secondi / 60) % 60, 'minute'],
    [secondi % 60, 'second'],
  ] as const;
  const scritte = parti.filter(([n]) => n).map(([n, unit]) => n.toLocaleString('it', { style: 'unit', unit, unitDisplay: 'long' }));
  return new Intl.ListFormat('it').format(scritte);
}
