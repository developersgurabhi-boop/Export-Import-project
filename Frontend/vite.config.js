import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '')

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    server: {
      // Local API calls go through the dev server, so the browser needs no CORS access.
      proxy: {
        '/api': {
          target: env.API_PROXY_TARGET || 'https://api.singhroadlinks.com',
          changeOrigin: true,
        },
      },
    },
  }
})
