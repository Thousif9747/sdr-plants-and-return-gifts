import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const apiOrigin = process.env.SDR_PLANTS_API_ORIGIN || 'http://127.0.0.1:8000';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  server: {
    proxy: Object.fromEntries(
      ['/api', '/media', '/django-admin', '/static'].map(path => [path, apiOrigin]),
    ),
  },
});
