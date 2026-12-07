import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { handleQuote } from './server/quote.mjs';

const site = process.env.SITE_URL || 'https://www.residencesoleluna.it';

/** Destinazioni senza hash: il file statico non sempre conserva l'ancora. L'ancora è nel CSV. */
const redirects = {
  '/residence-calabria-piscina-animazione-lido/residence-calabria-praia-a-mare-animazione':
    '/residence-calabria-piscina-animazione-lido#animazione',
  '/residence-calabria-piscina-animazione-lido/residence-calabria-praia-a-mare-giochi-barbecue':
    '/residence-calabria-piscina-animazione-lido#giochi',
  '/residence-calabria-praia-scalea': '/contatti',
  '/residence-calabria-praia-scalea/richiedi-preventivo': '/contatti#preventivo',
  '/residence-calabria-praia-scalea/prenota': '/contatti#preventivo',
};

export default defineConfig({
  site,
  trailingSlash: 'never',
  output: 'static',
  integrations: [sitemap()],
  vite: {
    plugins: [
      {
        name: 'quote-dev',
        configureServer(devServer) {
          devServer.middlewares.use(async (req, res, next) => {
            if (req.url?.split('?')[0] !== '/api/preventivo') return next();
            if (req.method !== 'POST') {
              res.statusCode = 405;
              res.end();
              return;
            }
            try {
              const chunks = [];
              for await (const chunk of req) chunks.push(chunk);
              const raw = Buffer.concat(chunks).toString('utf8');
              const result = await handleQuote(raw ? JSON.parse(raw) : {});
              res.statusCode = result.status;
              res.setHeader('content-type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ ok: result.ok, message: result.message }));
            } catch {
              res.statusCode = 400;
              res.setHeader('content-type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ ok: false, message: 'Controlla i campi e invia di nuovo.' }));
            }
          });
        },
      },
    ],
  },
  redirects: Object.fromEntries(
    Object.entries(redirects).map(([source, destination]) => [
      source,
      { status: 301, destination },
    ]),
  ),
});
