import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// En desarrollo, /api se reenvía a la API local de Spring Boot (sin CORS).
// En producción, vercel.json hace lo mismo hacia Render.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': process.env.MOLLET_API ?? 'http://localhost:8080',
    },
  },
})
