// @ts-check
import { fileURLToPath } from 'node:url';

/** @returns {import('astro').AstroIntegration} */
export default function revisione() {
  const file = (/** @type {string} */ nome) => fileURLToPath(new URL(nome, import.meta.url));
  return {
    name: 'revisione',
    hooks: {
      'astro:config:setup'({ injectRoute, addMiddleware }) {
        injectRoute({ pattern: '/admin/revisione', entrypoint: file('./pannello.astro') });
        injectRoute({ pattern: '/admin/revisione/riquadro', entrypoint: file('./riquadro.astro') });
        injectRoute({ pattern: '/admin/revisione/invia', entrypoint: file('./invia.ts') });
        addMiddleware({ order: 'post', entrypoint: file('./middleware.ts') });
      },
    },
  };
}
