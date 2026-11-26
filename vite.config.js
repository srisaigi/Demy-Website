import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:4173',
        changeOrigin: true,
      },
      '/admin': {
        target: 'http://localhost:4173',
        changeOrigin: true,
      },
      '/admin-login.html': {
        target: 'http://localhost:4173',
        changeOrigin: true,
      }
    }
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
  }
});
