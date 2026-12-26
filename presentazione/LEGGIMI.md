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

`sessione` è la chiave della sessione Astro che dice «ha fatto l’accesso», `accesso` è la pagina in cui si entra (riceve `?da=` con l’indirizzo a cui tornare). Con `presentazione()` senza opzioni la presentazione è visibile a chiunque abbia il link.

## Preparare la presentazione per un cliente

- `contenuti.ts`: nome, dominio, settore e colore del cliente, concorrenti, prezzi e testi di ogni passo.
- `immagini/`: sostituire i file tenendo lo stesso nome.
- Siti veri al posto di quelli di esempio: nel passo cambiare `url`. Su un sito esterno l’evidenziazione non funziona (il browser non lo permette) e alcuni siti rifiutano di farsi incorniciare; sulle pagine dello stesso dominio funziona tutto.

I percorsi sono due, scelti dai titoli della copertina (`?percorso=restyling`, quello iniziale, o `?percorso=nuovo`): cambiano il capitolo 1, cioè il perché, e i passi che parlano del vecchio sito. L’ordine dei capitoli sta in fondo a `contenuti.ts`, nella funzione `passi`.

Ogni passo è una copertina, un pannello di testo o uno o più schermi. `evidenzia` è il selettore CSS della parte da illuminare, `telefono: true` mostra il sito dentro un telefono, due telefoni insieme diventano un confronto.

## Usarla

Frecce della tastiera o pulsanti in basso. Il numero del passo sta nell’indirizzo (`#passo-12`), quindi si può riaprire dal punto giusto.
