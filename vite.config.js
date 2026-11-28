import { defineConfig } from 'vite'
import { cpSync, existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

export default defineConfig({
  publicDir: false,
  plugins: [{
    name: 'copy-dataset',
    closeBundle() {
      const out = resolve('dist/dataset')
      mkdirSync(out, { recursive: true })
      cpSync(resolve('dataset/data'), resolve(out, 'data'), { recursive: true })
      cpSync(resolve('dataset/images'), resolve(out, 'images'), { recursive: true })
    }
  }]
})
