import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Bei eigener Domain hier ändern (z. B. https://www.mifilipa.at)
export default defineConfig({
  site: 'https://mifilipa.netlify.app',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      filter: (page) => !/\/(danke|warenkorb|404)\/?$/.test(page),
    }),
  ],
  image: { responsiveStyles: true },
});
