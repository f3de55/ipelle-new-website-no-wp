import { marchio, type Seo } from '../i18n/seo';
import { url, type Immagine } from './immagini';

const MAX_DESCRIZIONE = 160;

export const testoSemplice = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s([.,;:!?»”])/g, '$1')
    .trim();

/** Descrizione per Google: le frasi intere che stanno in 160 caratteri, altrimenti taglio a parola con «…». */
export function riassunto(testo: string, max = MAX_DESCRIZIONE) {
  if (testo.length <= max) return testo;
  const frasi = testo.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [];
  let esito = '';
  for (const frase of frasi) {
    if ((esito + frase).trim().length > max) break;
    esito += frase;
  }
  if (esito.trim().length >= max / 2) return esito.trim();
  return `${testo
    .slice(0, max - 1)
    .replace(/\s+\S*$/, '')
    .replace(/[,;:]$/, '')}…`;
}

/** Titolo con il marchio in coda, se non c'è già. */
export const conMarchio = (titolo: string) => (/I\.?\s?Pelle/i.test(titolo) ? titolo : `${titolo} | ${marchio}`);

export function seoVoce(
  voce: { seo: { titolo?: string; descrizione?: string }; nome?: string; titolo?: string; contenuto?: string; descrizione?: string; sottotitolo?: string },
  immagine?: Immagine,
): Seo {
  const nome = voce.nome ?? voce.titolo ?? '';
  const titolo = conMarchio(voce.seo.titolo || nome);
  const descrizione = voce.seo.descrizione || riassunto(testoSemplice(voce.contenuto || voce.descrizione || voce.sottotitolo || '')) || undefined;
  return {
    titolo,
    descrizione,
    ogTipo: 'article',
    ogImmagine: immagine && url(immagine, 1440),
    ogImmagineAlt: nome,
  };
}
