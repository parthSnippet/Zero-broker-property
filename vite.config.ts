import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {INITIAL_PROPERTIES} from './src/data/mockData.ts';
import {
  buildSitemapEntries,
  renderRobotsTxt,
  renderSitemapXml,
} from './src/seo/sitemap.ts';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ and generates fresh static sitemap.xml & robots.txt
      // for static hosts like Netlify. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const rootDir = import.meta.dirname;
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          if (fs.existsSync(distDir)) {
            const siteOrigin =
              process.env.URL ||
              process.env.DEPLOY_PRIME_URL ||
              'https://splendorous-trifle-e5adf9.netlify.app';
            const entries = buildSitemapEntries({
              origin: siteOrigin,
              properties: INITIAL_PROPERTIES,
            });
            fs.writeFileSync(
              path.join(distDir, 'sitemap.xml'),
              renderSitemapXml(entries),
              'utf-8'
            );
            fs.writeFileSync(
              path.join(distDir, 'robots.txt'),
              renderRobotsTxt(siteOrigin),
              'utf-8'
            );
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
