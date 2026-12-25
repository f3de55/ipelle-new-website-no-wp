import { actions } from 'astro:actions';
import { lingue, type Lingua } from '../../i18n/lingue';
import { dove } from '../../lib/admin/dove';
import { dataBreve } from '../../lib/date';
import { estratto, testoSemplice } from '../../lib/testo';
import { conMarchio, riassunto } from '../../lib/seo';
import { slugDa } from '../../lib/slug';
import { spiegaErrore, togliErrore } from './avvisi';
import { preparaEditor } from './editor';
import { preparaFoto } from './foto';
import { preparaRighe } from './righe';

type Campo = HTMLInputElement | HTMLTextAreaElement;

const modulo = document.querySelector<HTMLFormElement>('[data-modulo]')!;
const salva = modulo.querySelector<HTMLButtonElement>('[data-salva]')!;
const statoModulo = modulo.querySelector<HTMLElement>('[data-stato-modulo]')!;

const campi = Object.fromEntries(
  lingue.map((l) => [l, Object.fromEntries([...modulo.querySelectorAll<Campo>(`[name^="${l}."]`)].map((c) => [c.dataset.campo!, c]))]),
) as Record<Lingua, Record<string, Campo>>;
const principale = (l: Lingua) => Object.values(campi[l]).find((c) => 'principale' in c.dataset)!;
const testoDi = (l: Lingua, campo: string) => campi[l][campo]?.value.trim() ?? '';
const nomeDi = (l: Lingua) => testoDi(l, 'nome') || principale(l).value.trim();

let modificato = false;
function segnaModificato() {
  modificato = true;
  statoModulo.textContent = 'Modifiche da salvare';
  statoModulo.dataset.stato = 'da-salvare';
}

const vista = (l: Lingua) => (modulo.querySelector<HTMLInputElement>(`[data-vista][value="${l}"]`)!.checked = true);
const vistaAttuale = () => modulo.querySelector<HTMLInputElement>('[data-vista]:checked')!.value as Lingua;
let cambiata = false;
modulo.addEventListener(
  'invalid',
  (e) => {
    const lingua = (e.target as HTMLElement).closest<HTMLElement>('[data-lingua]')?.dataset.lingua as Lingua | undefined;
    if (!lingua || cambiata) return;
    cambiata = true;
    setTimeout(() => (cambiata = false));
    vista(lingua);
  },
  true,
);

preparaEditor(modulo);
preparaRighe(modulo);
preparaFoto(modulo, segnaModificato);

modulo.querySelectorAll('[data-una-riga]').forEach((campo) =>
  campo.addEventListener('keydown', (e) => {
    if ((e as KeyboardEvent).key === 'Enter') e.preventDefault();
  }),
);

const dateEvento = ['inizio', 'fine'].map((n) => modulo.querySelector<HTMLInputElement>(`input[name="${n}"]`));
const spunta = modulo.querySelector<HTMLInputElement>('[data-spunta]');
const statoLingua = modulo.querySelector<HTMLElement>('[data-stato-lingua]')!;
const daRivedere = statoLingua.textContent === 'da rivedere';

