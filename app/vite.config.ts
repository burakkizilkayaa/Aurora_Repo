import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Relative asset paths, so the built `dist/` works from any address or sub-folder (and from a zip).
  base: './',
  plugins: [react(), tailwindcss()],
})
