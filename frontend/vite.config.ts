/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Same-origin in development so the httpOnly refresh cookie works without CORS tricks.
    proxy: { '/api': 'http://localhost:8000' },
  },
  // The charting library (~570 kB) is one chunk, loaded only when a chart page opens.
  build: { chunkSizeWarningLimit: 700 },
  test: { environment: 'jsdom', globals: true, setupFiles: './src/test-setup.ts' },
})
