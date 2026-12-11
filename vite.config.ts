import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [react(), tailwindcss(), VitePWA({
    injectRegister: false,
    includeAssets: ['app-icon.svg'],
    manifest: {
      name: 'LirikSlide Studio', short_name: 'LirikSlide', lang: 'id',
      start_url: './', display: 'standalone', theme_color: '#10141c', background_color: '#10141c',
      icons: [{ src: 'app-icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,svg,webmanifest}'],
      cleanupOutdatedCaches: true,
      skipWaiting: false,
      clientsClaim: false,
    },
  })],
});
