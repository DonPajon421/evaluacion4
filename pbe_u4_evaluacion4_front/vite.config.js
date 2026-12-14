import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// El front llama a /api/... y Vite lo reenvía a Django (sin CORS).
// Si tu Django corre en otro puerto: BACKEND=http://127.0.0.1:8001 npm run dev
const BACKEND = process.env.BACKEND || 'http://127.0.0.1:8000'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: BACKEND,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
