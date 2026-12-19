// Editor di testo: comandi nativi del browser, l'HTML viene ripulito al salvataggio.
import { LINK_SICURO } from '../../lib/admin/html';

/** «www.sito.it» e «nome@sito.it» diventano link validi. */
function linkCompleto(testo: string) {
  if (LINK_SICURO.test(testo)) return testo;
  return /^[^\s/]+@[^\s/]+$/.test(testo) ? `mailto:${testo}` : `https://${testo}`;
}

const linkAttuale = () => {
  const nodo = getSelection()?.anchorNode;
  return (nodo instanceof Element ? nodo : nodo?.parentElement)?.closest<HTMLAnchorElement>('.editor-testo a');
};

const finestra = document.querySelector<HTMLDialogElement>('[data-finestra-link]')!;
const campoLink = finestra.querySelector('input')!;
finestra.querySelector('[data-chiudi-finestra]')!.addEventListener('click', () => finestra.close('annulla'));

/** Chiede l'indirizzo in una finestra e lo applica al testo selezionato (o al link sotto il cursore). */
async function chiediLink(editor: HTMLElement) {
  const selezione = getSelection()!;
  const posto = selezione.rangeCount ? selezione.getRangeAt(0).cloneRange() : undefined;
  const attuale = linkAttuale();
  campoLink.value = attuale?.getAttribute('href')?.replace(/^mailto:/, '') ?? '';
  finestra.querySelector<HTMLElement>('[data-togli-link]')!.hidden = !attuale;
  finestra.returnValue = 'annulla';
  finestra.showModal();
  campoLink.select();
  await new Promise((fatto) => finestra.addEventListener('close', fatto, { once: true }));

  // Aprendo la finestra la selezione si perde: si rimette dov'era.
  editor.focus();
  if (posto) {
    selezione.removeAllRanges();
    selezione.addRange(posto);
  }
  const testo = campoLink.value.trim();
  if (finestra.returnValue === 'annulla' || (finestra.returnValue === 'applica' && !testo && !attuale)) return;
  // Con il cursore dentro un link si agisce su tutto il link.
  if (attuale && selezione.isCollapsed) selezione.selectAllChildren(attuale);
  if (finestra.returnValue === 'togli' || !testo) document.execCommand('unlink');
  else if (!selezione.isCollapsed) document.execCommand('createLink', false, linkCompleto(testo));
  else {
    const link = Object.assign(document.createElement('a'), { href: linkCompleto(testo), textContent: testo });
    document.execCommand('insertHTML', false, link.outerHTML);
  }
}

export function preparaEditor(radice: HTMLElement) {
  document.execCommand('defaultParagraphSeparator', false, 'p');
  radice.querySelectorAll<HTMLElement>('[data-editor]').forEach((editor) => {
    const testo = editor.querySelector<HTMLElement>('.editor-testo')!;
    const campo = editor.querySelector('textarea')!;
    const pulsanti = [...editor.querySelectorAll<HTMLButtonElement>('[data-comando]')];
    const aggiorna = () => (campo.value = testo.innerHTML);

    // I pulsanti accesi dicono che formato ha il testo sotto il cursore.
    const accendi = () => {
      if (!testo.contains(getSelection()?.anchorNode ?? null)) return;
      pulsanti.forEach((p) => {
        const { comando, valore } = p.dataset;
        const attivo =
          comando === 'createLink' ? !!linkAttuale() : valore ? document.queryCommandValue('formatBlock') === valore : document.queryCommandState(comando!);
        p.setAttribute('aria-pressed', String(attivo));
      });
    };
    document.addEventListener('selectionchange', accendi);

    editor.querySelector('[role="toolbar"]')!.addEventListener('mousedown', (e) => e.preventDefault());
    pulsanti.forEach((pulsante) =>
      pulsante.addEventListener('click', async () => {
        const { comando, valore } = pulsante.dataset;
        testo.focus();
        if (comando === 'createLink') await chiediLink(testo);
        else document.execCommand(comando!, false, valore);
        aggiorna();
        accendi();
        campo.dispatchEvent(new Event('input', { bubbles: true }));
      }),
    );
    // In un editor vuoto anche la prima riga deve nascere dentro un paragrafo.
    testo.addEventListener('focus', () => {
      if (!testo.textContent?.trim() && !testo.querySelector('p, h2, h3, li')) document.execCommand('formatBlock', false, 'p');
    });
    testo.addEventListener('input', aggiorna);
    testo.addEventListener('paste', (e) => {
      e.preventDefault();
      document.execCommand('insertText', false, e.clipboardData?.getData('text/plain') ?? '');
    });
  });
}
