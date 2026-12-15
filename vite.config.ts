import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // If 5173 is taken, stop with an error instead of quietly using 5174: the address must
    // stay fixed (bookmarks, and later Keycloak only accepts known redirect URLs).
    strictPort: true,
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
      '/api/profiles': {
        target: 'http://localhost:8002',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/profiles/, ''),
      },
      '/api/weather': {
        target: 'http://localhost:8005',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/weather/, ''),
      },
    },
  },
})
