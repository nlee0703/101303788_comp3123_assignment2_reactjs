import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The dev server runs on port 3000, the origin the backend allows through CORS
export default defineConfig({
  plugins: [react()],
  server: { port: 3000, strictPort: true },
  preview: { port: 3000, strictPort: true }
});
