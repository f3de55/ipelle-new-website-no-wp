# Composizioni fotografiche dei banner

Master WebP rielaborati con lo strumento integrato **image_gen**, a partire dalle immagini originali del mirror locale. Azienda usa la foto reale di Christian e Giada alla fiera Host; Contatti è una nuova scena digitale con laptop e smartphone. Home conserva il tema della mano con l'ologramma. I prompt e le sorgenti sono in `prompt.json`.

Le foto sono una sola scena continua, con i soggetti a destra e spazio scuro per il testo. Mani, tablet, volti e oggetti principali guidano i ritagli. La grafica SVG mobile degli hero interni resta quella approvata. Il banner Home ha una composizione fotografica anche mobile e conserva la sua altezza. La foto della sezione «Chi siamo» della Home è ritagliata in 3:2 sotto i 550px: i tre volti originali restano identici e si elimina la parte inferiore della foto.

Le esportazioni effettivamente usate sono in `public/media/banner-v2/`; `src/data/ritagli-immagini.json` le seleziona per pagina, lingua e larghezza. `inquadrature.json` registra master, dimensioni e area da preservare di ogni esportazione. Le foto di eventi già ricomposte e approvate e le grafiche degli eventi conservano i loro originali.

Rigenerazione: `node scripts/esporta-banner.mjs`. Le misure e i riferimenti precedenti necessari alla riesportazione sono versionati in questa cartella. Per raccogliere nuove misure si può usare `node migrazione/banner-v2/misura.mjs` sul server locale e passare il relativo JSON allo script di esportazione. Prima della sostituzione è stato salvato il backup in `migrazione/banner-v2/backup/`.
