import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({ plugins: [tailwindcss()], base: './', server: { host: '0.0.0.0', allowedHosts: ['terminal.local'] } })
