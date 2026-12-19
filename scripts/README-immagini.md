# Ritagli delle immagini

## Revisione 6: scene intere e sede

La preferenza più recente è conservare l'aspetto delle foto originali di Home,
Servizi e Prodotti: niente persone aggiunte o scontorni di spalle e busti.
`scripts/foto-sito-v6-esiti.json` elenca i master selezionati, i prompt dello
strumento integrato `image_gen` e la provenienza della cartografia.

`node scripts/esporta-banner-v6.mjs` adatta quattro scene intere alle dimensioni
rilevate in `migrazione/revisione-v6/prima/misure.json`. Eseguirlo per ultimo se
si rigenerano i ritagli precedenti. `ricomponi-foto-azienda.mjs --solo-azienda`
aggiorna soltanto il banner Azienda, con soggetti leggermente più grandi e a
sinistra. `genera-mappa-sede.mjs` ricrea la mappa vettoriale da dati stradali reali,
usando il punto esatto del link Google Maps della sede; non è una mappa generata
dall'AI. Backup precedente: `backup-immagini/revisione-v6-2026-12-13/`.

## Revisione completa delle immagini, versione 5

`scripts/foto-sito-v5-completo.json` conserva tutti i file selezionati e i prompt esatti delle
elaborazioni con `image_gen` integrato. Le sorgenti e gli scontorni con trasparenza
sono in `public/media/elaborate/*-master-v5.png`.

`node scripts/esporta-foto-sito.mjs` adatta questi master ai riquadri originali di
Home, Servizi, Prodotti, Eventi e Contatti, anche in inglese. Riutilizza la foto
del team a Expo Biomasa per Eventi; Contatti usa una composizione illustrativa
con telefono e disegni tecnici, senza rappresentare una sede inventata. Le schede
Meccanica e Ventilatori hanno sorgenti quadrate con soggetti interi; gli altri
prodotti, il ritratto e le tecnologie riutilizzano gli originali senza gli zoom
eccessivi precedenti.

Eseguire l'esportatore **dopo** `ricomponi-foto-azienda.mjs`, perché sostituisce
anche il vecchio sfondo architettonico dei recapiti. Tutti i master precedenti
restano disponibili. Backup prima della revisione:
`backup-immagini/revisione-completa-2026-12-13/`.

Le foto di Host, Smart Building e Klimahouse conservano le persone documentate
nelle rispettive immagini: gli scontorni completano i bordi tagliati e permettono
di posizionare i volti senza sovrapporli ai titoli. Le composizioni per mobile
tengono i soggetti nella zona inferiore destra, libera dal titolo.

I banner della revisione usano formati aggiuntivi per 320, 390, 550, 768, 1024,
1440, 1920, 2560 e 3440 px: questo limita i nuovi tagli introdotti da `cover`
alle larghezze intermedie. Le altezze e l'impaginazione rimangono quelle del sito.

## Foto ricomposte, senza modifiche al sito

Per il banner Azienda e lo sfondo dei recapiti, le sorgenti ritoccate sono
`public/media/elaborate/azienda-master-v3.png` e `contatti-master-v3.png`.
I prompt di modifica con lo strumento integrato `image_gen` sono conservati in
`migrazione/foto-company/prompt-elaborazioni.json`.

`node scripts/ricomponi-foto-azienda.mjs` esporta i formati per i riquadri originali
e aggiorna soltanto il manifest delle immagini. Eseguirlo anche dopo un'eventuale
rigenerazione generale dei ritagli. Non cambiare pagine, testi o CSS per adattare
i banner alle fotografie.

Il centro dei soggetti nei banner ricomposti segue il contenitore del titolo
(massimo 1140 px), invece del bordo destro dello schermo. In Azienda è al 65%
su desktop, al 67% su tablet e al 77% su mobile; per gli altri ritratti è al 67%
su desktop e al 70% su tablet. La scala dei volti resta invariata.

Le foto originali in `public/media/` restano disponibili. Le versioni ritagliate sono in `public/media/ritagli/` e vengono selezionate con `<picture>` ai breakpoint del sito: mobile fino a 550 px, tablet da 551 a 1024 px, desktop da 1025 px. Ogni formato ha un `srcset` per i display ad alta densità.

`ritagli-immagini.json` contiene le misure dei riquadri rilevate nel browser, il centro del soggetto (coordinate da 0 a 1) e lo zoom. Le misure di riferimento sono 1440 × 900, 768 × 1024 e 390 × 844; `object-fit` adatta i banner alle altre misure e all'altezza del testo. Le voci hero includono il percorso per distinguere banner con la stessa foto e altezze diverse, anche in inglese.

Le foto riempiono il riquadro senza fasce aggiunte. `dispositivi` permette di impostare centro e zoom distinti per desktop, tablet e mobile: le inquadrature vanno scelte osservando gli screenshot delle pagine nel browser headless, compresi i titoli sovrapposti. La risoluzione disponibile della sorgente limita il dettaglio delle immagini più piccole.

Per alcuni ritratti nei banner panoramici, `composizione: "ritratto"` conserva i volti in primo piano e completa lo sfondo con una versione morbida della stessa fotografia. Il titolo rimane sulla parte libera del banner, senza rettangoli o fasce nere. Su mobile viene usato il ritaglio diretto.

I banner hanno anche varianti per monitor da 1600 e da 2200 px: il testo ha larghezza massima fissa, quindi a 1920/2560 px il riquadro diventa più panoramico. Questi tagli impediscono che `object-fit` elimini di nuovo la parte superiore dei volti sui monitor larghi.

Per rigenerare dopo aver modificato le inquadrature:

```powershell
node scripts/ritaglia-immagini.mjs
```

Il comando crea prima un backup di tutte le immagini di `public/` e `data/`, con verifiche SHA-256, in `backup-immagini/<data>/`. Si può riutilizzare un backup specifico:

```powershell
node scripts/ritaglia-immagini.mjs --backup=backup-immagini/2026-12-12T20-48-28
```

Il manifest utilizzato dai componenti è `src/data/ritagli-immagini.json`. Il dettaglio di ogni ritaglio viene salvato in `backup-immagini/<data>/elaborazione/ritagli.json`. I backup sono locali, esclusi da Git e dalla pubblicazione del sito.

Per ripristinare l'aspetto precedente, ripristinare i componenti che usano `ImmagineRitagliata` e il relativo stile del ritratto; i file precedenti delle immagini non sono stati sovrascritti.
