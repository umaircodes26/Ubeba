import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

function spaPreviewFallback() {
  return {
    name: 'ubeba-spa-fallback',
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url?.split('?')[0] || '/';
        const isAsset =
          url.startsWith('/assets/') ||
          url.startsWith('/@') ||
          /\.[a-z0-9]+$/i.test(url);
        if (!isAsset) {
          const distCandidate = resolve(process.cwd(), 'dist', url.slice(1));
          const indexCandidate = resolve(distCandidate, 'index.html');
          if (!existsSync(distCandidate) && !existsSync(indexCandidate)) {
            req.url = '/index.html';
          }
        }
        next();
      });
    },
  };
}

export default defineConfig({
  base: process.env.UBEBA_BASE || '/',
  appType: 'spa',
  plugins: [spaPreviewFallback()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three-core',
              test: /node_modules[\\/]three[\\/]build[\\/]three\.core\.js$/,
            },
          ],
        },
      },
    },
  },
});
