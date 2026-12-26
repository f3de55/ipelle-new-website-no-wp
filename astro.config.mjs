// @ts-check
import { defineConfig, envField, sessionDrivers } from 'astro/config';
import node from '@astrojs/node';
import presentazione from './presentazione/index.mjs';
import revisione from './revisione/index.mjs';

export default defineConfig({
  site: 'https://www.ipelle.eu',

  output: 'server',
  adapter: node({ mode: 'standalone' }),
  integrations: [presentazione({ sessione: 'dashboard', accesso: '/admin/accedi/', cornice: './src/layouts/Admin.astro' }), revisione()],

  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  vite: { server: { watch: { ignored: ['**/data/**'] } } },

  devToolbar: { enabled: false },

  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },

  session: {
    driver: sessionDrivers.fsLite({ base: `${process.env.DATA_DIR ?? './data'}/sessioni` }),
    cookie: { name: 'ipelle-sessione', sameSite: 'lax' },
    ttl: 60 * 60 * 12,
  },

  security: {
    actionBodySizeLimit: 45 * 1024 * 1024,
    allowedDomains: [
      { hostname: 'ipelle.eu', protocol: 'https' },
      { hostname: 'www.ipelle.eu', protocol: 'https' },
      { hostname: 'localhost' },
      { hostname: '127.0.0.1' },
      ...(process.env.ANTEPRIMA ? [{ hostname: '**.trycloudflare.com', protocol: 'https' }] : []),
    ],
  },

  env: {
    schema: {
      DASHBOARD_PASSWORD: envField.string({ context: 'server', access: 'secret', optional: true }),
      DATA_DIR: envField.string({ context: 'server', access: 'secret', default: './data' }),
    },
  },
});
