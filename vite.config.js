import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { seo } from './seo.js'

// base './' keeps every path relative, so the build works on any host or subfolder.
export default defineConfig({
  base: './',
  plugins: [react(), seo()],
  build: { target: 'es2020', assetsInlineLimit: 0, cssCodeSplit: false },
})
