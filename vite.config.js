import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa';
// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: { enabled: true },

      manifest: {
        name: 'Saptak Music',
        short_name: 'Saptak Music',
        description: 'Learn Indian classical music with Saptak App',
        start_url: '/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        icons: [
          { src: '/icons/logo.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/logo.png', sizes: '512x512', type: 'image/png' }
        ]
      }
    })
  ],
})
