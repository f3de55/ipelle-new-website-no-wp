// Mette in ritagli-immagini.json le foto rielaborate a mano: node scripts/applica-rielaborate.mjs "<cartella delle PNG>"
// (dalla radice del progetto). Le PNG si chiamano per soggetto e dispositivo: *-desktop, *-desktop-1440, *-tablet, *-tablet-piccolo, *-mobile.
import sharp from 'sharp';
import fs from 'node:fs';
import crypto from 'node:crypto';

if (!process.argv[2]) throw new Error('Indica la cartella delle PNG rielaborate.');
const CARTELLA = process.argv[2].replace(/[\\/]*$/, '/');
const JSON_PATH = 'src/data/ritagli-immagini.json';
const USCITA = 'public/media/ritagli/';
const manifest = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
const registro = [];
const usati = new Set();

// Se accanto al file c'è la versione «-v2» (rifatta dopo), vale quella.
function scegli(file) {
  const v2 = file.replace(/\.png$/, '-v2.png');
  return fs.existsSync(CARTELLA + v2) ? v2 : file;
}

// conAlpha: le card degli eventi sono loghi su fondo trasparente, lì la trasparenza va tenuta.
async function esporta(file, nome, conAlpha = false) {
  usati.add(scegli(file));
  file = scegli(file);
  const base = sharp(CARTELLA + file);
  const buffer = await (conAlpha ? base : base.removeAlpha()).webp({ quality: 84, alphaQuality: 100, effort: 6 }).toBuffer();
  const { width, height } = await sharp(buffer).metadata();
  const hash = crypto.createHash('sha1').update(buffer).digest('hex').slice(0, 12);
  const src = `/media/ritagli/${nome}-${hash}-${width}x${height}.webp`;
  fs.writeFileSync('public' + src, buffer);
  return { src, larghezza: width, altezza: height };
}

const variante = (dispositivo, media, immagine) => ({ dispositivo, media, manuale: true, immagini: [immagine] });

// Banner delle pagine interne: da 768px, mai su mobile (lì resta la grafica nera a diagonali).
async function bannerInterno(prefisso, nome, chiavi) {
  const [piccolo, tablet, d1440, desktop] = await Promise.all([
    esporta(`${prefisso}-tablet-piccolo.png`, nome + '-tablet-piccolo'),
    esporta(`${prefisso}-tablet.png`, nome + '-tablet'),
    esporta(`${prefisso}-desktop-1440.png`, nome + '-desktop-1440'),
    esporta(`${prefisso}-desktop.png`, nome + '-desktop'),
  ]);
  const varianti = [
    variante('tablet', '(min-width: 768px) and (max-width: 899px)', piccolo),
    variante('tablet', '(min-width: 900px) and (max-width: 1024px)', tablet),
    variante('desktop', '(min-width: 1025px) and (max-width: 1440px)', d1440),
    variante('desktopLargo', '(min-width: 1441px)', desktop),
  ];
  for (const k of chiavi) {
    if (!(k in manifest) && !k.endsWith(':')) throw new Error('chiave sconosciuta ' + k);
    manifest[k] = varianti;
    registro.push(`${prefisso} -> ${k}`);
  }
}

// Card di prodotti e categorie (+ mobile 2:1 se c'è il file).
async function card(prefisso, nome, chiavi, { mobile }) {
  const [piccolo, tablet, desktop] = await Promise.all([
    esporta(`${prefisso}-card-tablet-piccolo.png`, nome + '-card-tablet-piccolo'),
    esporta(`${prefisso}-card-tablet.png`, nome + '-card-tablet'),
    esporta(`${prefisso}-card-desktop.png`, nome + '-card-desktop'),
  ]);
  const mob = mobile ? await esporta(`${prefisso}-card-mobile.png`, nome + '-card-mobile') : null;
  for (const k of chiavi) {
    const vecchie = manifest[k];
    if (!vecchie) throw new Error('chiave sconosciuta ' + k);
    const mobileVecchio = vecchie.filter((v) => v.dispositivo === 'mobile' && !v.manuale);
    manifest[k] = [
      mob ? variante('mobile', '(max-width: 550px)', mob) : mobileVecchio[0],
      variante('tablet', '(min-width: 551px) and (max-width: 899px)', piccolo),
      variante('tablet', '(min-width: 900px) and (max-width: 1024px)', tablet),
      variante('desktop', '(min-width: 1025px)', desktop),
    ];
    registro.push(`${prefisso}-card -> ${k}${mob ? ' (con mobile)' : ' (mobile invariato)'}`);
  }
}

