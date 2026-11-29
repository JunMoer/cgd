import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// GitHub Pages 部署在 /cgd/ 子路径，ECS 部署在根路径。
// 通过 BASE_PATH 环境变量覆盖，未设置时构建默认走 /cgd/。
export default defineConfig(({ command }) => ({
  plugins: [vue()],
  base: process.env.BASE_PATH || (command === 'build' ? '/cgd/' : '/'),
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
