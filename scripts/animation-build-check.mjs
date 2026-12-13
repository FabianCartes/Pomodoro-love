import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// Validate the animation module as an independent entry, including local WASM.
const root = fileURLToPath(new URL('../', import.meta.url));
await build({
  root,
  configFile: false,
  plugins: [react()],
  publicDir: false,
  build: {
    outDir: 'node_modules/.cache/pomodoro-animation-check',
    emptyOutDir: true,
    rollupOptions: {
      input: 'src/animation/index.js',
      preserveEntrySignatures: 'strict',
      external: ['react', 'react-dom', 'react/jsx-runtime'],
    },
    chunkSizeWarningLimit: 800,
  },
});
