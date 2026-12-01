import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Saat development, request /api, /media, /admin diteruskan ke Django (port 8000)
// sehingga frontend memakai URL relatif yang sama seperti di produksi.
const backend = 'http://127.0.0.1:8000'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': backend,
      '/media': backend,
      '/admin': backend,
      '/static': backend,
    },
  },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: { vendor: ['react', 'react-dom', 'react-router-dom'] },
      },
    },
  },
})
