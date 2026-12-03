import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// The accounts API is plain PHP (server/api), served by Apache from XAMPP at
// http://localhost/lorekeep/api/. In `npm run dev`, /api is proxied there so the
// app's relative `api/…` calls and the session cookie work the same as deployed.
const API_TARGET = process.env.LOREKEEP_API ?? 'http://localhost'
const API_PATH = '/lorekeep/api'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: API_TARGET,
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api/, API_PATH),
        cookiePathRewrite: { [`${API_PATH}/`]: '/api/' },
      },
    },
  },
})
