import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 57299,
    proxy: {
      '/api': 'http://localhost:54994',
      '/socket.io': {
        target: 'http://localhost:54994',
        ws: true,
      },
    },
  },
});
