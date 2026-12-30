import { resolve } from 'node:path';
import { defineConfig, type Plugin, type UserConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json';

// GitHub Pages subpath. All assets and PWA paths use this base.
export const BASE_PATH = '/alMathurat-tracker/';

// Dev-only helper: tokens.css references ../fonts/*.woff2 (relative to the
// built assets folder). In the Vite dev server the stylesheet lives under
// /src/styles/, so map /src/fonts/* to the real public /fonts/* files.
function devFontAlias(): Plugin {
  return {
    name: 'nmc-dev-font-alias',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url?.startsWith('/src/fonts/')) {
          req.url = req.url.replace('/src/fonts/', '/fonts/');
        }
        next();
      });
    }
  };
}

// Inject strict offline CSP only into the Android APK build.
function androidCsp(): Plugin {
  const policy =
    "default-src 'self'; connect-src 'none'; img-src 'self' data:; " +
    "style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; font-src 'self'";
  return {
    name: 'nmc-android-csp',
    transformIndexHtml(html) {
      return html.replace(
        '</title>',
        `</title>\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`
      );
    }
  };
}

export default defineConfig((): UserConfig => {
  const buildTarget = process.env.BUILD_TARGET === 'android' ? 'android' : 'web';
  const isAndroid = buildTarget === 'android';

  return {
    base: isAndroid ? './' : BASE_PATH,
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
      __BUILD_TARGET__: JSON.stringify(buildTarget)
    },
    plugins: [
      react(),
      ...(isAndroid
        ? [devFontAlias(), androidCsp()]
        : [
            VitePWA({
              registerType: 'autoUpdate',
              minify: false,
              includeAssets: ['favicon.svg', 'icons/*.png', 'fonts/*.woff2'],
              manifest: {
                name: 'NurMathurat Ceria — Al-Mathurat Tracker',
                short_name: 'NurMathurat',
                description:
                  'Kids-friendly Al-Mathurat daily counter for Subuh and Asar. Offline, private, no login.',
                lang: 'ms',
                start_url: BASE_PATH,
                scope: BASE_PATH,
                display: 'standalone',
                background_color: '#FFF6DC',
                theme_color: '#0F8B6D',
                icons: [
                  { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
                  { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
                  {
                    src: 'icons/icon-maskable-512.png',
                    sizes: '512x512',
                    type: 'image/png',
                    purpose: 'maskable'
                  }
                ]
              },
              workbox: {
                globPatterns: ['**/*.{js,css,html,svg,png,json,woff2,webmanifest}'],
                navigateFallback: `${BASE_PATH}index.html`,
                maximumFileSizeToCacheInBytes: 4 * 1024 * 1024
              }
            })
          ])
    ],
    resolve: isAndroid
      ? {
          alias: {
            'virtual:pwa-register': resolve(__dirname, 'src/platform/pwaStub.ts')
          }
        }
      : undefined,
    build: {
      sourcemap: false,
      minify: 'esbuild',
      target: 'es2020',
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom']
          }
        }
      }
    },
    server: {
      watch: {
        ignored: ['**/.loop/**', '**/docs/**', '**/.git/**']
      }
    }
  };
});
