import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function preloadFontsPlugin() {
  return {
    name: 'preload-latin-fonts',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const tags = Object.keys(ctx.bundle)
          .filter((file) => file.endsWith('.woff2'))
          .sort()
          .map((file) => ({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'font',
              type: 'font/woff2',
              href: `/${file}`,
              crossorigin: ''
            },
            injectTo: 'head'
          }));
        return { html, tags };
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadFontsPlugin()],
  build: {
    assetsInlineLimit: 0
  }
});
