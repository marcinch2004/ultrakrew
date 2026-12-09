import { defineConfig } from 'astro/config';
import { adminIndexPlugin } from './src/server/admin-index';
import { localMediaPlugin } from './src/server/local-media';

export default defineConfig({
  site: 'https://ultrakrew.pl',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  redirects: {
    '/homepage/': '/',
  },
  vite: {
    plugins: [adminIndexPlugin(), localMediaPlugin()],
  },
});
