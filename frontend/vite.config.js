import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.NODE_ENV === 'production' ? '/AI-Trip-Planner/' : '/', // Use base path only in production
  plugins: [react()],
})
