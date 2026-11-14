document.querySelectorAll<HTMLFormElement>('[data-conferma]').forEach((form) =>
  form.addEventListener('submit', (e) => {
    if (!confirm(form.dataset.conferma)) e.preventDefault();
  }),
);

const cerca = document.querySelector<HTMLInputElement>('[data-cerca]');
cerca?.addEventListener('input', () => {
  const testo = cerca.value.trim().toLowerCase();
  document.querySelectorAll<HTMLElement>('.riga').forEach((riga) => (riga.hidden = !riga.dataset.testo!.includes(testo)));
});
