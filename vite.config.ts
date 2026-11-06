import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

const base = process.env.APP_BASE_PATH || '/';

export default defineConfig(({ mode }) => ({
  base,
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      // Dev-only tracks compile into the local build only. In production this
      // resolves to an empty module, so the files and their markdown never enter
      // the bundle — even though they still exist on this machine.
      '#dev-tracks': path.resolve(
        __dirname,
        mode === 'production' ? './src/tracks/empty.ts' : './src/tracks/dev/index.ts',
      ),
    },
  },
  server: { port: 5173, open: true },
}));
