import { defineConfig } from 'vite'

export default defineConfig({
  root: 'site',
  base: '/ChessNerd/',
  build: { outDir: '../dist', emptyOutDir: true },
})
