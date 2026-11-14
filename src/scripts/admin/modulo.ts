import { actions, isInputError } from 'astro:actions';
import { slugDa } from '../../lib/slug';

const modulo = document.querySelector<HTMLFormElement>('[data-modulo]')!;
const errore = document.querySelector<HTMLElement>('[data-errore]')!;
let modificato = false;

// Schede delle lingue
const schede = [...document.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
const mostra = (scheda: HTMLButtonElement) =>
  schede.forEach((s) => {
    s.setAttribute('aria-selected', String(s === scheda));
    document.getElementById(s.getAttribute('aria-controls')!)!.hidden = s !== scheda;
  });
schede.forEach((s) => s.addEventListener('click', () => mostra(s)));

// Editor di testo: comandi nativi del browser, l'HTML viene ripulito al salvataggio.
document.execCommand('defaultParagraphSeparator', false, 'p');
document.querySelectorAll<HTMLElement>('[data-editor]').forEach((editor) => {
  const testo = editor.querySelector<HTMLElement>('.editor-testo')!;
  const campo = editor.querySelector('textarea')!;
  const aggiorna = () => (campo.value = testo.innerHTML);
  editor.querySelector('[role="toolbar"]')!.addEventListener('mousedown', (e) => e.preventDefault());
  editor.querySelectorAll<HTMLButtonElement>('[data-comando]').forEach((pulsante) =>
    pulsante.addEventListener('click', () => {
      const { comando, valore } = pulsante.dataset;
      testo.focus();
      if (comando === 'createLink') {
        const url = prompt('Indirizzo del link (vuoto per toglierlo):', 'https://');
        if (url === null) return;
        document.execCommand(url && url !== 'https://' ? 'createLink' : 'unlink', false, url);
      } else document.execCommand(comando!, false, valore);
      aggiorna();
      modificato = true;
    }),
  );
  testo.addEventListener('input', aggiorna);
  testo.addEventListener('paste', (e) => {
    e.preventDefault();
    document.execCommand('insertText', false, e.clipboardData?.getData('text/plain') ?? '');
  });
});

// Indirizzo proposto dal nome, finché non lo si scrive a mano.
document.querySelectorAll<HTMLElement>('[role="tabpanel"]').forEach((pannello) => {
  const nome = pannello.querySelector<HTMLInputElement>('[data-principale]');
  const indirizzo = pannello.querySelector<HTMLInputElement>('[data-slug]');
  if (!nome || !indirizzo) return;
  const proponi = () => (indirizzo.placeholder = slugDa(nome.value));
  proponi();
  nome.addEventListener('input', proponi);
});

// Anteprima dell'immagine scelta
document.querySelectorAll<HTMLElement>('[data-immagine]').forEach((blocco) => {
  const anteprima = blocco.querySelector('img')!;
  blocco.querySelector<HTMLInputElement>('input[type="file"]')!.addEventListener('change', (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    anteprima.src = URL.createObjectURL(file);
    anteprima.hidden = false;
  });
});

modulo.addEventListener('input', () => (modificato = true));
window.addEventListener('beforeunload', (e) => {
  if (modificato) e.preventDefault();
});

modulo.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!modulo.reportValidity()) return;
  const pulsante = modulo.querySelector<HTMLButtonElement>('[type="submit"]')!;
  pulsante.disabled = true;
  pulsante.textContent = 'Salvataggio…';
  const { data, error } = await actions.admin.salva(new FormData(modulo));
  if (!error) {
    modificato = false;
    location.href = `${modulo.dataset.elenco}?esito=salvato#${data.id}`;
    return;
  }
  if (error.code === 'UNAUTHORIZED') {
    errore.querySelector('span')!.textContent = 'Sessione scaduta: apri il sito in un’altra scheda, accedi di nuovo e poi torna qui a salvare.';
  } else errore.querySelector('span')!.textContent = isInputError(error) ? 'Controlla i campi del modulo.' : error.message;
  errore.hidden = false;
  errore.scrollIntoView({ behavior: 'smooth', block: 'center' });
  pulsante.disabled = false;
  pulsante.textContent = 'Salva';
});
