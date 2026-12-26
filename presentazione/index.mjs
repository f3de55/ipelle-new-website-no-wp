// @ts-check
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * @param {{ sessione?: string, accesso?: string, cornice?: string }} [opzioni]
 * @returns {import('astro').AstroIntegration}
 */
export default function presentazione({ cornice, ...riservata } = {}) {
  const file = (/** @type {string} */ nome) => fileURLToPath(new URL(nome, import.meta.url));
  return {
    name: 'presentazione',
    hooks: {
      'astro:config:setup'({ config, injectRoute, addMiddleware, updateConfig }) {
        const pagina = (/** @type {string} */ pattern, /** @type {string} */ nome, cartella = 'pagine') =>
          injectRoute({ pattern, entrypoint: file(`./${cartella}/${nome}`) });
        pagina('/presentazione', 'presentazione.astro');
        pagina('/presentazione/anteprima', 'anteprima.astro');
        pagina('/presentazione/esempio/[pagina]', 'esempio.astro');
        pagina('/presentazione/file/[nome].webp', 'file.ts');
        pagina('/presentazione/file/[nome].pdf', 'file.ts');
        if (riservata.sessione) {
          pagina('/admin/presentazione', 'elenco.astro', 'gestione');
          pagina('/admin/presentazione/[voce]', 'modifica.astro', 'gestione');
          pagina('/admin/presentazione/salva', 'salva.ts', 'gestione');
          pagina('/admin/presentazione/carica', 'carica.ts', 'gestione');
        }
        addMiddleware({ order: 'pre', entrypoint: file('./middleware.ts') });
        const sua = cornice && fileURLToPath(new URL(cornice, config.root));
        if (sua && !existsSync(sua)) throw new Error(`Presentazione: la cornice ${cornice} non esiste.`);
        updateConfig({
          vite: {
            define: { __PRESENTAZIONE__: JSON.stringify(riservata) },
            resolve: { alias: { 'presentazione-cornice': sua || file('./gestione/Cornice.astro') } },
          },
        });
      },
    },
  };
}
