import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // `npm start` gera o build otimizado e o serve na mesma porta que o sistema sempre usou.
  preview: {
    port: 5173,
    strictPort: true,
  },
})
