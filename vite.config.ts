import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: process.env.VITE_BASE || '/dervis-davetiye/',
  server: { port: 5130, strictPort: true },
  preview: { port: 5130 },
  plugins: [react(), tailwindcss()],
});
