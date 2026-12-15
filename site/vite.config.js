import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, searchForWorkspaceRoot } from 'vite'

const siteRoot = fileURLToPath(new URL('.', import.meta.url))
const platesDirectory = fileURLToPath(new URL('../assets/plates/', import.meta.url))

export default defineConfig({
  base: '/pusat-informasi-pidana-demo/',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    fs: {
      allow: [searchForWorkspaceRoot(siteRoot), platesDirectory],
    },
  },
  plugins: [react(), tailwindcss()],
})
