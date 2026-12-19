// Foto del modulo: anteprima dal vivo, controlli prima dell'invio, trascinamento, «Togli».
// Senza sfondo la pagina usa la foto della card, poi una generica: l'anteprima fa lo stesso.

const PESO_MASSIMO = 20 * 1024 * 1024;
const LARGHEZZA_CONSIGLIATA = { sfondo: 1600, altre: 800 };

const conFile = (e: DragEvent) => e.dataTransfer?.types.includes('Files');

class Foto {
  readonly nome: string;
  readonly sfondo: boolean;
  readonly campo: HTMLInputElement;
  private readonly img: HTMLImageElement;
  private readonly salvata: string;
  private readonly nota: HTMLElement;
  private readonly errore: HTMLElement;
  private readonly togli: HTMLElement | null;
  private readonly tolta: HTMLInputElement | null;
  private scelta = '';

  constructor(
    private readonly blocco: HTMLElement,
    private readonly cambiata: () => void,
  ) {
    const trova = <T extends HTMLElement>(s: string) => blocco.querySelector<T>(s);
    this.nome = blocco.dataset.immagine!;
    this.sfondo = 'ripiego' in blocco.dataset;
    this.campo = trova('[data-file]')!;
    this.img = trova('[data-foto]')!;
    this.salvata = 'propria' in this.img.dataset ? this.img.src : '';
    this.nota = trova('[data-nota]')!;
    this.errore = trova('[data-errore-immagine]')!;
    this.togli = trova('[data-togli]');
    this.tolta = trova('[data-tolta]');

    this.campo.addEventListener('change', () => this.scegli());
    this.togli?.addEventListener('click', () => {
      this.campo.value = '';
      this.errore.textContent = '';
      this.libera();
      this.tolta!.value = this.salvata ? '1' : '';
      this.campo.focus();
      this.cambiata();
    });
    blocco.addEventListener('dragover', (e) => blocco.classList.toggle('foto-sopra', !!conFile(e)));
    blocco.addEventListener('dragleave', (e) => !blocco.contains(e.relatedTarget as Node) && blocco.classList.remove('foto-sopra'));
    blocco.addEventListener('drop', (e) => {
      blocco.classList.remove('foto-sopra');
      if (!e.dataTransfer?.files.length) return;
      const primo = new DataTransfer();
      primo.items.add(e.dataTransfer.files[0]);
      this.campo.files = primo.files;
      this.scegli();
    });
  }

  /** La foto propria di questo campo, se c'è. */
  get src() {
    return this.scelta || (this.tolta?.value ? '' : this.salvata);
  }

  private libera() {
    URL.revokeObjectURL(this.scelta);
    this.scelta = '';
  }

  private scegli() {
    const file = this.campo.files?.[0];
    this.errore.textContent = '';
    if (file && !this.campo.accept.split(',').includes(file.type))
      this.errore.textContent = `«${file.name}» non va bene: serve un’immagine JPG, PNG, WebP, AVIF o GIF.`;
    else if (file && file.size > PESO_MASSIMO) this.errore.textContent = `«${file.name}» supera i 20 MB: riducila e riprova.`;
    this.libera();
    if (this.errore.textContent) this.campo.value = '';
    else if (file) {
      this.scelta = URL.createObjectURL(file);
      this.tolta && (this.tolta.value = '');
    }
    this.cambiata();
  }

  /** `card` è la foto della card, che fa da sfondo quando lo sfondo non c'è. */
  mostra(card: string) {
    const propria = this.src;
    const src = propria || (this.sfondo ? card || this.blocco.dataset.ripiego! : '');
    if (this.img.src !== src) this.img.src = src || 'data:,';
    this.img.hidden = !src;
    this.blocco.classList.toggle('senza-foto', !propria);
    const testo = this.campo.parentElement!.querySelector<HTMLElement>('[data-cambia]')!;
    testo.textContent = propria ? testo.dataset.cambia! : testo.dataset.aggiungi!;
    if (this.togli) this.togli.hidden = !propria;
    if (this.campo.required) this.campo.setCustomValidity(propria ? '' : `${testo.dataset.aggiungi}: senza non si può salvare.`);
    this.nota.textContent =
      propria || !this.sfondo ? '' : card ? 'Senza uno sfondo suo, la pagina usa la foto della card.' : 'Senza foto la pagina usa questa, uguale per tutti.';
    if (this.scelta) this.controllaMisura();
  }

  private async controllaMisura() {
    const scelta = this.scelta;
    await this.img.decode().catch(() => {});
    const minima = this.sfondo ? LARGHEZZA_CONSIGLIATA.sfondo : LARGHEZZA_CONSIGLIATA.altre;
    const { naturalWidth } = this.img;
    if (scelta === this.scelta && naturalWidth && naturalWidth < minima)
      this.nota.textContent = `È larga solo ${naturalWidth} px: sugli schermi grandi può apparire sgranata. Meglio almeno ${minima}.`;
  }
}

export function preparaFoto(radice: HTMLElement, modificato: () => void) {
  // Un file lasciato fuori dal riquadro aprirebbe l'immagine al posto della pagina, perdendo le modifiche.
  (['dragover', 'drop'] as const).forEach((tipo) => window.addEventListener(tipo, (e) => conFile(e) && e.preventDefault()));
  const ridisegna = () => {
    const card = foto.find((f) => !f.sfondo)?.src ?? '';
    foto.forEach((f) => f.mostra(card));
  };
  const foto = [...radice.querySelectorAll<HTMLElement>('[data-immagine]')].map(
    (blocco) =>
      new Foto(blocco, () => {
        ridisegna();
        modificato();
      }),
  );
  ridisegna();
}
