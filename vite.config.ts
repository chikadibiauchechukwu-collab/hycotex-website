import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // The lazy three.js chunk is intentionally large; it is fetched only when
    // a 3D view mounts and is heavily compressed (≈295 kB gzip).
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      output: {
        /**
         * Keep the heavy 3D and motion libraries in their own cacheable
         * chunks. They are still loaded on demand: PumpScene is lazy, and the
         * three chunk is only fetched when a 3D view mounts.
         */
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('three') || id.includes('@react-three')) return 'three';
          if (id.includes('gsap')) return 'gsap';
          if (id.includes('framer-motion')) return 'motion';
          return undefined;
        },
      },
    },
  },
});
