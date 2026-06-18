import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';
import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  output: 'server',
  adapter: cloudflare(),
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  integrations: [
    react(),
    tailwind({
      applyBaseStyles: false,
    }),
  ],
  vite: {
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'lucide-react',
        'sonner',
        'clsx',
        'tailwind-merge',
        'zod',
        '@radix-ui/react-dialog',
        '@radix-ui/react-dropdown-menu',
        '@radix-ui/react-label',
        '@radix-ui/react-select',
        '@radix-ui/react-separator',
        '@radix-ui/react-slot',
        '@radix-ui/react-switch',
        '@radix-ui/react-tabs',
        '@dnd-kit/core',
        '@dnd-kit/sortable',
        '@dnd-kit/utilities',
      ],
    },
    build: {
      rollupOptions: {
        output: {
          // Polyfill MessageChannel for workerd runtime (react-dom/server.browser needs it).
          // Also includes the process polyfill that @astrojs/cloudflare normally adds.
          banner: [
            'globalThis.process ??= {}; globalThis.process.env ??= {};',
            'if (typeof globalThis.MessageChannel === "undefined") {',
            '  globalThis.MessageChannel = class MessageChannel {',
            '    constructor() {',
            '      this.port1 = { onmessage: null };',
            '      const p1 = this.port1;',
            '      this.port2 = { postMessage() { if (p1.onmessage) queueMicrotask(p1.onmessage); } };',
            '    }',
            '  };',
            '}',
          ].join('\n'),
        },
      },
    },
  },
  devToolbar: {
    enabled: false,
  },
});

