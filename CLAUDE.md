# CLAUDE.md

Sito di I.Pelle² (https://www.ipelle.eu) in Astro, identico al vecchio sito WordPress + Elementor Pro + WPML + WooCommerce, senza WordPress, senza Elementor e senza plugin a pagamento. Contenuti gestiti da una dashboard propria (`/admin/`).

## Anteprima Cloudflare

Istruzione permanente dell'utente: dopo ogni modifica a I.Pelle, aggiornare anche
l'anteprima pubblica Cloudflare. Eseguire `scripts/aggiorna-anteprima.ps1`, che fa
controlli, build, riavvio del server, riuso del tunnel e verifica pubblica.
Fornire sempre il link funzionante. Dettagli e autorizzazione in `AGENTS.md`.

## Comandi

```bash
npm run dev        # http://localhost:4321
npm run build      # build di produzione in dist/
npm start          # avvia dist/ leggendo .env
npm run check      # controllo TypeScript
npm run format     # Prettier (con plugin Astro)
```

## Principio: identico al pixel, codice pulito

HTML, CSS e JavaScript sono scritti a mano (niente markup né CSS di Elementor), con classi semantiche in italiano. Nel codice non ci sono commenti (richiesta dell’utente): il perché delle scelte sta in questo file. Desktop, tablet (≤1024px) e mobile (≤550px) riproducono il vecchio sito: stesse misure, hover e animazioni. Il footer ha due soglie sue (1054px, 767px) come l'originale.

Il riferimento Elementor e la cartella `migrazione/` sono stati eliminati il 2026-12-21 su richiesta dell'utente: oggi il riferimento è il sito com'è. Prima e dopo una modifica che non deve cambiare l'aspetto, confrontare screenshot di tutte le pagine (sitemap) a 1440/1024/768/390: restano accettabili solo differenze di antialiasing.

## Architettura

Astro 7, `output: 'server'` con adapter Node, `trailingSlash: 'always'`. Dipendenze runtime: `astro`, `@astrojs/node`, `sharp`.

### Rotte

- `src/pages/[...percorso].astro`: unica rotta del sito. `src/lib/router.ts` (`risolvi`) trasforma il percorso in una `Vista` (pagina, elenco eventi, servizio, prodotto, categoria, evento, spostamento 301) e la rotta sceglie la vista in `src/pagine/`. Percorso sconosciuto: `NonTrovata` con stato 404 vero.
- `src/pages/sitemap.xml.ts` (con `hreflang`), `src/pages/robots.txt.ts`.
- `src/pages/media/caricate/[file].webp.ts`: immagini caricate dalla dashboard (in `DATA_DIR/media`).
- `src/pages/admin/`: dashboard.
- `src/middleware.ts`: 301 dai vecchi URL WordPress (sitemap di Rank Math, `/en/home/`, paginazioni), protezione di `/admin/` (sessione), controllo `Origin` sulle Astro Actions, intestazioni di sicurezza.

### Multilingua (al posto di WPML)

- `src/i18n/lingue.ts`: `it` predefinita senza prefisso, `en` sotto `/en/`; `linguaDi(percorso)` dà la lingua di un URL (404, briciole).
- `src/i18n/rotte.ts`: `pagine` (chiave → percorso per lingua, slug identici a WPML) e `prefissi` per servizi, prodotti, categorie, eventi Next/Archivio.
- `src/i18n/comuni.ts` (menu, recapiti, testi di header/footer; `etichetta(pagina, lingua)` per i nomi di menu e `briciola(pagina, lingua)` per le briciole), `src/i18n/pagine/<pagina>.ts` (testi statici per lingua), `src/i18n/seo.ts` (title, description, Open Graph presi da Rank Math).
- Testi statici (`comuni`, `i18n/pagine/*`) passano da `traduzioni({ it, en })` di `lingue.ts`: l'italiano fissa la forma e TypeScript dà errore se all'inglese manca o avanza una chiave. Testi uguali in più pagine stanno una volta sola in `comuni` (es. `cta`).
- Una voce senza traduzione `en` non compare nel sito inglese e il selettore lingua non la propone; una pagina in una sola lingua non mostra il selettore (né la bandiera).

### Contenuti

- `src/lib/modello.ts`: tipi di Servizio, Categoria, Prodotto, Evento (campi comuni + testi `it`/`en`).
- `src/lib/contenuti.ts`: `percorsiDi(voce, url)` dà gli URL di una voce nelle lingue in cui esiste (selettore lingua, sitemap). `leggi(nome)` legge `DATA_DIR/<nome>.json` (cache per mtime); finché il file non esiste usa i dati migrati in `src/data/iniziali/`. `modifica` scrive in modo atomico e in serie (`src/lib/storage.ts`).
- `src/lib/eventi.ts`: categoria calcolata (Next finché `fine` non è passata, ora di Roma; con la sola `inizio` resta in Next; **senza nessuna data** non è né Next né Archivio: compare in tutti gli elenchi (completo, Next, Archivio), per primo, con URL `/eventi/<slug>/`), URL, estratto di 13 parole, ordinamento per data di fine (di inizio, se manca la fine).
- Immagini (`src/lib/immagini.ts`, `elaborazione-immagini.ts`): WebP con sharp nelle larghezze 480/960/1440/1920/2560 (`<src>-<w>.webp`) più un quadrato 600×600 (`<src>-q.webp`). Quelle del sito stanno in `public/media/`, quelle caricate in `DATA_DIR/media`.
- `src/data/immagini-pagine.ts`: immagini fisse delle pagine statiche. `src/data/ritagli-immagini.json` (letto da `lib/ritagli-immagini.ts`, chiave `uso:src:percorso`): ritagli per dispositivo dei banner, file in `public/media/ritagli` (anche le card mobile di Elettronica). La mappa della sede è `public/media/mappa-sede.webp`.
- `src/lib/date.ts` (`oggi()` a Roma, `dataBreve`) e `src/lib/testo.ts` (`testoSemplice`, `estratto`): usati da sito e dashboard.

### Front-end

- `src/layouts/Base.astro`: head (SEO, `hreflang`, `canonical`, OG, Google tag `GT-MBH9XQ72`, banner iubenda), `Testata`, `Piede`. iubenda è il primo script dell'head, prima del tag Google: imposta il Consent Mode v2 «negato» prima del `config` (verificato nel `dataLayer`). Il banner riceve la lingua della pagina, ma nel pannello iubenda oggi c'è solo l'italiano.
- `src/components/`: componenti del sito (Hero, Sagoma, Briciole, card, Carosello, Galleria, ElencoEventi…). `Diagonale.astro` è l'unico SVG della diagonale, usato da `Sagoma` e dalla dashboard.
- `src/styles/globale.css` importa base (font, variabili, reset, layout, tipografia) e componenti; le viste che hanno stili propri importano `styles/pagine/<pagina>.css` (azienda, contatti, home, legale, prodotto). Variabili (colori, misure, ombra, `--velo` degli hero) solo in `base/variabili.css`; i colori del tema non si riscrivono a mano: le trasparenze sono `color-mix(in srgb, var(--nero) 18%, transparent)` (stesso colore di `rgb(… / 0.18)`). Restano scritti a mano solo i grigi usati una volta e le ombre nere.
- Spaziatura delle sezioni: unica regola in `base/layout.css` (`--sezione-media`: 96/72/56px). Una diagonale (`Sagoma`) aggiunge solo la sua altezza dal suo lato (`:has`), così lo spazio visibile è uguale con o senza diagonale. Le pagine non mettono `padding-block` alle sezioni; gli hero hanno le loro misure.
- Sezione scura subito sotto una diagonale nera (CTA, Punti, Chi siamo in home): toglie il 35% dell'altezza della diagonale dal suo spazio sopra, perché la parte piena della diagonale fa già da nero (`base/layout.css`). Misurato a pixel: sopra e sotto uguali.
- Sezioni testo + immagine (Chi siamo in home, Network in Azienda, scheda prodotto): `.contenitore--diviso` in `base/layout.css` (griglia a due colonne con spazio ampio, impilata sotto i 1024px).
- `src/scripts/` (TypeScript puro, niente librerie): menu e sottomenu lingua, carosello, galleria a tutto schermo con `<dialog>` (clic sulla foto ingrandisce dove si clicca, trascinando si sposta; si chiude con X, Esc, clic fuori o trascinandola in giù), elenco eventi (filtro con messaggio se vuoto; «Mostra altri eventi» non è un pulsante come quelli delle card ma conteggio, barra e link con freccia; le card sono allineate per riga dal CSS con `subgrid`). Card di servizi ed eventi cliccabili per intero (il link del titolo si estende con `::after`).
- Icone SVG inline da `src/lib/icone.ts` tramite `Icona.astro`.
- Movimento ridotto: un'unica regola in `base/reset.css` toglie transizioni e animazioni (più l'apertura delle FAQ in `faq.css`); non servono regole per componente.
- Accessibilità dei colori (WCAG AA, verificata con axe su tutte le pagine): niente testo giallo su fondo chiaro (titoli e briciole neri, link nei testi neri sottolineati in giallo); il giallo `--giallo` va su fondo scuro (11,4:1 sul nero). Velo degli hero non sotto il 75% dietro al testo, così resta leggibile con qualunque foto caricata.
- Citazione in home (`citazione` in `i18n/pagine/home.ts`, stile in `pagine/home.css`): tra prodotti e domande frequenti, senza diagonale sopra le domande: sobria, frase intera centrata su fondo `--nero` con le diagonali del sito, verbi come titoletto giallo (Tilt Warp, `--h3`), il resto in corpo `--h6`; le virgolette non aggiungono vuoto sopra. Sotto l'hero della home la diagonale è gialla (`Sagoma gialla`), come quella subito sotto i punti (alto di «I nostri servizi»): stacca l'hero dai punti neri e dà il filo giallo alla pagina. L'utente ha bocciato i testi enormi e la foto di sfondo. `Citazione.astro` è solo quella firmata di Azienda.
- Card di prodotti e categorie (`CardProdotto.astro`, `componenti/card.css`): tre per riga (due sotto i 1024px, una sotto i 550px), bianche, foto 4:3 (2:1 sotto i 550px, con la foto intera al posto del ritaglio quadrato: prop `intera` di `ImmagineRitagliata`), nome (26px, 23px sotto i 1024px) e freccia sulla stessa riga, la freccia in una colonna fissa (niente righe sopra il nome: l’utente non le vuole); tutta la card è il link. Hanno sostituito lo stile WooCommerce su richiesta dell'utente.
- Banner fotografici: solo le foto rielaborate a mano dall'utente (vedi sotto). I vecchi panorami generati (`assets/banner-v2|v3`, `public/media/banner-v2|v3`) e i loro esportatori sono stati eliminati il 2026-12-21: restano nella storia Git.
- Hero interni (`Hero.astro`): sotto i 768px la stessa grafica nera a diagonali approvata (`public/media/hero-mobile.svg`), senza scaricare fotografie: è lo sfondo CSS dell'hero e la `<picture>` si nasconde nello stesso istante (con la grafica come `<source>` la foto vecchia, senza velo, lampeggiava finché l'SVG non arrivava, trascinando i DevTools sui breakpoint). Da 768px le composizioni selezionate da `ritagli-immagini.json` per pagina, lingua e larghezza, a tutta fascia, senza la vecchia foto larga il 70% o la maschera che tagliava i soggetti. Testo nel 64% sinistro, velo scuro a sinistra sfumato prima dei soggetti, allineato al contenitore anche su monitor larghi. Ogni intervallo usa la composizione più larga e protegge l'area del soggetto anche all'estremo stretto. Home usa i suoi ritagli per lingua e un velo più leggero senza il secondo velo uniforme; conserva la propria altezza. Le foto rielaborate a mano dall'utente (cartella `Ipelle immagini rielaborate/` in `Desktop/02 - Ipelle immagine rielaborare/`, fuori dal progetto: lì stanno anche i PSD e le foto del server non usate; un file per dispositivo: `*-desktop`, `*-desktop-1440`, `*-tablet`, `*-tablet-piccolo`) sono applicate da `node scripts/applica-rielaborate.mjs "<cartella>"` (cartella: `Desktop/02 - Ipelle immagine rielaborare/Ipelle immagini rielaborate`), che le converte in WebP (`public/media/ritagli/`) e riscrive `ritagli-immagini.json`: ogni variante lì è una foto dell'utente. Banner interni: 768–899px tablet-piccolo (768×284), 900–1024px tablet (1024×403), 1025–1440px desktop-1440 (1440×365), da 1441px desktop (1920×459); mai su mobile, dove resta la grafica nera. Dove c'è una foto rielaborata (`hero--velo-uniforme`) il velo è nero uniforme (`--velo`, 75%) invece della sfumatura pensata per le vecchie foto: contrasto sul pixel più chiaro, giallo ≥ 5:1, bianco ≥ 9:1. Home: stesso velo uniforme a tutte le larghezze; foto per telefono (≤550px, 390×495), tablet-piccolo (551–899px), tablet (900–1024px) e desktop (da 1025px, 1920×540); su telefono la Home usa la foto, non la grafica. Card di prodotti/categorie: file `*-card-*` (mobile 2:1 ≤550px, tablet-piccolo 551–899px, tablet 900–1024px, desktop da 1025px); se esiste il file mobile non si usa la foto «intera» (`ImmagineRitagliata`); senza file mobile (elettronica) su telefono va la foto intera. Foto nella pagina del prodotto: uso `scheda` (`Galleria.astro`), la foto a tutto schermo resta l'originale. Il banner di `legale-hero` ha anche la chiave senza percorso, così vale per cookie policy e 404. Usi di `ritagli-immagini.json` (`UsoRitaglio`): `home`, `hero`, `ritratto`, `prodotto`, `scheda`, `tecnologia` e `rete` (mappa Network di Azienda). I file `evento-*-card-*` dell'utente (foto intera con lati trasparenti) non si usano: la card evento vuole la foto a tutta larghezza; se accanto a un PNG c'è la versione `-v2`, `applica-rielaborate.mjs` usa quella. La foto nella sezione «Chi siamo» della Home, sotto i 550px, è ritagliata in 3:2: tutti e tre i volti restano quelli originali, si elimina solo la parte inferiore della foto.
- Card eventi (`componenti/eventi.css`): foto a tutta larghezza della card, `object-fit: cover` (16:9, massimo 200px, 180px sotto i 550px), ritagliata dall'originale con `object-position: center 30%`. L'utente vuole tutte le foto a larghezza piena: con la foto intera (`contain`) quelle quadrate o verticali restavano piccole con i lati vuoti. Distanza tra card 20px, 16px su telefono; padding 16/14px e spazi interni 14/12px. Testi e allineamenti con subgrid conservati; niente spazio aggiuntivo sotto l'estratto negli elenchi di categoria. La foto della prima card non è `lazy` (prop `subito`): su telefono è l'elemento LCP di Eventi.
- Punti (`Punti.astro`, `componenti/punti.css`): tre colonne da 900px; tra 551 e 899px due colonne e il terzo punto centrato sotto (trattino orizzontale sopra); sotto i 551px tutti in colonna. `scripts/punti.ts` stringe le colonne solo da 900px. In home i Punti sono su fondo chiaro (prop `chiara`: icone e titoli neri, il giallo solo nelle diagonali e nei trattini da 2px): l'hero è già nero e nero su nero, con giallo sopra e sotto, stancava l'occhio. Sotto l'hero resta la diagonale gialla; tra Punti e «I nostri servizi» (due sezioni chiare) non c'è diagonale ma la linea `.separatore`.
- Pulsanti tondi a freccia (card prodotto, lente della foto, «Mostra altri eventi»: classe `.tondo` in `componenti/bottone.css`) gialli con icona nera, hover `--giallo-scuro`: l'utente non li vuole neri.
- Hover di card prodotto e foto del prodotto: niente zoom delle immagini (l'utente non lo vuole), solo bordo giallo, ombra leggerissima (`0 10px 28px / 0.04`) e freccia in `--giallo-scuro`.
- CTA (`Cta.astro`, prende solo `lingua`; testi in `comuni.cta`): direttamente sulla fascia nera, niente pannello né telefono (l'utente li trovava «da AI»): due colonne uguali, la domanda (`--h2`) a sinistra, a destra testo e pulsante giallo subito sotto, centrati in altezza sul titolo; impilata sotto i 1024px. Su mobile il pulsante resta largo quanto il testo (l'utente non lo vuole a tutta larghezza).
- Briciole su una riga, mai oltre lo schermo: Home e la sezione restano intere (`data-fissa`), il resto si accorcia con i tre puntini (prima le voci intermedie, poi la pagina corrente; fattori di `flex-shrink` ≥ 1, minimi in `cqi`). Su mobile la categoria di un prodotto (voce intermedia lunga, `data-intermedia`) diventa «…».
- Testata sotto i 1024px (`Testata.astro`, `componenti/testata.css`, `scripts/menu.ts`): niente barra gialla dei recapiti (l'utente la trovava brutta); solo logo e hamburger. Il menu è un pannello nero a tutto schermo sotto la testata: voci grandi senza frecce (non hanno sottovoci), subito sotto una riga con le lingue come pulsanti (attiva gialla) e i recapiti come icone tonde (telefono, cellulare, email; testo in aria-label), separati da una riga sottile: da 480px in su verticale (36px di aria per lato, recapiti accanto alle lingue), sotto i 480px i recapiti cadono sotto le lingue e la riga è orizzontale (32px sopra e sotto). Aperto blocca lo scroll e rende `inert` il resto della pagina; si chiude con X, Esc, clic su una voce o passando sopra i 1024px. Desktop invariato. Voci del menu un po' spaziate (l'utente le trovava attaccate con DM Sans): 0.06em sul desktop (maiuscole), 0.02em nel pannello; tra 1025 e 1100px lo spazio tra le voci scende da 15 a 12px, altrimenti il menu inglese va a capo.
- Footer: tre blocchi fratelli (marchio, Link utili, Informativa) equidistanti con `space-between`; sotto i 900px marchio sopra e i due elenchi sotto, con 56px in orizzontale e in verticale; sotto i 550px in colonna (48px). Marchio compatto: logo 220px, ragione sociale, indirizzo su una riga con link a Maps, REA e codice fiscale piccoli. Spazio sopra e sotto più raccolto delle sezioni (`--spazio-piede`: 64/56/48px); 16px tra indirizzo e dati societari.
- Domande frequenti (`Faq.astro`, `componenti/faq.css`): elenco leggero con righe da 2px solo tra le voci (nessuna sopra la prima né sotto l'ultima), niente riquadri (l'utente trovava pesanti quelli neri e gialli); «+» in un cerchio che ruota in «×» giallo da aperta, risposta in grigio scuro con apertura morbida (`::details-content`).
- Contatti, card «Dove siamo»: tutta la card è un unico link a Google Maps (come le card dei recapiti); il segnaposto di `MappaSede.astro` è decorativo. Hover da 768px come i recapiti: le fasce bianche sopra la mappa diventano gialle (la mappa resta visibile a destra), icona nera col simbolo giallo, etichetta e «Indicazioni stradali» neri; sotto i 768px nessun cambio, come i recapiti.
- Carosello (`Carosello.astro`): scorre (trascinamento, frecce, tastiera, autoplay) solo se qualche voce resta fuori vista; altrimenti niente frecce né trascinamento. L'autoplay si ferma con il mouse sopra e con il focus dentro (WCAG 2.2.2); la finestra è una `section` con `aria-roledescription="carousel"`.
- Font self-hosted in `public/fonts`: DM Sans (al posto di Lato dal 2026-12-22, file variabili di Google Fonts 100–1000 con asse `opsz`, normale e corsivo, latin e latin-ext) e Tilt Warp.

### SEO e GEO

- Hero: titolo con la parola chiave e sottotitolo di una frase breve (entro ~90 caratteri, due righe su mobile), sullo slogan del sito ufficiale («Le radici della precisione», «Soluzioni intelligenti per ogni sfida»…). Il dettaglio va nella descrizione SEO e nel testo della pagina, non nell'hero: l'utente li vuole corti.
- Meta delle pagine statiche in `src/i18n/seo.ts`: titoli «… | I.Pelle²» entro 60 caratteri, descrizioni di frasi intere entro 160.
- Voci della dashboard (`src/lib/seo.ts`, `seoVoce`): il marchio si aggiunge da solo al titolo SEO; senza descrizione SEO si usano le prime frasi del testo (`riassunto`).
- Dati strutturati JSON-LD in `src/lib/dati-strutturati.ts`, montati da `Base.astro` in un unico `@graph`: azienda (`ProfessionalService`), sito, pagina (prop `tipo`), `BreadcrumbList` (prop `briciole`, le stesse dell'Hero), il contenuto principale via prop `principale` (diventa `mainEntity` della pagina: `Service`, `Product`, `Event` con I.Pelle² come `attendee`, `ItemList` delle voci in Servizi, Prodotti e Categoria) e altri nodi via prop `schema` (`FAQPage` in home, parte della pagina). I prodotti sono senza prezzo né disponibilità, perché non si vendono online. Non nelle pagine `noindex`.
- Titoli in ordine (h1 → h2 → h3): le card hanno h2 quando stanno subito sotto l'h1 (Servizi, Prodotti, Categoria, Eventi; prop `livello`) e h3 sotto il titolo di una sezione (home). Le domande delle FAQ sono h3 dentro il `summary`.
- Chi è l'azienda, in poche frasi fattuali: `azienda` in `src/i18n/comuni.ts`, usata da JSON-LD e da `src/pages/llms.txt.ts` (`/llms.txt` per gli assistenti AI).

### Contatti

Nessun modulo di contatto: la pagina Contatti mostra i recapiti (card cliccabili `tel:`/`mailto:`) e la sede con link a Google Maps. Recapiti e dati societari in `contatti` di `src/i18n/comuni.ts` (usati anche dalla testata); nei numeri di telefono gli spazi sono indivisibili (`\u00a0`), così non vanno a capo. L'indirizzo della sede è un `div`, non `address`: dentro c'è un titolo, che `address` non ammette.

### Dashboard (`/admin/`)

- Accesso con `DASHBOARD_PASSWORD` (`src/lib/admin/accesso.ts`), sessione Astro su file in `<DATA_DIR>/sessioni` (il percorso è fissato alla build: con `DATA_DIR` non impostato è `./data/sessioni`, relativo alla cartella di avvio), blocco dopo 10 tentativi in 15 minuti.
- Aspetto: gli stessi colori, caratteri e diagonali del sito. Elenchi a card con foto; la pagina di modifica **è** la pagina del sito (parte alta sulla foto, testo, card, anteprima di Google) e si scrive direttamente lì. Si segnala solo ciò che manca («Manca l'inglese», «Nascosto»).
- `src/lib/admin/schema.ts`: unica descrizione delle collezioni: campi comuni (foto, date, categoria) e campi tradotti, ognuno con il suo `posto` (`hero`, `card`, `google`, altrimenti corpo). Per un nuovo campo basta aggiungerlo al modello e allo schema. Il solo testo obbligatorio è `principale` in italiano; `nome` vuoto prende il titolo.
- `src/lib/admin/salva.ts`: validazione, foto, conflitti (campo nascosto `impronta`), id e slug unici dentro `modifica` (scritture in serie). Slug cambiato: il vecchio va in `precedenti` e il router risponde 301. Italiano cambiato e inglese no: `daRivedere`. `html.ts` ripulisce l'HTML dell'editor.
- `src/lib/admin/azioni.ts`: ordina, sposta, mostra/nascondi, duplica (copia nascosta, SEO vuota), elimina, ripristina. `modifica` non deve mai cambiare le voci sul posto.
- Eliminare non chiede conferma: la voce va in `DATA_DIR/cestino.json` (ultime 50, `cestino.ts`), l'avviso propone «Annulla» e c'è `admin/cestino/`. I file delle foto si cancellano solo se nessuna voce e nessuna eliminata li usa (`file-immagini.ts`).
- Foto di sfondo facoltativa (`src/lib/sfondo.ts`): senza, la pagina usa la foto della card, poi una generica. Obbligatorie solo la foto della card (eventi, categorie) e quella del prodotto.
- Ordine (`scripts/admin/trascina.ts`): ogni voce ha il suo numero (01, 02…) e le frecce; si trascina tutta la card (mouse subito, dito tenendo premuto), senza maniglia; i prodotti passano anche da una categoria all'altra. Ogni spostamento manda le due voci vicine (`ordina`); se fallisce si torna all'ordine salvato.
- Eventi: in ordine di data finché non se ne sposta uno; allora tutti prendono `aMano` e vale l'ordine salvato, anche sul sito (`inOrdine` in `lib/eventi.ts`). Un evento nuovo entra dove lo metterebbe la data; «Rimetti in ordine di data» toglie il segno.
- Elenchi senza menu a tendina: frecce e azioni (vedi, nascondi, duplica, elimina) sono in vista sotto la foto; i pulsanti «Nuovo» stanno sotto il titolo, a sinistra.
- Elenchi (`src/lib/admin/sfoglia.ts`; `conAzione` costruisce l'URL delle azioni dei moduli): ricerca (`?q=`), filtro eventi (`?stato=`) e pagine da 48 voci fatti sul server; `?voce=<collezione>-<id>` apre la pagina che contiene la voce. Durante una ricerca non si cambia l'ordine. Provati con 100.000 eventi.
- Le azioni sono moduli veri: funzionano anche senza JavaScript (tranne trascinamento ed editor). Con JavaScript `scripts/admin/elenco.ts` sostituisce solo le parti cambiate.
- Categorie e prodotti stanno in `admin/prodotti/` (`admin/[collezione]/` rimanda all’elenco della sezione, quindi `admin/categorie/` va lì); una categoria con prodotti non si elimina.
- Stile in `src/styles/admin/` (`base`, `elenchi`, `modifica`, `schermi`), script in `src/scripts/admin/`, componenti in `src/components/admin/`.
- Per provare la dashboard usare sempre un server separato con una copia dei dati (`DATA_DIR` temporanea), mai `data/`.

## Variabili d'ambiente (`.env`, senza virgolette)

Per scelta dell'utente `.env` (password di prova) e i contenuti di `data/` stanno su Git, così chi prende il progetto ha tutto; restano fuori solo `node_modules/`, le build e `data/sessioni/` (token delle sessioni aperte). In produzione va messa una password diversa.

| Variabile            | Significato                                                                               |
| -------------------- | ----------------------------------------------------------------------------------------- |
| `DATA_DIR`           | cartella dati runtime (default `./data`): JSON dei contenuti, immagini caricate, sessioni |
| `DASHBOARD_PASSWORD` | password della dashboard (senza, l'accesso è impossibile)                                 |

`DATA_DIR` va su un volume persistente (Dockerfile: `/app/data`). L'immagine Docker parte con i contenuti di `data/` (senza sessioni né `.env`): in produzione `DASHBOARD_PASSWORD` si imposta come variabile d'ambiente del server.
