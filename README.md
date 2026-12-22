# I.Pelle² – sito web

Sito di [ipelle.eu](https://www.ipelle.eu) in [Astro](https://astro.build), con una dashboard propria (`/admin/`) per servizi, prodotti, categorie ed eventi. Niente WordPress, niente CMS esterni, niente database: i contenuti sono file JSON.

## Avvio

Serve Node 22.12 o più recente.

```bash
npm ci
npm run dev   # http://localhost:4321, dashboard su /admin/
```

`.env` è nel repository con una password di prova (`DASHBOARD_PASSWORD=ipelle-prova`): basta clonare per lavorare. Anche i contenuti attuali (`data/*.json`) sono nel repository; restano fuori solo `node_modules/`, le build e le sessioni (`data/sessioni/`).

| Variabile            | Significato                                                             |
| -------------------- | ----------------------------------------------------------------------- |
| `DASHBOARD_PASSWORD` | password della dashboard; senza, la dashboard non si apre               |
| `DATA_DIR`           | cartella dei dati (JSON, foto caricate, sessioni); predefinita `./data` |

## Comandi

| Comando          | Cosa fa                                                 |
| ---------------- | ------------------------------------------------------- |
| `npm run dev`    | server di sviluppo                                      |
| `npm run build`  | build di produzione in `dist/`                          |
| `npm start`      | avvia la build leggendo `.env`                          |
| `npm run check`  | controllo TypeScript (`astro check`)                    |
| `npm run format` | Prettier su tutto il progetto (`format:check` verifica) |

## Produzione

`Dockerfile` pronto: immagine Node 24, porta 8080, dati in `/app/data` (l'immagine parte con i contenuti di `data/` del repository). Quella cartella va montata su un **volume persistente**: contiene le modifiche fatte dalla dashboard, le foto caricate e le sessioni. Senza volume, a ogni deploy si perde tutto.

In produzione `DASHBOARD_PASSWORD` va impostata come variabile d'ambiente del server, diversa da quella di prova (`.env` non entra nell'immagine). Compressione (gzip/brotli) e HSTS li dà l'hosting o il proxy davanti (per esempio Cloudflare).

Finché `DATA_DIR` non contiene un file (per esempio `eventi.json`), il sito usa i dati iniziali in `src/data/iniziali/`.

## Dove sta cosa

```
src/
  pages/[...percorso].astro   unica rotta del sito; lib/router.ts sceglie la vista
  pagine/                     le viste (Home, Servizio, Prodotto, Evento…)
  components/                 componenti del sito; admin/ per la dashboard
  layouts/                    Base (sito) e Admin
  i18n/                       testi it/en, URL per lingua, SEO
  lib/                        contenuti, eventi, immagini, SEO, JSON-LD; admin/ per la dashboard
  scripts/                    JavaScript del browser (TypeScript, senza librerie)
  styles/                     base/, componenti/, pagine/, admin/
  pages/admin/                dashboard
  middleware.ts               redirect dai vecchi URL, accesso admin, header di sicurezza
public/media/                 immagini del sito (WebP)
scripts/                      anteprima Cloudflare e applicazione delle foto rielaborate (uso locale)
```

Le regole del progetto (aspetto identico al vecchio sito, accessibilità, scelte grafiche dell'utente, funzionamento della dashboard) sono descritte in dettaglio in [`CLAUDE.md`](CLAUDE.md).
