import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {createHash} from 'crypto';
import {defineConfig, Plugin} from 'vite';
import {generarPaginasCarrera} from './scripts/paginasCarrera.mjs';
import {MARCA, LEMA, TITULO} from './src/marca';

// URL pública del sitio: único lugar a cambiar si cambia el dominio.
// Se usa en las metas Open Graph/Twitter de index.html (%SITE_URL%) y en robots.txt/sitemap.xml.
const SITE_URL = 'https://simuladorpaes.vercel.app';

function sitePlugin(): Plugin {
  const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE_URL}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
</urlset>
`;
  // App instalable: nombre, colores e íconos (public/icons; fuentes del logo en scripts/logo).
  const manifest = JSON.stringify({
    name: MARCA,
    short_name: MARCA,
    description: 'Calcula tu ponderado PAES y compáralo con los cortes de cada carrera.',
    lang: 'es-CL',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#F7F8FA',
    theme_color: '#F7F8FA',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }, null, 2);
  const files: Record<string, [string, string]> = {
    'robots.txt': [robots, 'text/plain'],
    'sitemap.xml': [sitemap, 'application/xml'],
    'manifest.webmanifest': [manifest, 'application/manifest+json'],
  };
  return {
    name: 'site-url',
    transformIndexHtml: (html) =>
      html.replaceAll('%SITE_URL%', SITE_URL).replaceAll('%TITULO%', TITULO).replaceAll('%MARCA%', MARCA).replaceAll('%LEMA%', LEMA),
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const f = files[(req.url ?? '').replace(/^\//, '')];
        if (!f) return next();
        res.setHeader('Content-Type', f[1]);
        res.end(f[0]);
      });
    },
    generateBundle: {
      order: 'post', // después de que Vite emite index.html, para incluirlo en el service worker
      async handler(_opts, bundle) {
        // Sin repetidos: cache.addAll() falla entero si una URL aparece dos veces.
        const precache = [...new Set(['/', ...Object.keys(bundle).filter((f) => !f.endsWith('.map')).map((f) => `/${f}`),
          '/favicon.svg', '/favicon.ico', '/icons/simulapaes-icon.svg', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png', '/manifest.webmanifest'])];
        for (const [fileName, [source]] of Object.entries(files)) {
          if (fileName !== 'sitemap.xml') this.emitFile({ type: 'asset', fileName, source });
        }
        // Páginas estáticas por carrera (para Google) y sitemap con todas ellas.
        const paginas = await generarPaginasCarrera(SITE_URL, MARCA);
        for (const p of paginas) this.emitFile({ type: 'asset', fileName: p.fileName, source: p.source });
        const urls = [`${SITE_URL}/`, ...paginas.map((p) => p.url)];
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            ...urls.map((u) => `  <url><loc>${u}</loc></url>`),
            '</urlset>',
            '',
          ].join('\n'),
        });
        const plantilla = fs.readFileSync(new URL('./scripts/pwa/sw-plantilla.js', import.meta.url), 'utf8');
        const version = 'paes-' + createHash('sha1').update(precache.join() + plantilla).digest('hex').slice(0, 10);
        const sw = plantilla
          .replace('__VERSION__', version)
          .replace('__PRECACHE__', JSON.stringify(precache));
        this.emitFile({ type: 'asset', fileName: 'sw.js', source: sw });
      },
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), sitePlugin()],
    build: {
      rollupOptions: {
        output: {
          // El catálogo generado (~1 MB) va en su propio chunk; se carga con import() en data.ts.
          manualChunks(id) {
            if (id.includes('data2027.generated')) return 'catalogo-2027';
          },
        },
      },
      // Ese chunk de datos supera los 500 kB por diseño (88 kB gzip); el resto queda bajo el límite.
      chunkSizeWarningLimit: 1100,
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
