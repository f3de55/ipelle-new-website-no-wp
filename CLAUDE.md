# CLAUDE.md

Sito di I.Pelle² (https://www.ipelle.eu) rifatto in Astro, identico al vecchio sito WordPress + Elementor Pro + WPML + WooCommerce, senza WordPress e senza plugin a pagamento.

## Comandi

```bash
npm run dev        # http://localhost:4321
npm run build      # build di produzione in dist/ (prima esegue npm run css)
npm start          # avvia dist/ leggendo .env
npm run css        # rigenera i fogli di stile per modello (public/css + src/styles/fogli.json)
npm run check      # controllo TypeScript
```

`predev`, `prebuild`, `precheck` eseguono `npm run css`.

## Principio: identico al pixel

Il layout non è stato riscritto a mano: il markup dei template viene dal DOM che Elementor generava (stesse classi `elementor-*`, `e-con`, `e-flex`, stessi id elemento) e lo stile è il CSS originale di Elementor/Hello/WooCommerce (licenza GPL, nessun costo), servito localmente. Così desktop, tablet (551-1024px) e mobile (≤550px) restano identici, hover e animazioni comprese. Il JavaScript di Elementor, jQuery, WPML, WooCommerce e CF7 non c'è più: i pochi comportamenti necessari sono in `src/scripts/` in TypeScript puro.

Verifica: `migrazione/confronta.mjs` fotografa sito live e sito nuovo alle stesse larghezze e misura la differenza in pixel (vedi Migrazione).

## Architettura

Astro 7, output `static` con adapter Node: le pagine sono HTML statico, gli eventi sono resi su richiesta (`prerender = false`) perché li gestirà il cliente.

### Multilingua (al posto di WPML)

- `src/i18n/lingue.ts`: lingue (`it` predefinita senza prefisso, `en` con `/en/`).
- `src/i18n/rotte.ts`: tabella `chiave → { it, en }` con gli slug tradotti, identici a quelli di WPML (es. `servizi` ↔ `/en/services/`). `rotta(lingua)(chiave)` dà il percorso. Header, footer e breadcrumb usano solo questa tabella.
- `src/i18n/testi/<modello>.ts`: testi statici di ogni template in `it` ed `en` (stessa struttura, chiavi uguali).
- `src/i18n/seo.ts`: title, description, Open Graph per pagina e lingua (presi dal vecchio Rank Math).
- `src/i18n/menu.ts`: voci del menu principale; `MenuPrincipale.astro` disegna menu e selettore lingua come WPML (bandiera della lingua corrente, sottomenu con le altre lingue che hanno la traduzione della pagina corrente).
- `Base.astro` scrive `hreflang` (+ `x-default`) e `canonical` dai percorsi della pagina.

### Pagine

- `src/pages/[...percorso].astro`: tutte le pagine statiche in tutte le lingue, generate da `rotte.ts`; `src/modelli/indice.ts` (`risolviPagina`) sceglie il template e i dati.
- Template (`src/modelli/`): `Home`, `Azienda`, `Servizi`, `Prodotti`, `Contatti`, `Privacy`, `Termini`, `Servizio`, `Prodotto`, `CategoriaProdotto`, `Eventi`, `CategoriaEventi`, `Evento`. Ognuno passa a `<Base>` le classi del `body` originali (il CSS di Elementor/Hello ne dipende, es. `elementor-kit-2261`, `elementor-page`) e il nome del suo foglio di stile (`stile`).
- Dati sviluppatore (non gestiti dal cliente): `src/data/servizi.ts`, `prodotti.ts`, `categorie-prodotto.ts`, `categorie-eventi.ts`.
- Card dei loop: `CardServizio`, `CardProdotto`, `CardCategoria`, `CardEvento` (componenti, ordine come nel vecchio sito).
- `src/pages/404.astro` (vero 404, il vecchio sito rispondeva 200).
- `src/pages/sitemap.xml.ts` (pagine + eventi, con `hreflang`), `src/pages/robots.txt.ts`.
- `src/middleware.ts`: 301 dai vecchi URL WordPress (`/wp-content/uploads/AAAA/MM/…` → `/media/AAAA/MM/…`, sitemap di Rank Math → `/sitemap.xml`, `/en/home/`, paginazioni `/page/N/` degli eventi).
- `Base.astro` carica, come prima, Google tag `GT-MBH9XQ72` e il banner cookie iubenda.

### Eventi (SSR)

`src/lib/eventi.ts` è l'unica fonte: modello `Evento` (date `inizio`/`fine` opzionali `YYYY-MM-DD`, `sfondo` = immagine dell'hero, `copertina` = immagine della card con srcset, testi `it`/`en` opzionali: un evento senza `en` non compare nel sito inglese, come con WPML). Dati in `DATA_DIR/eventi.json`; finché il file non esiste si usano i 21 eventi migrati da WordPress (`src/data/eventi-iniziali.json`).