function aggiorna() {
  modulo.querySelectorAll<HTMLElement>('[data-conta]').forEach((conta) => {
    const campo = document.getElementById(conta.dataset.conta!) as Campo;
    conta.textContent = `${campo.value.length} / ${campo.maxLength}`;
    conta.classList.toggle('campo-conta--piena', campo.value.length >= campo.maxLength);
  });

  for (const l of lingue) {
    const indirizzo = campi[l].slug as HTMLInputElement;
    indirizzo.placeholder = slugDa(nomeDi(l));
    for (const campo of [campi[l].nome, campi[l].titolo]) if (campo && campo !== principale(l)) campo.placeholder = principale(l).value.trim();

    const google = modulo.querySelector<HTMLElement>(`[data-google="${l}"]`)!;
    const parti = `${indirizzo.parentElement!.querySelector('[data-prefisso]')!.textContent}${slugDa(indirizzo.value) || indirizzo.placeholder}`;
    const testo = testoSemplice(testoDi(l, 'breve') || testoDi(l, 'contenuto') || testoDi(l, 'descrizione') || testoDi(l, 'sottotitolo'));
    google.classList.toggle('google--vuoto', !nomeDi(l));
    google.querySelector('[data-google-indirizzo]')!.textContent = parti
      .split('/')
      .filter(Boolean)
      .map((p) => ` › ${p}`)
      .join('');
    google.querySelector('[data-google-titolo]')!.textContent = conMarchio(testoDi(l, 'seo.titolo') || nomeDi(l) || 'Titolo');
    google.querySelector('[data-google-descrizione]')!.textContent =
      testoDi(l, 'seo.descrizione') || riassunto(testo) || 'Qui compaiono le prime frasi del testo.';
  }

  for (const l of lingue) {
    const card = modulo.querySelector<HTMLElement>(`[data-card="${l}"]`);
    if (!card) continue;
    card.querySelector('[data-card-titolo]')!.textContent = nomeDi(l) || 'Titolo';
    if (!dateEvento[0]) continue;
    const date = [...new Set(dateEvento.map((d) => dataBreve(d!.value)))].filter(Boolean);
    card.querySelector('[data-card-date]')!.textContent = [date.join(' - '), testoDi(l, 'luogo')].filter(Boolean).join(', ');
    card.querySelector('[data-card-estratto]')!.textContent = estratto(testoDi(l, 'breve') || testoDi(l, 'contenuto'));
  }

  for (const [nome, campo] of Object.entries(campi.en)) {
    if (nome === 'slug' || nome.startsWith('seo.')) continue;
    if (testoDi('it', nome)) campo.placeholder = `Da tradurre: ${testoDi('it', nome)}`;
  }

  const manca = !nomeDi('en');
  statoLingua.textContent = manca ? (nomeDi('it') ? 'manca' : '') : daRivedere ? 'da rivedere' : '';
  modulo.querySelector<HTMLElement>('[data-manca-titolo]')!.hidden = !manca;

  const [inizio, fine] = dateEvento;
  if (inizio && fine) {
    const inArrivo = !!spunta?.checked;
    fine.setCustomValidity(!inArrivo && inizio.value && fine.value && fine.value < inizio.value ? 'La data di fine è prima di quella di inizio.' : '');
    modulo.querySelector('[data-dove]')!.textContent = dove(inizio.value, fine.value, inArrivo);
  }
}
aggiorna();
modulo.querySelectorAll<HTMLInputElement>('[data-slug]').forEach((campo) => campo.addEventListener('change', () => (campo.value = slugDa(campo.value))));
modulo.addEventListener('input', (e) => {
  if ('vista' in (e.target as HTMLElement).dataset) return;
  segnaModificato();
  aggiorna();
});

window.addEventListener('beforeunload', (e) => {
  if (modificato) e.preventDefault();
});
document.addEventListener('keydown', (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 's') return;
  e.preventDefault();
  if (!salva.disabled) modulo.requestSubmit(salva);
});

async function confermaInglese() {
  const scritti = Object.values(campi.en).some((c) => testoSemplice(c.value));
  if (nomeDi('en') || !scritti) return true;
  const finestra = document.querySelector<HTMLDialogElement>('[data-finestra-inglese]')!;
  finestra.returnValue = 'completa';
  finestra.showModal();
  await new Promise((fatto) => finestra.addEventListener('close', fatto, { once: true }));
  if (finestra.returnValue === 'salva') return true;
  vista('en');
  principale('en').focus();
  return false;
}

const POSIZIONE = 'posizione-modulo';
modulo.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (salva.disabled || !(await confermaInglese())) return;
  togliErrore();
  salva.disabled = true;
  salva.textContent = 'Salvo…';
  const esito = await actions.admin.salva(new FormData(modulo)).catch(() => undefined);
  if (esito?.data) {
    modificato = false;
    sessionStorage.setItem(POSIZIONE, String(scrollY));
    return location.replace(`/admin/${modulo.dataset.collezione}/${esito.data.id}/?esito=salvato${vistaAttuale() === 'en' ? '&lingua=en' : ''}`);
  }
  spiegaErrore(esito?.error);
  salva.disabled = false;
  salva.textContent = 'Salva';
});

const posizione = sessionStorage.getItem(POSIZIONE);
if (posizione) {
  sessionStorage.removeItem(POSIZIONE);
  scrollTo({ top: Number(posizione), behavior: 'instant' });
}
