import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Minimal Vite config. Add a proxy / env-driven targets / aliases /
// linter integration as you see fit.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
