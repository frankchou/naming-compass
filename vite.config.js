import { defineConfig } from 'vite'

export default defineConfig({
  // 靜態資源根目錄即為專案根
  root: '.',
  build: {
    outDir: 'dist',
  },
  server: {
    // npm run dev:ui 時，/api/* 代理到 vercel dev（port 3000）
    // 若只跑 vite，AI 功能需同時啟動 vercel dev 或改為 npm run dev
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})
