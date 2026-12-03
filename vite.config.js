import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the build works at https://snydergj.github.io/control-cabinet-trainer/
// (and any other sub-path or static host) without changes.
export default defineConfig({
  plugins: [react()],
  base: './',
});
