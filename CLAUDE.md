# CLAUDE.md

Sito di I.Pelle² (https://www.ipelle.eu) in Astro, identico al vecchio sito WordPress + Elementor Pro + WPML + WooCommerce, senza WordPress, senza Elementor e senza plugin a pagamento. Contenuti gestiti da una dashboard propria (`/admin/`).

## Comandi

```bash
npm run dev        # http://localhost:4321
npm run build      # build di produzione in dist/
npm start          # avvia dist/ leggendo .env
npm run check      # controllo TypeScript
npm run format     # Prettier (con plugin Astro)
```

## Principio: identico al pixel, codice pulito

HTML, CSS e JavaScript sono scritti a mano (niente markup né CSS di Elementor), con classi semantiche in italiano. Desktop, tablet (≤1024px) e mobile (≤550px) riproducono il vecchio sito: stesse misure, hover e animazioni. Il footer ha due soglie sue (1054px, 767px) come l'originale.

Prima di cambiare il layout, confrontare con il riferimento (vedi Migrazione): nessuna differenza di geometria è accettata; restano solo differenze di antialiasing del testo.

## Architettura

Astro 7, `output: 'server'` con adapter Node, `trailingSlash: 'always'`. Dipendenze runtime: `astro`, `@astrojs/node`, `sharp`, `nodemailer`.

### Rotte

- `src/pages/[...percorso].astro`: unica rotta del sito. `src/lib/router.ts` (`risolvi`) trasforma il percorso in una `Vista` (pagina, elenco eventi, servizio, prodotto, categoria, evento, spostamento 301) e la rotta sceglie la vista in `src/pagine/`. Percorso sconosciuto: `NonTrovata` con stato 404 vero.
- `src/pages/sitemap.xml.ts` (con `hreflang`), `src/pages/robots.txt.ts`.
- `src/pages/media/caricate/[file].webp.ts`: immagini caricate dalla dashboard (in `DATA_DIR/media`).
- `src/pages/admin/`: dashboard.
- `src/middleware.ts`: 301 dai vecchi URL WordPress (sitemap di Rank Math, `/en/home/`, paginazioni), protezione di `/admin/` (sessione), controllo `Origin` sulle Astro Actions, intestazioni di sicurezza.

### Multilingua (al posto di WPML)

- `src/i18n/lingue.ts`: `it` predefinita senza prefisso, `en` sotto `/en/`.
- `src/i18n/rotte.ts`: `pagine` (chiave → percorso per lingua, slug identici a WPML) e `prefissi` per servizi, prodotti, categorie, eventi Next/Archivio.
- `src/i18n/comuni.ts` (menu, recapiti, testi di header/footer), `src/i18n/pagine/<pagina>.ts` (testi statici per lingua), `src/i18n/seo.ts` (title, description, Open Graph presi da Rank Math).
- Una voce senza traduzione `en` non compare nel sito inglese e il selettore lingua non la propone.

### Contenuti

- `src/lib/modello.ts`: tipi di Servizio, Categoria, Prodotto, Evento (campi comuni + testi `it`/`en`).
- `src/lib/contenuti.ts`: `leggi(nome)` legge `DATA_DIR/<nome>.json` (cache per mtime); finché il file non esiste usa i dati migrati in `src/data/iniziali/`. `modifica` scrive in modo atomico e in serie (`src/lib/storage.ts`).
- `src/lib/eventi.ts`: categoria calcolata (Next finché `fine` non è passata, ora di Roma; con la sola `inizio` resta in Next; **senza nessuna data** non è né Next né Archivio: compare solo nell'elenco completo, per primo, con URL `/eventi/<slug>/`), URL, estratto di 13 parole, ordinamento per data di fine.
- Immagini (`src/lib/immagini.ts`, `elaborazione-immagini.ts`): WebP con sharp nelle larghezze 480/960/1440/1920/2560 (`<src>-<w>.webp`) più un quadrato 600×600 (`<src>-q.webp`). Quelle del sito stanno in `public/media/`, quelle caricate in `DATA_DIR/media`.
- `src/data/immagini-pagine.ts`: immagini fisse delle pagine statiche.

### Front-end

- `src/layouts/Base.astro`: head (SEO, `hreflang`, `canonical`, OG, Google tag `GT-MBH9XQ72`, banner iubenda), `Testata`, `Piede`.
- `src/components/`: componenti del sito (Hero, Sagoma, Briciole, card, Carosello, Galleria, ModuloContatti, ElencoEventi…).
- `src/styles/globale.css` importa base (font, variabili, reset, layout, tipografia) e componenti; ogni vista importa il suo `styles/pagine/<pagina>.css`.
- `src/scripts/` (TypeScript puro, niente librerie): menu e sottomenu lingua, carosello, galleria con `<dialog>` e zoom, modulo contatti, elenco eventi (filtro, «Carica altro», altezze allineate per riga).
- Icone SVG inline da `src/lib/icone.ts` tramite `Icona.astro`.
- Font self-hosted in `public/fonts`: Lato e Tilt Warp.

### Contatti

`ModuloContatti` invia con l'Astro Action `contatti.invia` (`src/actions/index.ts`) via SMTP (`src/lib/posta.ts`). Antispam: honeypot, tempo minimo di compilazione, 5 invii l'ora per IP. Invio disabilitato finché non si accetta la privacy.

### Dashboard (`/admin/`)

- Accesso con `DASHBOARD_PASSWORD` (`src/lib/admin/accesso.ts`), sessione Astro su file in `<DATA_DIR>/sessioni` (il percorso è fissato alla build: con `DATA_DIR` non impostato è `./data/sessioni`, relativo alla cartella di avvio), blocco dopo 10 tentativi in 15 minuti.
- `src/lib/admin/schema.ts`: unica descrizione delle collezioni (servizi, categorie, prodotti, eventi): campi comuni (immagini, date, categoria) e campi tradotti (riga, area, testo ricco, slug, SEO). Elenco, modulo e salvataggio sono generati da qui: per un nuovo campo basta aggiungerlo al modello e allo schema.
- `src/lib/admin/salva.ts`: validazione, slug unici, elaborazione immagini, ordine, eliminazione (una categoria con prodotti non si elimina), pulizia dei file non più usati. `html.ts` ripulisce l'HTML dell'editor.
- Menu: Servizi, Prodotti, Eventi (`sezioni` nello schema). Categorie e prodotti stanno in un'unica pagina `admin/prodotti/` (ogni categoria con i suoi prodotti, ordine dentro la categoria, «Aggiungi un prodotto» precompila la categoria; una categoria con prodotti non si elimina); `admin/categorie/` rimanda lì.
- Altre pagine: `admin/accedi`, `admin/[collezione]/` (elenco con ordine, bozze, lingue presenti), `admin/[collezione]/[id]/` (`nuovo` per creare, ci si torna all'elenco della sezione). Riga condivisa in `components/admin/RigaElenco.astro`. Script in `src/scripts/admin/`, stile in `src/styles/admin.css`.

## Variabili d'ambiente (`.env`, senza virgolette)

| Variabile | Significato |
| --- | --- |
| `DATA_DIR` | cartella dati runtime (default `./data`): JSON dei contenuti, immagini caricate, sessioni |
| `DASHBOARD_PASSWORD` | password della dashboard (senza, l'accesso è impossibile) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SICURO`, `SMTP_USER`, `SMTP_PASSWORD` | server di posta del modulo contatti |
| `MAIL_MITTENTE` | mittente (default `SMTP_USER`) |
| `MAIL_DESTINATARIO` | destinatario (default `contactme@ipelle.eu`) |

`DATA_DIR` va su un volume persistente (Dockerfile: `/app/data`).

## Migrazione (`migrazione/`, non versionata)

Cartella di lavoro locale: mirror del vecchio sito, build Elementor di riferimento (`dist-elementor`, servita su :4322, identica al sito live) e strumenti di confronto.

- `geometria.mjs /percorso larghezza`: confronta posizione e misura degli elementi (per testo) tra riferimento e nuovo sito (:4321).
- `confronta.mjs /percorso … --w=1440,1024,768,390`: screenshot e percentuale di pixel diversi in `shots/diff`.
- `converti-*.mjs`: script che hanno estratto dati, testi, font e immagini dal vecchio sito (già eseguiti).