// Foto nella pagina del prodotto (scheda).
async function scheda(file, nome, chiavi) {
  const img = await esporta(file, nome);
  for (const k of chiavi) {
    manifest[k] = [variante('desktop', 'all', img)];
    registro.push(`${file} -> ${k}`);
  }
}

const H = 'hero:/media/';
await bannerInterno('azienda-banner', 'azienda-banner', [`${H}pagine/azienda-hero:/azienda/`, `${H}pagine/azienda-hero:/en/company/`]);
await bannerInterno('servizi-banner', 'servizi-banner', [`${H}pagine/servizi-hero:/servizi/`, `${H}pagine/servizi-hero:/en/services/`]);
await bannerInterno('prodotti-banner', 'prodotti-banner', [`${H}pagine/prodotti-hero:/prodotti/`, `${H}pagine/prodotti-hero:/en/products/`]);
await bannerInterno('eventi-banner', 'eventi-banner', [
  `${H}pagine/eventi-hero:/eventi/`, `${H}pagine/eventi-hero:/eventi/categoria/next/`, `${H}pagine/eventi-hero:/eventi/categoria/archivio/`,
  `${H}pagine/eventi-hero:/en/events/`, `${H}pagine/eventi-hero:/en/events/category/next/`, `${H}pagine/eventi-hero:/en/events/category/archive/`,
]);
await bannerInterno('legale-banner-privacy-termini-cookie-404', 'legale-banner', [
  `${H}pagine/legale-hero:/privacy-policy/`, `${H}pagine/legale-hero:/termini-e-condizioni/`,
  `${H}pagine/legale-hero:/en/privacy-policy/`, `${H}pagine/legale-hero:/en/terms-and-conditions/`,
  `${H}pagine/legale-hero:`, // cookie policy, 404 e ogni altra pagina senza percorso proprio
]);
await bannerInterno('categoria-sistemi-sanificazione-banner', 'categoria-sistemi-sanificazione-banner', [
  `${H}categorie/sistemi-sanificazione-sfondo:/categoria-prodotto/01-sistemi-sanificazione/`,
  `${H}categorie/sistemi-sanificazione-sfondo:/en/product-category/01-sanitization-systems/`,
]);
for (const [s, it, en] of [
  ['engineering', 'engineering', 'engineering'], ['marketing', 'marketing', 'marketing'], ['sales', 'sales', 'sales'],
  ['procurement', 'procurement', 'procurement'], ['business-development', 'business-development', 'business-development'],
]) {
  await bannerInterno(`servizio-${s}`, `servizio-${s}`, [`${H}servizi/${s}:/servizio/${it}/`, `${H}servizi/${s}:/en/service/${en}/`]);
}

// Home: banner con mobile, tablet piccolo, tablet e desktop; la Home usa l'immagine anche su telefono.
{
  const [mobile, piccolo, tablet, desktop] = await Promise.all([
    esporta('home-banner-mobile.png', 'home-banner-mobile'),
    esporta('home-banner-tablet-piccolo.png', 'home-banner-tablet-piccolo'),
    esporta('home-banner-tablet.png', 'home-banner-tablet'),
    esporta('home-banner-desktop.png', 'home-banner-desktop'),
  ]);
  const varianti = [
    variante('mobile', '(max-width: 550px)', mobile),
    variante('mobile', '(min-width: 551px) and (max-width: 767px)', piccolo),
    variante('tablet', '(min-width: 768px) and (max-width: 899px)', piccolo),
    variante('tablet', '(min-width: 900px) and (max-width: 1024px)', tablet),
    variante('desktop', '(min-width: 1025px)', desktop),
  ];
  for (const k of ['home:/media/pagine/home-hero:/', 'home:/media/pagine/home-hero:/en/']) {
    manifest[k] = varianti;
    registro.push(`home-banner-* -> ${k}`);
  }
}

