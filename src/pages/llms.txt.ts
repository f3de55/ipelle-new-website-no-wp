import type { APIRoute } from 'astro';
import { azienda, contatti, menu } from '../i18n/comuni';
import type { Lingua } from '../i18n/lingue';
import { pagine, percorso } from '../i18n/rotte';
import { seo } from '../i18n/seo';
import { pubblicati } from '../lib/contenuti';
import { seoVoce } from '../lib/seo';

/** /llms.txt (llmstxt.org): chi è I.Pelle² e quali pagine leggere, per gli assistenti AI. Generato dai contenuti. */
export const GET: APIRoute = async ({ site }) => {
  const assoluto = (p: string) => new URL(p, site).href;
  const voce = (nome: string, url: string, descrizione?: string) => `- [${nome}](${assoluto(url)})${descrizione ? `: ${descrizione}` : ''}`;

  async function sezione(lingua: Lingua) {
    const [servizi, categorie, prodotti] = await Promise.all([pubblicati('servizi', lingua), pubblicati('categorie', lingua), pubblicati('prodotti', lingua)]);
    const it = lingua === 'it';
    return [
      `## ${it ? 'Servizi' : 'Services'}`,
      ...servizi.map((s) => voce(`${s.nome}: ${s.titolo}`, percorso('servizio', lingua, s.slug), seoVoce(s).descrizione)),
      '',
      `## ${it ? 'Prodotti' : 'Products'}`,
      ...categorie.map((c) => voce(c.nome, percorso('categoria', lingua, c.slug), c.seo.descrizione)),
      ...prodotti.map((p) => voce(p.nome, percorso('prodotto', lingua, p.slug), seoVoce(p).descrizione)),
      '',
      `## ${it ? 'Pagine' : 'Pages'}`,
      ...menu.map(({ pagina, etichetta }) => voce(etichetta[lingua], pagine[pagina][lingua], seo[pagina][lingua].descrizione)),
    ].join('\n');
  }

  const testo = `# ${azienda.nome} (${contatti.ragioneSociale})

> ${azienda.presentazione.it}

${azienda.presentazione.en}

- ${azienda.slogan}
- Sede / Headquarters: ${contatti.indirizzo.join(', ')}, Italia
- Telefono / Phone: ${contatti.telefono.numero} · Mobile: ${contatti.cellulare.numero}
- E-mail: ${contatti.email}
- REA MI ${contatti.rea} · C.F. ${contatti.codiceFiscale}
- Lingue del sito / Site languages: italiano (${assoluto(pagine.home.it)}), English (${assoluto(pagine.home.en)})

${await sezione('it')}

# English

${await sezione('en')}
`;
  return new Response(testo, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
