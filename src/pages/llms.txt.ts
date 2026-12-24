import type { APIRoute } from 'astro';
import { azienda, contatti, indirizzo, menu } from '../i18n/comuni';
import type { Lingua } from '../i18n/lingue';
import home from '../i18n/pagine/home';
import { pagine, percorso } from '../i18n/rotte';
import { seo } from '../i18n/seo';
import { leggi, prodottoUnico, pubblicati } from '../lib/contenuti';
import { eventiPubblicati, urlEvento } from '../lib/eventi';
import { seoVoce } from '../lib/seo';
import { testoSemplice } from '../lib/testo';

export const GET: APIRoute = async ({ site }) => {
  const assoluto = (p: string) => new URL(p, site).href;
  const voce = (nome: string, url: string, descrizione?: string) => `- [${nome}](${assoluto(url)})${descrizione ? `: ${descrizione}` : ''}`;

  async function sezione(lingua: Lingua) {
    const [servizi, categorie, prodotti, eventi] = await Promise.all([
      pubblicati('servizi', lingua),
      pubblicati('categorie', lingua),
      pubblicati('prodotti', lingua),
      eventiPubblicati(lingua),
    ]);
    const tutti = await leggi('prodotti');
    const it = lingua === 'it';
    return [
      `## ${it ? 'Competenze' : 'Expertise'}`,
      ...azienda.competenze[lingua].map((c) => `- ${c}`),
      '',
      `## ${it ? 'Servizi' : 'Services'}`,
      ...servizi.map((s) => voce(`${s.nome}: ${s.titolo}`, percorso('servizio', lingua, s.slug), seoVoce(s).descrizione)),
      '',
      `## ${it ? 'Prodotti' : 'Products'}`,
      ...categorie.filter((c) => !prodottoUnico(tutti, c.id, lingua)).map((c) => voce(c.nome, percorso('categoria', lingua, c.slug), seoVoce(c).descrizione)),
      ...prodotti.map((p) => voce(p.nome, percorso('prodotto', lingua, p.slug), seoVoce(p).descrizione)),
      '',
      `## ${it ? 'Fiere ed eventi' : 'Trade fairs and events'}`,
      ...eventi.map((e) => voce(e[lingua]!.titolo, urlEvento(e, lingua)!, e[lingua]!.breve || seoVoce(e[lingua]!).descrizione)),
      '',
      `## ${it ? 'Pagine' : 'Pages'}`,
      ...menu.map(({ pagina, etichetta }) => voce(etichetta[lingua], pagine[pagina][lingua], seo[pagina][lingua].descrizione)),
      '',
      `## ${it ? 'Domande frequenti' : 'Frequently asked questions'}`,
      ...home[lingua].faq.flatMap(({ domanda, risposta }) => ['', `### ${domanda}`, '', testoSemplice(risposta)]),
    ].join('\n');
  }

  const testo = `# ${azienda.nome} (${contatti.ragioneSociale})

> ${azienda.presentazione.it}

${azienda.presentazione.en}

- ${azienda.slogan}
- Anno di nascita / Founded: ${azienda.fondazione}
${[azienda.fondatore, azienda.socia].map(({ nome, ruolo }) => `- ${ruolo.it} / ${ruolo.en}: ${nome}`).join('\n')}
- Sede / Headquarters: ${indirizzo.join(', ')}, Italia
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
