import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json';

/** 个人版仅加载同源资源。 */
function injectCsp(): Plugin {
  const csp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "connect-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
  return {
    name: 'inject-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`);
    },
  };
}

export default defineConfig({
  // 相对 base：兼容 GitHub Pages 项目子路径部署与任意安装目录
  base: './',
  plugins: [
    react(),
    injectCsp(),
    VitePWA({
      registerType: 'prompt',
      // Both icon sizes are already included by the PNG glob. List them only once.
      includeManifestIcons: false,
      manifest: {
        name: '琳琳记账',
        short_name: '琳琳记账',
        description: '随手记收支，账本保存在本机。',
        lang: 'zh-CN',
        display: 'standalone',
        theme_color: '#0B0E13',
        background_color: '#0B0E13',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,txt}'],
        navigateFallback: 'index.html',
      },
    }),
  ],
  server: { host: true },
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          // 图表也随首次安装缓存。
          if (/[\\/]node_modules[\\/]chart\.js[\\/]/.test(id) || /[\\/]node_modules[\\/]@kurkle[\\/]/.test(id)) {
            return 'chart';
          }
          if (/[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler|@remix-run)[\\/]/.test(id)) {
            return 'react-vendor';
          }
          return undefined;
        },
      },
    },
  },
});
