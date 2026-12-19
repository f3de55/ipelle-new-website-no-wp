// @ts-check
import { defineConfig, envField, sessionDrivers } from 'astro/config';
import node from '@astrojs/node';

export default defineConfig({
  site: 'https://www.ipelle.eu',

  output: 'server',
  adapter: node({ mode: 'standalone' }),

  trailingSlash: 'always',
  build: { format: 'directory' },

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
    // Due immagini da 20 MB più i testi.
    actionBodySizeLimit: 45 * 1024 * 1024,
    allowedDomains: [
      { hostname: '**.up.railway.app', protocol: 'https' },
      { hostname: 'ipelle.eu', protocol: 'https' },
      { hostname: 'www.ipelle.eu', protocol: 'https' },
      // Anteprima pubblica tramite Cloudflare Quick Tunnel.
      { hostname: '**.trycloudflare.com', protocol: 'https' },
      { hostname: 'localhost' },
      { hostname: '127.0.0.1' },
    ],
  },

  env: {
    schema: {
      DASHBOARD_PASSWORD: envField.string({ context: 'server', access: 'secret', optional: true }),
      DATA_DIR: envField.string({ context: 'server', access: 'secret', default: './data' }),
    },
  },
});
