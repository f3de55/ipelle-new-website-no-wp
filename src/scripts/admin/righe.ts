import { datiDi } from '../../lib/testo';

class Righe {
  private readonly elenco: HTMLElement;
  private readonly modello: HTMLTemplateElement;
  private readonly testo: HTMLTextAreaElement;

  constructor(blocco: HTMLElement) {
    this.elenco = blocco.querySelector('[data-righe-elenco]')!;
    this.modello = blocco.querySelector('[data-modello-riga]')!;
    this.testo = blocco.querySelector('[data-righe-testo]')!;
    const aggiungi = blocco.querySelector<HTMLButtonElement>('[data-aggiungi-riga]')!;
    aggiungi.hidden = false;
    this.testo.hidden = true;
    datiDi(this.testo.value).forEach(({ nome, valore }) => this.crea(nome, valore));

    aggiungi.addEventListener('click', () => this.crea().focus());
    this.elenco.addEventListener('input', () => this.scrivi());
    this.elenco.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || !(e.target instanceof HTMLInputElement)) return;
      e.preventDefault();
      aggiungi.click();
    });
    this.elenco.addEventListener('click', (e) => {
      const riga = (e.target as HTMLElement).closest('.riga-togli')?.closest('.riga');
      if (!riga) return;
      riga.remove();
      aggiungi.focus();
      this.scrivi();
      this.testo.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  private crea(nome = '', valore = '') {
    const riga = (this.modello.content.cloneNode(true) as DocumentFragment).firstElementChild!;
    const [primo, secondo] = riga.querySelectorAll('input');
    primo.value = nome;
    secondo.value = valore;
    this.elenco.append(riga);
    return primo;
  }

  private scrivi() {
    this.testo.value = [...this.elenco.children]
      .map((riga) => {
        const [nome, valore] = riga.querySelectorAll('input');
        nome.required = !!valore.value.trim();
        valore.required = !!nome.value.trim();
        return nome.required || valore.required ? `${nome.value.replaceAll(':', '').trim()}: ${valore.value.trim()}` : '';
      })
      .filter(Boolean)
      .join('\n');
  }
}

export const preparaRighe = (radice: HTMLElement) => radice.querySelectorAll<HTMLElement>('[data-righe]').forEach((blocco) => new Righe(blocco));
