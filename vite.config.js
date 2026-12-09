import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './', // makes the built site work on GitHub Pages sub-paths
  plugins: [react(), tailwindcss()],
})
