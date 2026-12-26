import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Served from https://wildclown.github.io/portifolio/
export default defineConfig({
  plugins: [react()],
  base: '/portifolio/',
})
