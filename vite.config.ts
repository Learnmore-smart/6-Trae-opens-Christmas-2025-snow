import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: '/snow-2025/',
  plugins: [react()],
  server: {
    port: 3000,
  },
})
