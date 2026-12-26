# Presentazione per i clienti

Sistema di presentazione autonomo per Astro: tutto quello che serve sta in questa cartella (pagine, stili, script, caratteri, immagini). Si apre su `/presentazione/`.

## Usarla in un altro progetto

1. Copiare la cartella `presentazione/` nella radice del progetto. Il progetto deve essere `output: 'server'`, con un adapter e `trailingSlash: 'always'`.
2. In `astro.config.mjs`:

```js
import presentazione from './presentazione/index.mjs';

export default defineConfig({
  integrations: [presentazione({ sessione: 'dashboard', accesso: '/admin/accedi/' })],
});
```

`sessione` è la chiave della sessione Astro che dice «ha fatto l’accesso», `accesso` è la pagina in cui si entra (riceve `?da=` con l’indirizzo a cui tornare). Con `presentazione()` senza opzioni la presentazione è visibile a chiunque abbia il link e la gestione non esiste.

`cornice`, facoltativa, è il layout Astro della dashboard in cui mostrare la gestione (riceve `titolo` e `attiva="presentazione"`), per esempio `cornice: './src/layouts/Admin.astro'`. Senza, la gestione ha una pagina sua.

Serve `sharp`. Contenuti e file caricati stanno in `DATA_DIR/presentazione/` (`./data/presentazione/` se `DATA_DIR` non è impostata): la cartella va su un volume persistente e, se ci sono dati dei clienti, fuori da Git.

## Preparare la presentazione per un cliente

Si fa tutto da `/admin/presentazione/`, senza toccare il codice:

1. «Cliente e copertina»: nome, dominio, settore e colore. Compaiono da soli in tutta la presentazione, dove c’è scritto `{cliente}`, `{dominio}` o `{studio}`.
2. Le slide: si tocca quella da cambiare; accanto si vede l’anteprima mentre si scrive. Si spostano, nascondono, duplicano ed eliminano dall’elenco.
3. Immagini e documenti: si scelgono, si trascinano nel riquadro o si incollano. I documenti possono essere PDF.
4. Il sito del cliente: nella slide scegliere «Un’immagine», caricare lo screenshot e segnare la parte da illuminare. Con «Un sito vero» si apre la pagina dal vivo, ma su un altro dominio il browser non permette di illuminarne una parte e alcuni siti rifiutano di farsi mostrare.

`contenuti.ts` contiene la presentazione di partenza.

I percorsi sono due, scelti dai titoli della copertina (`?percorso=restyling`, quello iniziale, o `?percorso=nuovo`): cambiano il capitolo 1, cioè il perché, e i passi che parlano del vecchio sito. In ogni capitolo e slide si sceglie in quale dei due compare.

Ogni passo è una copertina, un pannello di testo o uno o più schermi. Due telefoni insieme diventano un confronto.

## Usarla

Frecce della tastiera o pulsanti in basso. Il numero del passo sta nell’indirizzo (`#passo-12`), quindi si può riaprire dal punto giusto.
