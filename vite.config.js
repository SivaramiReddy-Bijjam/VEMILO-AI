import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  "base": "/VEMILO-AI/",
  // Stage 3+: proxy the secure backend (holds the AI API keys) during development
  server: { proxy: { '/api': 'http://localhost:8787' } },
});
