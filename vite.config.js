import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const r = (p) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig(({ mode }) => ({
  root: r('./client'),
  base: mode === 'static' ? './' : '/',
  plugins: [react()],
  resolve: { alias: { '@shared': r('./shared') } },
  server: {
    port: 5173,
    host: true,
    proxy: { '/api': 'http://localhost:4000' },
    fs: { allow: [r('.')] }
  },
  build: {
    outDir: mode === 'static' ? r('./dist-static') : r('./dist'),
    emptyOutDir: true
  }
}));
