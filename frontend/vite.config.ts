// vite.config.ts - Configuration for Vite (the frontend build tool).
// The dev server runs on port 5173 by default.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
