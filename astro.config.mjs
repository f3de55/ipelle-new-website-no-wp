// @ts-check
import { defineConfig, envField } from 'astro/config';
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

  security: {
    allowedDomains: [
      { hostname: '**.up.railway.app', protocol: 'https' },
      { hostname: 'ipelle.eu', protocol: 'https' },
      { hostname: 'www.ipelle.eu', protocol: 'https' },
      { hostname: 'localhost' },
      { hostname: '127.0.0.1' },
    ],
  },

  env: {
    schema: {
      DATA_DIR: envField.string({ context: 'server', access: 'secret', default: './data' }),
      SMTP_HOST: envField.string({ context: 'server', access: 'secret', optional: true }),
      SMTP_PORT: envField.number({ context: 'server', access: 'secret', default: 587 }),
      SMTP_SICURO: envField.boolean({ context: 'server', access: 'secret', default: false }),
      SMTP_USER: envField.string({ context: 'server', access: 'secret', optional: true }),
      SMTP_PASSWORD: envField.string({ context: 'server', access: 'secret', optional: true }),
      MAIL_MITTENTE: envField.string({ context: 'server', access: 'secret', optional: true }),
      MAIL_DESTINATARIO: envField.string({ context: 'server', access: 'secret', default: 'contactme@ipelle.eu' }),
    },
  },
});
