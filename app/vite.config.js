import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// 生产构建部署在 https://junmoer.github.io/cgd/ 子路径下，
// 开发服务器仍在根路径，避免本地访问变成 /cgd/ 前缀。
export default defineConfig(({ command }) => ({
  plugins: [vue()],
  base: command === 'build' ? '/cgd/' : '/',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    open: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
  },
  build: {
    outDir: 'dist',
  },
}))
