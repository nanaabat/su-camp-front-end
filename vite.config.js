import { copyFileSync, existsSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

function githubPagesSpa() {
  return {
    name: 'github-pages-spa',
    closeBundle() {
      const dist = path.resolve('dist')
      const index = path.join(dist, 'index.html')
      if (!existsSync(index)) return
      copyFileSync(index, path.join(dist, '404.html'))
      writeFileSync(path.join(dist, '.nojekyll'), '')
    }
  }
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [vue(), githubPagesSpa()],
  server: {
    port: 5173,
    host: '127.0.0.1'
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.js']
  }
})
