import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Caminhos relativos: funciona na raiz (Netlify) e em subpasta (GitHub Pages).
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*'],
      manifest: {
        name: 'Xeque: xadrez contra o robô',
        short_name: 'Xeque',
        description: 'Jogue xadrez contra o Stockfish, do iniciante ao impossível.',
        lang: 'pt-BR',
        display: 'standalone',
        start_url: './',
        scope: './',
        background_color: '#12181f',
        theme_color: '#12181f',
        categories: ['games'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{html,js,css,wasm}', '**/*-latin-*.woff2'],
        globIgnores: ['**/*-latin-ext-*'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
      },
    }),
  ],
})
