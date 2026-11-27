import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  publicDir: '.generated',
  preview: { port: 4201, strictPort: true },
});
