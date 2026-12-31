import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'electron-vite';
import type { Plugin } from 'vite';

const CSP =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; font-src 'self'; base-uri 'none'; form-action 'none'";

// 개발 서버는 새로고침용 인라인 스크립트가 필요해 막히므로, 빌드 결과에만 CSP를 넣는다.
const cspPlugin: Plugin = {
  name: 'add-csp',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
      injectTo: 'head-prepend',
    },
  ],
};

export default defineConfig({
  main: {
    build: { rolldownOptions: { input: resolve('src/main/index.ts') } },
  },
  preload: {
    build: {
      rolldownOptions: {
        input: resolve('src/preload/index.ts'),
        // sandbox가 켜진 preload는 ES 모듈을 읽지 못해 CommonJS로 만든다.
        output: { format: 'cjs', entryFileNames: '[name].cjs' },
      },
    },
  },
  renderer: {
    root: 'src/renderer',
    plugins: [react(), tailwindcss(), cspPlugin],
    build: {
      rolldownOptions: {
        input: {
          panel: resolve('src/renderer/panel/index.html'),
          selector: resolve('src/renderer/selector/index.html'),
          settings: resolve('src/renderer/settings/index.html'),
        },
      },
    },
  },
});
