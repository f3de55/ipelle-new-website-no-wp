# I.Pelle: istruzioni persistenti

## Anteprima Cloudflare dopo ogni modifica

Istruzione esplicita dell'utente del 12 dicembre 2026: dopo ogni intervento sul
progetto I.Pelle, aggiornare anche l'anteprima pubblica sul tunnel Cloudflare.
Il lavoro non è concluso con le sole modifiche locali.

- Eseguire i controlli appropriati e `npm run build`.
- Aggiornare o riavviare il server che il tunnel espone, usando la build appena
  generata. Preferire il tunnel esistente per conservare l'indirizzo.
- Se necessario, è già autorizzata la creazione di un nuovo tunnel; comunicare
  all'utente il nuovo indirizzo. Non chiedere nuovamente questa autorizzazione.
- Verificare tramite l'URL pubblico che le modifiche e i relativi asset siano
  effettivamente disponibili, quindi fornire il link funzionante nella risposta.
- Dichiarare chiaramente se l'anteprima è aggiornata oppure se un problema ha
  impedito l'aggiornamento. Distinguere l'anteprima dal sito di produzione
  `www.ipelle.eu`.
- Avviare i processi di supporto in background con finestre nascoste.

Il comando ripetibile per aggiornare l'anteprima è
`powershell -NoProfile -ExecutionPolicy Bypass -File scripts/aggiorna-anteprima.ps1`.
I dettagli del processo e l'URL corrente sono salvati localmente in
`migrazione/anteprima-cloudflare/stato.json` (cartella esclusa da Git).

Per il contesto tecnico del sito, consultare anche `CLAUDE.md`.

## Ritagli delle immagini

L'utente richiede una verifica visiva reale nel browser headless su PC, tablet e
mobile, prima e dopo gli interventi. Valutare gli screenshot delle pagine, non
soltanto le dimensioni o il caricamento dei file. Scegliere centro e zoom per ogni
dispositivo in base al soggetto e al testo sovrapposto. Non aggiungere fasce nere
o rimpicciolire automaticamente le foto dentro i banner: devono riempire il
riquadro. Conservare sempre un backup prima di sostituire i ritagli.

Precisazione esplicita dell'utente del 13 dicembre 2026: gli interventi sulle foto
devono modificare i file immagine (ritaglio, ricomposizione, estensione e ritocco
come in Photoshop). Non ridisegnare Company/Azienda, non spostare i testi e non
cambiare struttura, sezioni o impaginazione per adattarle alle fotografie.
Adattare le fotografie ai riquadri esistenti, evitando volti enormi o tagliati.

Posizionamento richiesto il 13 dicembre 2026: soggetti ben visibili nella zona
centrale destra, vicini ai titoli senza coprirli. Nei banner larghi seguire il
contenitore centrale dei testi, evitando di ancorare le persone al bordo destro
del monitor. Applicare il criterio anche agli altri banner con persone.

Revisione del 13 dicembre 2026: controllare tutte le immagini, comprese Home,
Servizi, Prodotti, Eventi e Contatti. Conservare mano, testa, braccia, tablet e
oggetti principali interi. Per Eventi mostrare le persone di I.Pelle nelle fiere
documentate dalle foto disponibili; per Contatti usare un'immagine coerente con
la comunicazione e il lavoro tecnico, evitando edifici estranei o sedi inventate.

Ultima precisazione sulle immagini: ripartire dai backup di Home, Servizi e
Prodotti, conservando scene fotografiche naturali. Non aggiungere volti o uomini
interi ai vecchi busti anonimi; non scontornare la spalla della Home. In Azienda
ingrandire lievemente i soggetti e avvicinarli a sinistra senza cambiare layout.
Contatti deve avere un'immagine digitale attuale, senza telefono fisso o blocco
note. In "Dove siamo" è richiesta una mappa leggibile della sede, nei colori del
progetto, con punto verificato sul link Google Maps di Via della Vittoria 37.

Revisione del 14 dicembre 2026: Prodotti e Consulenza devono essere fotografie
continue, senza due livelli, ingrandimenti duplicati o fasce nere ai lati.
Esportare i banner dalla singola foto con soli ritagli e ridimensionamento
(`scripts/esporta-banner-v7.mjs`). Spostare la precedente foto di Eventi con le
persone di I.Pelle in Azienda; per Eventi usare una nuova scena coerente di fiera
industriale. Servizi è approvato. Non cambiare testi o impaginazione.

Revisione esplicita del 14 dicembre 2026 per "Dove siamo": l'utente autorizza
la rielaborazione UX/UI di questa sezione. Usare uno screenshot reale di Google
Maps della sede come sfondo statico della sezione, senza mappa interattiva o
riquadro cartografico separato. Recapiti a sinistra, cartografia chiara in grigio,
accenti del progetto e testo sempre leggibile. Su mobile la cartografia emerge
nella parte bassa dello stesso sfondo. Il segnaposto deve restare ancorato al
punto reale della schermata anche nei ritagli responsive. Fonte e coordinate
verificate sono in `scripts/dati/mappa-sede-v8.json`.
