// vite.config.js (or .ts)
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // <--- IMPORT THE NEW PLUGIN

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // <--- ADD THE PLUGIN TO THE ARRAY
  ],
})