import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Dev proxy (only for `npm run dev`): the browser calls the Vite server (same origin,
    // so no CORS), and Vite forwards the request to the backend service:
    //   /api/catalog/trails  ->  http://localhost:8001/trails   (prefix removed)
    // In the Docker image nginx does the same job (nginx.conf), later the gateway.
    proxy: {
      '/api/catalog': {
        target: 'http://localhost:8001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/catalog/, ''),
      },
    },
  },
})
