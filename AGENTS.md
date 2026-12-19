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

## Immagini: preferenze dell'utente (dicembre 2026)

Le foto attuali sono approvate. Se vanno rifatte:

- Verificare a occhio, con screenshot nel browser headless su PC, tablet e
  mobile, prima e dopo. Non basta controllare misure o caricamento.
- Modificare i file immagine (ritaglio, ricomposizione, estensione, ritocco),
  mai testi, sezioni o impaginazione. Conservare un backup prima di sostituire.
- Le foto riempiono il riquadro: niente fasce nere, due livelli o ingrandimenti
  duplicati; scene fotografiche naturali, una sola foto continua per banner.
- Soggetti ben visibili nella zona centrale destra, vicini ai titoli senza
  coprirli, allineati al contenitore centrale (non al bordo del monitor). Volti
  né enormi né tagliati; mani, teste, braccia e oggetti principali interi.
- Non aggiungere volti o persone ai busti anonimi; non scontornare la spalla
  della Home. Eventi: scena di fiera industriale; Azienda: le persone di
  I.Pelle in fiera; Contatti: immagine digitale attuale (niente telefono fisso
  o blocco note), nessun edificio estraneo o sede inventata.
- "Dove siamo": cartografia reale della sede (Via della Vittoria 37) come
  sfondo statico in grigio, con segnaposto ancorato al punto vero anche nei
  ritagli responsive; recapiti a sinistra, testo sempre leggibile.

I ritagli per dispositivo sono descritti in `src/data/ritagli-immagini.json`
(vedi `CLAUDE.md`).
