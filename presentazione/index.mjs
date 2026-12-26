// @ts-check
import { fileURLToPath } from 'node:url';

/**
 * @param {{ sessione?: string, accesso?: string }} [riservata]
 * @returns {import('astro').AstroIntegration}
 */
export default function presentazione(riservata = {}) {
  const file = (/** @type {string} */ nome) => fileURLToPath(new URL(nome, import.meta.url));
  return {
    name: 'presentazione',
    hooks: {
      'astro:config:setup'({ injectRoute, addMiddleware, updateConfig }) {
        injectRoute({ pattern: '/presentazione', entrypoint: file('./pagine/presentazione.astro') });
        injectRoute({ pattern: '/presentazione/esempio/[pagina]', entrypoint: file('./pagine/esempio.astro') });
        addMiddleware({ order: 'pre', entrypoint: file('./middleware.ts') });
        updateConfig({ vite: { define: { __PRESENTAZIONE__: JSON.stringify(riservata) } } });
      },
    },
  };
}