- Categoria calcolata, non salvata: `next` finché `fine` non è passata (ora di Roma), poi `archivio` (la vecchia funzione PHP `aggiorna_categorie_articoli` spostava l'articolo il giorno stesso della fine; ora passa in archivio dal giorno dopo). Senza data di fine resta in Next (era il caso del teaser «PATENTED»).
- URL come in WordPress: `/next/<slug>/`, `/archivio/<slug>/`, `/en/next/<slug>/`, `/en/archive/<slug>/`; se la categoria è cambiata il vecchio URL fa 301 a quello giusto (anche `/senza-categoria/…`).
- Elenco `/eventi/` (+ `/en/events/`) e categorie `/eventi/categoria/next|archivio/` (+ `/en/events/category/next|archive/`): ordinati per data di fine decrescente, 6 per volta con «Carica altro», filtro Next/Archivio lato client (`src/scripts/eventi.ts`, che riallinea anche le altezze delle card per riga come faceva il child theme).
- Estratto della card: prime 13 parole del contenuto + «...» (come il widget Elementor).

### Contatti

Il modulo mantiene markup e classi di Contact Form 7 (stile identico) ma invia con un'Astro Action (`src/actions/index.ts`, `contatti.invia`) via SMTP (`src/lib/posta.ts`, nodemailer). Niente reCAPTCHA: honeypot, tempo minimo di compilazione e massimo 5 invii l'ora per IP. Messaggi e stati come CF7 (`src/scripts/contatti.ts`), invio disabilitato finché non si accetta la privacy.

### Comportamenti ricreati (`src/scripts/`)

- `elementor.ts`: sfondi lazy (`e-lazyloaded`), sottomenu lingua (stessi stili inline di SmartMenus), menu mobile a tendina estesa a tutta la larghezza.
- Header fisso: solo CSS (`src/styles/sito.css`, `position: sticky`), al posto di jquery.sticky.
- `galleria.ts` + `Photoswipe.astro`: lente, zoom al passaggio e lightbox PhotoSwipe 4 (la stessa libreria di WooCommerce, caricata solo nelle pagine prodotto).

### CSS

- `src/styles/wp/`: CSS originali (Elementor, Elementor Pro, Hello, WooCommerce, WPML, CF7, child theme) con gli URL resi locali. Non modificarli a mano: si rigenerano dalla migrazione.
- `src/styles/modelli/<modello>.css`: elenco ordinato di `@import`, nello stesso ordine in cui WordPress caricava i fogli in quel template (l'ordine conta).
- `src/styles/sito.css`: unici override del nuovo sito (header sticky).
- `scripts/css.mjs` unisce ogni modello in un solo file, toglie i selettori non usati (PurgeCSS sui sorgenti, con safelist per le classi aggiunte via JS) e lo scrive in `public/css/<modello>.<hash>.css`; `src/styles/fogli.json` è il manifesto letto da `Base.astro`. Entrambi sono generati (gitignored). Una classe aggiunta solo da JavaScript va nella safelist `daJs`.
- Font: solo Lato e Tilt Warp (Roboto era caricato ma mai usato).

## Migrazione (`migrazione/`, non versionata)

Cartella di lavoro locale (gitignored): mirror del vecchio sito e generatori.

- `crawl.mjs`: scarica tutte le pagine (sitemap + link) e gli asset in `mirror/`.
- `genera-css.mjs`: CSS originali → `src/styles/wp` + `src/styles/modelli`.
- `genera-modelli.mjs` (+ `modelli.mjs`): pagine statiche → componenti Astro; i testi diversi tra IT ed EN finiscono in `src/i18n/testi`.
- `genera-dinamici.mjs` (+ `dinamici.mjs`, `estrai.mjs`): confronta più pagine dello stesso template (es. i 6 servizi); ciò che cambia diventa un campo dati, il resto markup.
- `genera-eventi.mjs`: eventi WordPress → `src/data/eventi-iniziali.json`.
- `adatta-*.mjs`: ritocchi ai template generati (eventi, prodotto, contatti).
- `rigenera.sh`: esegue tutto nell'ordine giusto. Rigenerare sovrascrive `src/modelli`, `src/components/Card*`, `src/data`, `src/i18n/testi`: `Header.astro`, `Footer.astro`, `MenuPrincipale.astro` e i testi di header/footer sono scritti a mano e non vengono rigenerati.
- `confronta.mjs /percorso … --w=1440,1024,768,390`: screenshot live vs nuovo (server su :4321) e percentuale di pixel diversi in `shots/diff`.

## Variabili d'ambiente (`.env`, senza virgolette)

| Variabile | Significato |
| --- | --- |
| `DATA_DIR` | cartella dati runtime (default `./data`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SICURO`, `SMTP_USER`, `SMTP_PASSWORD` | server di posta del modulo contatti |
| `MAIL_MITTENTE` | mittente (default `SMTP_USER`) |
| `MAIL_DESTINATARIO` | destinatario (default `contactme@ipelle.eu`) |
