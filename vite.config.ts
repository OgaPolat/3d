import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Project Pages URL: https://ogapolat.github.io/3d/
const base = process.env.GITHUB_ACTIONS === 'true' ? '/3d/' : '/';

export default defineConfig({
  base,
  plugins: [react()],
  server: { host: '0.0.0.0' },
});