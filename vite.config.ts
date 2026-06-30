import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// React + R3F. `dedupe` forces a single copy of React/three across the dep
// graph — without it @react-three/fiber can resolve a second React and throw
// "Invalid hook call".
export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ['react', 'react-dom', 'three', '@react-three/fiber'],
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'three', '@react-three/fiber', '@react-three/drei'],
  },
  build: {
    // split the heavy WebGL vendor out of the app bundle so it caches
    // independently and the app shell parses faster
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          r3f: ['@react-three/fiber', '@react-three/drei', '@react-three/postprocessing', 'postprocessing'],
          motion: ['gsap', 'framer-motion', 'lenis'],
          react: ['react', 'react-dom'],
        },
      },
    },
    chunkSizeWarningLimit: 900,
  },
  server: { host: true, port: 5180 },
});
