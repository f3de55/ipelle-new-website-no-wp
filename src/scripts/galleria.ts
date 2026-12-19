// Foto a tutto schermo, come PhotoSwipe: clic per ingrandire dove si clicca, trascinare per spostarsi,
// chiusura con la X, Esc, clic fuori dalla foto o trascinando in giù (sul telefono).
const INGRANDIMENTO_FOTO = 2.5;
const SOGLIA_FOTO = 6;

document.querySelectorAll<HTMLElement>('[data-galleria]').forEach((galleria) => {
  const dialogo = galleria.querySelector<HTMLDialogElement>('dialog')!;
  const foto = dialogo.querySelector<HTMLImageElement>('[data-foto]')!;
  let scala = 1;
  let x = 0;
  let y = 0;
  let presa: { x: number; y: number; da: { x: number; y: number }; mossa: boolean } | undefined;

  const disegna = (lento = true) => {
    foto.style.transition = lento ? '' : 'none';
    foto.style.transform = `translate(${x}px, ${y}px) scale(${scala})`;
    foto.classList.toggle('ingrandita', scala > 1);
  };
  // Ingrandita, la foto non si stacca dai bordi dello schermo.
  const limita = () => {
    const r = { w: foto.offsetWidth * scala, h: foto.offsetHeight * scala };
    const mx = Math.max(0, (r.w - innerWidth) / 2);
    const my = Math.max(0, (r.h - innerHeight) / 2);
    x = Math.min(mx, Math.max(-mx, x));
    y = Math.min(my, Math.max(-my, y));
  };
  const azzera = () => {
    scala = 1;
    x = y = 0;
    disegna();
  };

  galleria.querySelector('[data-apri]')!.addEventListener('click', (e) => {
    e.preventDefault();
    azzera();
    dialogo.showModal();
  });
  dialogo.addEventListener('close', azzera);
  // Tutto ciò che non è la foto chiude: lo sfondo, la didascalia, la X.
  dialogo.addEventListener('click', (e) => {
    if (e.target !== foto) dialogo.close();
  });

  foto.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    foto.setPointerCapture(e.pointerId);
    presa = { x: e.clientX, y: e.clientY, da: { x, y }, mossa: false };
  });
  foto.addEventListener('pointermove', (e) => {
    if (!presa) return;
    const [dx, dy] = [e.clientX - presa.x, e.clientY - presa.y];
    if (!presa.mossa && Math.hypot(dx, dy) < SOGLIA_FOTO) return;
    presa.mossa = true;
    if (scala > 1) {
      x = presa.da.x + dx;
      y = presa.da.y + dy;
      limita();
    } else y = dy;
    disegna(false);
  });
  foto.addEventListener('pointerup', (e) => {
    if (!presa) return;
    const { mossa } = presa;
    presa = undefined;
    if (mossa) {
      // Trascinata in giù (o in su) senza ingrandimento: si chiude.
      if (scala === 1) Math.abs(y) > 90 ? dialogo.close() : azzera();
      return;
    }
    if (scala > 1) return azzera();
    const r = foto.getBoundingClientRect();
    scala = INGRANDIMENTO_FOTO;
    x = -(e.clientX - (r.left + r.width / 2)) * (scala - 1);
    y = -(e.clientY - (r.top + r.height / 2)) * (scala - 1);
    limita();
    disegna();
  });
  foto.addEventListener('pointercancel', () => {
    presa = undefined;
    if (scala === 1) azzera();
  });
});
