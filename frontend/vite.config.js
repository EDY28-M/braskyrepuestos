import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export default defineConfig(async ({ mode, command }) => {
  if (mode === 'demo' && command === 'build') throw new Error('La demo solo se ejecuta localmente con npm run demo. Usa npm run build para el frontend real.');
  const env = loadEnv(mode, process.cwd(), '');
  const plugins = [react(), tailwindcss(), { name: 'spa-fallback', closeBundle() {
    copyFileSync('dist/index.html', 'dist/404.html');
    const publicHtml = readFileSync('dist/index.html', 'utf8');
    const privateHtml = publicHtml
      .replace(/<!-- Google Tag Manager(?: \(noscript\))? -->[\s\S]*?<!-- End Google Tag Manager(?: \(noscript\))? -->/g, '')
      .replace(/<!-- Google tag \(gtag\.js\) -->[\s\S]*?<!-- End Google tag \(gtag\.js\) -->/g, '')
      .replace('</head>', '<meta name="robots" content="noindex, nofollow" /></head>');
    writeFileSync('dist/private-index.html', privateHtml);
    const site = (env.VITE_SITE_URL || 'http://localhost:5178').replace(/\/$/, '');
    writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /vendedor/\nDisallow: /login\nSitemap: ${site}/sitemap.xml\n`);
    const urls = ['/', '/repuestos'].map(p => `<url><loc>${site}${p}</loc></url>`).join('');
    writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  } }];
  if (command === 'serve' && mode === 'demo') {
    const { demoPlugin } = await import('./demo/server.mjs');
    plugins.push(demoPlugin());
  }
  return {
    plugins,
    define: { __APP_VERSION__: JSON.stringify('1.0.0') },
    resolve: {
      dedupe: ['react', 'react-dom', 'react-router-dom'],
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      host: '127.0.0.1', port: mode === 'demo' ? 5179 : 5178, strictPort: true,
      headers: { 'Cache-Control': 'no-store' },
      proxy: mode === 'demo' ? undefined : Object.fromEntries(['/api'].map(path => [path, { target: env.BRASKY_API_PROXY || 'http://127.0.0.1:5080', changeOrigin: true }])),
    },
    preview: { host: '127.0.0.1', port: 4178, strictPort: true },
    build: { manifest: true, target: 'es2020', sourcemap: false, rollupOptions: { output: { manualChunks: { 'react-vendor': ['react', 'react-dom', 'react-router-dom'], 'query-vendor': ['@tanstack/react-query'], 'xlsx-vendor': ['xlsx'] } } } },
  };
});