await card('prodotto-sanificazione-ambientale-e-categoria-sistemi-sanificazione', 'sanificazione', ['prodotto:/media/prodotti/sanificazione-ambientale:', 'prodotto:/media/categorie/sistemi-sanificazione:'], { mobile: true });
await card('prodotto-e-categoria-elettronica', 'elettronica', ['prodotto:/media/prodotti/elettronica:', 'prodotto:/media/categorie/elettronica:'], { mobile: false });
await card('prodotto-ventilatori', 'ventilatori', ['prodotto:/media/prodotti/ventilatori:'], { mobile: true });
await scheda('prodotto-ventilatori-scheda.png', 'scheda-ventilatori', ['scheda:/media/prodotti/ventilatori:']);
await scheda('prodotto-sanificazione-ambientale-e-categoria-sistemi-sanificazione-scheda.png', 'scheda-sanificazione-ambientale', ['scheda:/media/prodotti/sanificazione-ambientale:']);


// Categorie (banner) con le loro card.
const categorie = [
  ['meccanica-specializzata', '02-meccanica-specializzata', '02-specialized-mechanics'],
  ['interruttori', '03-interruttori', '03-switches'],
  ['elettronica', '04-elettronica', '04-electronics'],
  ['apparati-ventilanti', '05-apparati-ventilanti', '05-ventilation-systems'],
];
for (const [c, it, en] of categorie) {
  await bannerInterno(`categoria-${c}-banner`, `categoria-${c}-banner`, [
    `${H}categorie/${c}-sfondo:/categoria-prodotto/${it}/`,
    `${H}categorie/${c}-sfondo:/en/product-category/${en}/`,
  ]);
}
await card('categoria-apparati-ventilanti', 'categoria-apparati-ventilanti', ['prodotto:/media/categorie/apparati-ventilanti:'], { mobile: true });
await card('categoria-interruttori', 'categoria-interruttori', ['prodotto:/media/categorie/interruttori:'], { mobile: true });
await card('categoria-meccanica-specializzata', 'categoria-meccanica-specializzata', ['prodotto:/media/categorie/meccanica-specializzata:'], { mobile: true });
await card('prodotto-interruttori', 'prodotto-interruttori', ['prodotto:/media/prodotti/interruttori:'], { mobile: true });
await card('prodotto-meccanica-specializzata', 'prodotto-meccanica-specializzata', ['prodotto:/media/prodotti/meccanica-specializzata:'], { mobile: true });

// Servizio Prototyping e Contatti.
await bannerInterno('servizio-prototyping', 'servizio-prototyping', [`${H}servizi/prototyping:/servizio/prototyping/`, `${H}servizi/prototyping:/en/service/prototyping/`]);
await bannerInterno('contatti-banner', 'contatti-banner', [`${H}pagine/mappa:/contatti/`, `${H}pagine/mappa:/en/contacts/`]);

// Eventi: banner della pagina (tutte le chiavi dell'evento, anche in inglese). Le card evento (`evento-*-card-*`) non si usano:
// sono foto intere con i lati vuoti e la card vuole la foto a tutta larghezza, ritagliata dall'originale.
const slugEventi = [...new Set(fs.readdirSync(CARTELLA).map((f) => f.match(/^evento-(.+?)-(?:banner|card)-/)?.[1]).filter(Boolean))];
for (const slug of slugEventi) {
  const chiavi = Object.keys(manifest).filter((k) => k.startsWith(`${H}eventi/${slug}-sfondo:`));
  if (!chiavi.length) throw new Error('evento senza chiavi: ' + slug);
  await bannerInterno(`evento-${slug}-banner`, `evento-${slug}-banner`, chiavi);
}

