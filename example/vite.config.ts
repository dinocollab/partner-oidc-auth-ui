import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'dinocollab-oidc-auth-ui': path.resolve(__dirname, '../src/index.ts'),
    },
  },
  define: {
    // Defines process.env as an empty object so legacy libraries don't crash
    'process.env': {},
    // Some libraries specifically check this to see if they are running in a browser
    'process.browser': true,
  },
  server: {
    port: 3000,
    open: true,

  },
  base: '/admin/'
});
