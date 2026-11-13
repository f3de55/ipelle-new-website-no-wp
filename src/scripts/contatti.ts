import { actions, isInputError } from 'astro:actions';

const messaggi = {
  it: {
    inviato: 'Grazie per il tuo messaggio. È stato inviato.',
    errore: 'Si è verificato un errore durante il tentativo di inviare il tuo messaggio. Riprova più tardi.',
    campi: 'Uno o più campi contengono un errore. Controlla e riprova.',
    obbligatorio: 'Compila questo campo.',
    email: 'Inserisci un indirizzo email.',
  },
  en: {
    inviato: 'Thank you for your message. It has been sent.',
    errore: 'There was an error trying to send your message. Please try again later.',
    campi: 'One or more fields have an error. Please check and try again.',
    obbligatorio: 'Please fill out this field.',
    email: 'Please enter an email address.',
  },
};

document.querySelectorAll<HTMLFormElement>('[data-modulo]').forEach((modulo) => {
  const testi = messaggi[modulo.dataset.modulo as keyof typeof messaggi];
  const invio = modulo.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const consenso = modulo.querySelector<HTMLInputElement>('input[name=consenso]')!;
  const esito = modulo.querySelector<HTMLElement>('.modulo-esito')!;
  const inizio = modulo.querySelector<HTMLInputElement>('input[name=inizio]')!;
  const campi = [...modulo.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[required]:not([type=checkbox]), textarea[required]')];
  inizio.value = String(Date.now());

  const mostra = (testo: string, stato: string) => {
    esito.textContent = testo;
    esito.hidden = false;
    modulo.dataset.stato = stato;
  };
  const pulisci = () => {
    modulo.querySelectorAll('.modulo-errore').forEach((e) => e.remove());
    campi.forEach((c) => c.removeAttribute('aria-invalid'));
  };
  const segnala = (campo: HTMLInputElement | HTMLTextAreaElement, testo: string) => {
    campo.setAttribute('aria-invalid', 'true');
    const nota = document.createElement('span');
    nota.className = 'modulo-errore';
    nota.textContent = testo;
    campo.after(nota);
  };

  consenso.addEventListener('change', () => (invio.disabled = !consenso.checked));

  modulo.addEventListener('submit', async (e) => {
    e.preventDefault();
    pulisci();
    let validi = true;
    for (const campo of campi) {
      if (!campo.value.trim()) segnala(campo, testi.obbligatorio);
      else if (campo.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campo.value.trim())) segnala(campo, testi.email);
      else continue;
      validi = false;
    }
    if (!validi) return mostra(testi.campi, 'errore');
    invio.disabled = true;
    const { error } = await actions.contatti.invia(new FormData(modulo));
    if (!error) {
      modulo.reset();
      inizio.value = String(Date.now());
      return mostra(testi.inviato, 'inviato');
    }
    mostra(isInputError(error) ? testi.campi : testi.errore, 'errore');
    invio.disabled = !consenso.checked;
  });
});
