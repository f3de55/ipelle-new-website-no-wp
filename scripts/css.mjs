import { bundle, transform } from 'lightningcss';
import { PurgeCSS } from 'purgecss';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const radice = path.resolve(import.meta.dirname, '..');
const sorgenti = path.join(radice, 'src/styles/modelli');
const uscita = path.join(radice, 'public/css');
const completo = process.argv.includes('--completo');

const contenuti = ['src/**/*.astro', 'src/**/*.ts', 'src/**/*.json', 'data/**/*.json'].map((g) => path.join(radice, g).split(path.sep).join('/'));

const daJs = [
  'e-lazyloaded',
  'elementor-active',
  'highlighted',
  'e-load-more-pagination-end',
  'js',
  'invalid',
  'sent',
  'failed',
  'submitting',
  'spam',
  'wpcf7-not-valid',
  'wpcf7-not-valid-tip',
  'zoomImg',
];

rmSync(uscita, { recursive: true, force: true });
mkdirSync(uscita, { recursive: true });

const manifesto = {};
let prima = 0;
let dopo = 0;
for (const file of readdirSync(sorgenti).filter((f) => f.endsWith('.css'))) {
  const { code } = bundle({ filename: path.join(sorgenti, file), minify: true });
  prima += code.length;
  let css = code.toString();
  if (!completo) {
    const [risultato] = await new PurgeCSS().purge({
      content: contenuti,
      css: [{ raw: css }],
      fontFace: true,
      keyframes: true,
      safelist: {
        standard: daJs,
        deep: [/^pswp/],
        greedy: [/^pswp/, /wpcf7/, /swiper/],
      },
    });
    css = risultato.css;
  }
  const finale = transform({ filename: file, code: Buffer.from(css), minify: true }).code;
  dopo += finale.length;
  const nome = file.replace(/\.css$/, '');
  const impronta = createHash('sha256').update(finale).digest('hex').slice(0, 10);
  writeFileSync(path.join(uscita, `${nome}.${impronta}.css`), finale);
  manifesto[nome] = `/css/${nome}.${impronta}.css`;
}
writeFileSync(path.join(radice, 'src/styles/fogli.json'), JSON.stringify(manifesto, null, 2) + '\n');
console.log(`css: ${Object.keys(manifesto).length} fogli, ${Math.round(prima / 1024)} KB -> ${Math.round(dopo / 1024)} KB`);
