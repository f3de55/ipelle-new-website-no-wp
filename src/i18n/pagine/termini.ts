import { traduzioni } from '../lingue';

const commons = 'https://commons.wikimedia.org/wiki/File:';
const flickr = 'https://www.flickr.com/photos/';
const foto: [evento: string, autore: string, fonte: string, licenza?: 'by/2.0' | 'by-sa/2.0' | 'by-sa/4.0'][] = [
  ['Klimahouse', 'Messe Bozen/Fiera Bolzano', `${commons}Klimahouse-Messehalle.jpg`, 'by-sa/4.0'],
  ['CWIEME Berlin', 'Kasa Fue', `${commons}Messe_Berlin_2022.jpg`, 'by-sa/4.0'],
  ['Ecomondo', 'Samuele2002', `${commons}Rimini_-_ingresso_palafiera-2.jpg`, 'by-sa/4.0'],
  ['Chillventa', 'LGEPR', `${flickr}32985045@N08/30434536307`, 'by/2.0'],
  ['Tuttofood', 'br1dotcom', `${flickr}21394564@N04/5701525848`, 'by/2.0'],
  ['Smart Building', 'Goldmund100', `${flickr}13016192@N00/5475525489`, 'by-sa/2.0'],
  ['Host', 'Goldmund100', `${flickr}13016192@N00/5475525487`, 'by-sa/2.0'],
  ['ISH', 'Messe Frankfurt GmbH', 'https://ish.messefrankfurt.com/frankfurt/en/press/press-material.html'],
  ['SPS Italia', 'Messe Frankfurt Italia', 'https://spsitalia.it.messefrankfurt.com/parma/en/press/photos.html'],
];
const link = (url: string, testo: string) => `<a href="${url}" target="_blank" rel="noopener">${testo}</a>`;
const crediti = foto
  .map(([evento, autore, fonte, licenza]) => {
    const nome = licenza && link(`https://creativecommons.org/licenses/${licenza}/`, `CC ${licenza.toUpperCase().replace('/', ' ')}`);
    return `<li>${evento}: ${link(fonte, autore)}${nome ? `, ${nome}` : ''}</li>`;
  })
  .join('');

export default traduzioni({
  it: {
    titolo: 'I nostri termini e condizioni',
    sottotitolo: 'Le condizioni d’uso del nostro sito e i tuoi diritti come utente.',
    testo: `<ol><li><strong>Introduzione</strong><br>Il sito iPelle.eu è un sito web informativo che presenta anche prodotti. L’accesso e l’uso del sito sono regolati dai presenti Termini e Condizioni.</li><li><strong>Natura del Servizio</strong><br>Il sito ha una funzione puramente informativa e presenta i prodotti disponibili ma non effettua vendite online. Le informazioni sui prodotti sono fornite a titolo informativo e non costituiscono un’offerta di vendita. <br>Gli utenti interessati possono contattare l’azienda per maggiori dettagli.</li><li><strong>Proprietà Intellettuale</strong><br>Tutti i contenuti del sito (testi, immagini, loghi) sono di proprietà di I.Pelle² S.R.L.S. e ne è vietata la riproduzione senza autorizzazione.</li><li><strong>Limitazione di Responsabilità</strong><br>I.Pelle² S.R.L.S. non garantisce che le informazioni sui prodotti siano sempre aggiornate, esatte o prive di errori. L’azienda si riserva il diritto di modificarle senza preavviso e non è responsabile di eventuali danni derivanti dall’affidamento alle informazioni presenti sul sito.</li><li><strong>Link a Terze Parti</strong><br>Il sito potrebbe contenere link ad altri siti web. I.Pelle² S.R.L.S. non è responsabile per i contenuti di tali siti esterni.</li><li><strong>Modifiche ai Termini</strong><br>L’azienda si riserva il diritto di modificare questi Termini e Condizioni in qualsiasi momento. Gli utenti sono invitati a consultarli periodicamente.</li><li><strong>Crediti fotografici</strong><br>Le foto seguenti, nelle pagine degli eventi, appartengono ai rispettivi autori e fanno eccezione al punto 3. Sono ridimensionate e ritagliate.<ul>${crediti}</ul></li></ol>`,
    chiusura: '<p>Per ulteriori informazioni, contattaci a <a href="mailto:pellegrino@ipelle.eu">pellegrino@ipelle.eu</a>.</p>',
  },
  en: {
    titolo: 'Our Terms and Conditions',
    sottotitolo: 'The terms of use of our website and your rights as a user.',
    testo: `<ol><li><strong>Introduction</strong><br>The iPelle.eu website is an informational website that also showcases products. Access to and use of the website are governed by these Terms and Conditions.</li><li><strong>Nature of the Service</strong><br>The website serves a purely informational purpose and displays available products but does not conduct online sales. Product information is provided for informational purposes only and does not constitute an offer for sale.<br>Users who are interested may contact the company for further details.</li><li><strong>Intellectual Property</strong><br>All website content (texts, images, logos) is the property of I.Pelle² S.R.L.S. and may not be reproduced without authorization.</li><li><strong>Limitation of Liability</strong><br>I.Pelle² S.R.L.S. does not guarantee that product information is always up to date, accurate, or free of errors. The company reserves the right to modify such information without prior notice and is not responsible for any damages resulting from reliance on the information available on the website.</li><li><strong>Third-Party Links</strong><br>The website may contain links to other websites. I.Pelle² S.R.L.S. is not responsible for the content of such external sites.</li><li><strong>Changes to the Terms</strong><br>The company reserves the right to modify these Terms and Conditions at any time. Users are encouraged to review them periodically.</li><li><strong>Photo credits</strong><br>The following photos, on the event pages, belong to their respective authors and are an exception to point 3. They have been resized and cropped.<ul>${crediti}</ul></li></ol>`,
    chiusura: '<p>For further information, contact us at <a href="mailto:pellegrino@ipelle.eu">pellegrino@ipelle.eu</a>.</p>',
  },
});
