import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Production origin: canonical, OG and sitemap depend on it.
export default defineConfig({
  site: 'https://numfill.scaleitpro.com',
  integrations: [sitemap()],
  trailingSlash: 'always',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  build: { format: 'directory', inlineStylesheets: 'auto' },
});
