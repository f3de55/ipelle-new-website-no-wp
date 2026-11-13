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

document.querySelectorAll<HTMLFormElement>('form.wpcf7-form').forEach((modulo) => {
  const contenitore = modulo.closest<HTMLElement>('.wpcf7');
  const lingua = (modulo.querySelector<HTMLInputElement>('input[name=lingua]')?.value ?? 'it') as keyof typeof messaggi;
  const testi = messaggi[lingua];
  const invio = modulo.querySelector<HTMLInputElement>('.wpcf7-submit')!;
  const consenso = modulo.querySelector<HTMLInputElement>('input[name="acceptance-1"]')!;
  const risposta = modulo.querySelector<HTMLElement>('.wpcf7-response-output')!;
  const annuncio = contenitore?.querySelector<HTMLElement>('.screen-reader-response p');
  const inizio = modulo.querySelector<HTMLInputElement>('input[name=inizio]');
  contenitore?.classList.replace('no-js', 'js');
  if (inizio) inizio.value = String(Date.now());

  const stato = (nome: string) => {
    modulo.className = modulo.className.replace(/\b(init|invalid|sent|failed|submitting|spam)\b/g, '').trim() + ' ' + nome;
    modulo.dataset.status = nome;
  };
  const rispondi = (testo: string) => {
    risposta.textContent = testo;
    risposta.setAttribute('aria-hidden', 'false');
    if (annuncio) annuncio.textContent = testo;
  };
  const pulisciErrori = () => {
    modulo.querySelectorAll('.wpcf7-not-valid-tip').forEach((e) => e.remove());
    modulo.querySelectorAll('.wpcf7-not-valid').forEach((e) => {
      e.classList.remove('wpcf7-not-valid');
      e.setAttribute('aria-invalid', 'false');
    });
  };
  const segnala = (campo: HTMLInputElement | HTMLTextAreaElement, testo: string) => {
    campo.classList.add('wpcf7-not-valid');
    campo.setAttribute('aria-invalid', 'true');
    const nota = document.createElement('span');
    nota.className = 'wpcf7-not-valid-tip';
    nota.setAttribute('aria-hidden', 'true');
    nota.textContent = testo;
    campo.closest('.wpcf7-form-control-wrap')?.append(nota);
  };

  invio.disabled = !consenso.checked;
  consenso.addEventListener('change', () => (invio.disabled = !consenso.checked));

  modulo.addEventListener('submit', async (e) => {
    e.preventDefault();
    pulisciErrori();
    let validi = true;
    modulo.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('.wpcf7-validates-as-required').forEach((campo) => {
      if (!campo.value.trim()) {
        segnala(campo, testi.obbligatorio);
        validi = false;
      } else if (campo.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campo.value.trim())) {
        segnala(campo, testi.email);
        validi = false;
      }
    });
    if (!validi) {
      stato('invalid');
      rispondi(testi.campi);
      return;
    }
    stato('submitting');
    invio.disabled = true;
    const { error } = await actions.contatti.invia(new FormData(modulo));
    if (!error) {
      stato('sent');
      rispondi(testi.inviato);
      modulo.reset();
      if (inizio) inizio.value = String(Date.now());
      invio.disabled = true;
      return;
    }
    if (isInputError(error)) {
      stato('invalid');
      rispondi(testi.campi);
    } else {
      stato('failed');
      rispondi(testi.errore);
    }
    invio.disabled = !consenso.checked;
  });
});
