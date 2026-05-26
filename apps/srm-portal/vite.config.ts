import { defineConfig } from '@vben/vite-config';

import ElementPlus from 'unplugin-element-plus/vite';

export default defineConfig(async () => {
  return {
    application: {},
    vite: {
      plugins: [
        ElementPlus({
          format: 'esm',
        }),
      ],
      server: {
        proxy: {
          '/api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api/, ''),
            // mock代理目标地址
            target: 'https://srm.bowkerasia.com/srm/portal/',
            ws: true,
          },
          '/auth-api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/auth-api/, ''),
            // mock代理目标地址
            target: 'https://baseportal.bowkerasia.com/baseportal/api/',
            ws: true,
          },
        },
      },
    },
  };
});