// Schede prodotto: tre versioni se ci sono (telefono, tablet, desktop), altrimenti la sola desktop per tutte le larghezze.
for (const [file, nome, src] of [
  ['prodotto-elettronica-scheda', 'scheda-elettronica', 'elettronica'],
  ['prodotto-interruttori-scheda', 'scheda-interruttori', 'interruttori'],
  ['prodotto-meccanica-specializzata-scheda', 'scheda-meccanica-specializzata', 'meccanica-specializzata'],
]) {
  const [mob, tablet, desktop] = await Promise.all([
    esporta(`${file}-mobile.png`, nome + '-mobile'),
    esporta(`${file}-tablet.png`, nome + '-tablet'),
    esporta(`${file}.png`, nome),
  ]);
  manifest[`scheda:/media/prodotti/${src}:`] = [
    variante('mobile', '(max-width: 550px)', mob),
    variante('tablet', '(min-width: 551px) and (max-width: 1024px)', tablet),
    variante('desktop', '(min-width: 1025px)', desktop),
  ];
  registro.push(`${file} (3 versioni) -> scheda:/media/prodotti/${src}:`);
}

// Home «Chi siamo» (3:2 su telefono) e le tre tecnologie di Servizi.
{
  const [mob, tablet, desktop] = await Promise.all([
    esporta('home-chi-siamo-mobile.png', 'home-chi-siamo-mobile'),
    esporta('home-chi-siamo-tablet.png', 'home-chi-siamo-tablet'),
    esporta('home-chi-siamo-desktop.png', 'home-chi-siamo-desktop'),
  ]);
  manifest['ritratto:/media/pagine/home-chi-siamo:'] = [
    variante('mobile', '(max-width: 550px)', mob),
    variante('tablet', '(min-width: 551px) and (max-width: 1024px)', tablet),
    variante('desktop', '(min-width: 1025px)', desktop),
  ];
  registro.push('home-chi-siamo-* -> ritratto:/media/pagine/home-chi-siamo:');
}
for (const t of ['sistemi-elettrici', 'stampi-a-passo', 'prototipazione-rapida']) {
  const [mob, piccolo, tablet, desktop] = await Promise.all([
    esporta(`tecnologia-${t}-mobile.png`, `tecnologia-${t}-mobile`),
    esporta(`tecnologia-${t}-tablet-piccolo.png`, `tecnologia-${t}-tablet-piccolo`),
    esporta(`tecnologia-${t}-tablet.png`, `tecnologia-${t}-tablet`),
    esporta(`tecnologia-${t}-desktop.png`, `tecnologia-${t}-desktop`),
  ]);
  manifest[`tecnologia:/media/pagine/tecnologia-${t}:`] = [
    variante('mobile', '(max-width: 550px)', mob),
    variante('tablet', '(min-width: 551px) and (max-width: 899px)', piccolo),
    variante('tablet', '(min-width: 900px) and (max-width: 1024px)', tablet),
    variante('desktop', '(min-width: 1025px)', desktop),
  ];
  registro.push(`tecnologia-${t}-* -> tecnologia:/media/pagine/tecnologia-${t}:`);
}

// Mappa «Network» di Azienda.
{
  const [mob, tablet, desktop] = await Promise.all([
    esporta('azienda-network-mobile.png', 'azienda-network-mobile'),
    esporta('azienda-network-tablet.png', 'azienda-network-tablet'),
    esporta('azienda-network-desktop.png', 'azienda-network-desktop'),
  ]);
  manifest['rete:/media/pagine/mappa:'] = [
    variante('mobile', '(max-width: 550px)', mob),
    variante('tablet', '(min-width: 551px) and (max-width: 1024px)', tablet),
    variante('desktop', '(min-width: 1025px)', desktop),
  ];
  registro.push('azienda-network-* -> rete:/media/pagine/mappa:');
}

// File della cartella che nessuna regola usa.
const inutili = fs.readdirSync(CARTELLA).filter((f) => f.endsWith('.png') && !usati.has(f));
console.log('PNG non usati:', inutili.join(', ') || 'nessuno');

fs.writeFileSync(JSON_PATH, JSON.stringify(manifest, null, 2) + '\n');
console.log(registro.join('\n'));
