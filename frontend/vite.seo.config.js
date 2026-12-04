import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }, dedupe: ['react', 'react-dom', 'react-router-dom'] },
  ssr: { noExternal: true },
  build: { ssr: 'src/entry-seo.jsx', outDir: 'server-dist', emptyOutDir: true, copyPublicDir: false, rollupOptions: { output: { entryFileNames: 'render.mjs' } } },
})
