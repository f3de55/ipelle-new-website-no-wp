document.querySelectorAll<HTMLElement>('[data-galleria]').forEach((galleria) => {
  const dialogo = galleria.querySelector<HTMLDialogElement>('dialog')!;
  const collegamento = galleria.querySelector<HTMLAnchorElement>('[data-zoom]')!;

  const apri = (e: Event) => {
    e.preventDefault();
    dialogo.showModal();
  };
  galleria.querySelector('[data-apri]')?.addEventListener('click', apri);
  collegamento.addEventListener('click', apri);
  dialogo.addEventListener('click', (e) => {
    if (e.target === dialogo || (e.target as HTMLElement).closest('[data-chiudi]')) dialogo.close();
  });

  if (!matchMedia('(hover: hover)').matches) return;
  const zoom = new Image();
  zoom.className = 'galleria-zoom';
  zoom.alt = '';
  zoom.setAttribute('aria-hidden', 'true');
  zoom.src = collegamento.dataset.zoom!;
  collegamento.append(zoom);
  const muovi = (e: MouseEvent) => {
    const r = collegamento.getBoundingClientRect();
    const x = Math.min(Math.max(e.clientX - r.left, 0), r.width) / r.width;
    const y = Math.min(Math.max(e.clientY - r.top, 0), r.height) / r.height;
    zoom.style.transform = `translate(${-x * (zoom.naturalWidth - r.width)}px, ${-y * (zoom.naturalHeight - r.height)}px)`;
  };
  collegamento.addEventListener('mouseenter', (e) => {
    collegamento.classList.add('zoom-attivo');
    muovi(e);
  });
  collegamento.addEventListener('mousemove', muovi);
  collegamento.addEventListener('mouseleave', () => collegamento.classList.remove('zoom-attivo'));
});
