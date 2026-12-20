import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import { legacyData } from './plugins/legacy-data';

export default defineConfig({
  // Relative base: the build works under any GitHub Pages subpath.
  base: './',
  plugins: [react(), tailwindcss(), legacyData()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // The bundle is mostly the trip data itself (about 220 kB gzipped); one chunk is fine.
  build: { chunkSizeWarningLimit: 800 },
  server: { fs: { allow: ['..'] } },
});
