import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],

  // 静态部署时使用相对路径（Vercel / GitHub Pages / Netlify 通用）
  base: './',

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsInlineLimit: 4096,
    minify: 'esbuild',
    sourcemap: false,
  },

  server: {
    port: 5176,
    open: true,
    host: '127.0.0.1',
  },

  preview: {
    port: 4176,
    host: '127.0.0.1',
  },
});
