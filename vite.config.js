
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Food Care',
        short_name: 'Food Care',
        description: 'WE CARE ABOUT YOUR FOOD.',
        theme_color: '#82947A',
        background_color: '#F7F3ED',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        icons: [
  {
    src: '/food-care-icon.svg',
    sizes: 'any',
    type: 'image/svg+xml',
    purpose: 'any'
  }
]
      }
    })
  ]
});
