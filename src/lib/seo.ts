import type { Seo } from '../i18n/seo';
import { url, type Immagine } from './immagini';

const SITO = 'I.Pelle 2 s.r.l.s – Precisione e Innovazione nell’Industria Metalmeccanica';

export const testoSemplice = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export function seoVoce(
  voce: { seo: { titolo?: string; descrizione?: string }; nome?: string; titolo?: string; contenuto?: string; descrizione?: string },
  immagine?: Immagine,
): Seo {
  const nome = voce.nome ?? voce.titolo ?? '';
  const titolo = voce.seo.titolo || `${nome} - ${SITO}`;
  const descrizione = voce.seo.descrizione || testoSemplice(voce.contenuto ?? voce.descrizione ?? '').slice(0, 155) || undefined;
  return {
    titolo,
    descrizione,
    ogTipo: 'article',
    ogTitolo: titolo,
    ogDescrizione: descrizione,
    ogImmagine: immagine && url(immagine, 1440),
    ogImmagineAlt: nome,
  };
}
