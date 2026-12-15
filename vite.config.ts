import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

/** Adds sha384 Subresource Integrity (SRI) attributes to finalized JS/CSS tags in dist/index.html. */
function sriPlugin(): Plugin {
  let outDir = 'dist'
  return {
    name: 'horus-sri',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir || 'dist'
    },
    closeBundle() {
      const indexPath = path.resolve(outDir, 'index.html')
      if (!fs.existsSync(indexPath)) return
      let html = fs.readFileSync(indexPath, 'utf8')
      const hashFor = (href: string): string | null => {
        const rel = href.replace(/^\//, '')
        const filePath = path.resolve(outDir, rel)
        if (!fs.existsSync(filePath)) return null
        const buf = fs.readFileSync(filePath)
        return `sha384-${createHash('sha384').update(buf).digest('base64')}`
      }
      html = html
        .replace(/<script([^>]*)\ssrc="([^"]+)"([^>]*)>/g, (full, pre, src, post) => {
          if (/integrity=/.test(full)) return full
          const integrity = hashFor(src)
          if (!integrity) return full
          const cors = /crossorigin/.test(full) ? '' : ' crossorigin="anonymous"'
          return `<script${pre} src="${src}"${post} integrity="${integrity}"${cors}>`
        })
        .replace(/<link([^>]*)\shref="([^"]+)"([^>]*)>/g, (full, pre, href, post) => {
          if (/integrity=/.test(full) || !/rel="(stylesheet|modulepreload)"/.test(full)) return full
          const integrity = hashFor(href)
          if (!integrity) return full
          const cors = /crossorigin/.test(full) ? '' : ' crossorigin="anonymous"'
          return `<link${pre} href="${href}"${post} integrity="${integrity}"${cors}>`
        })
      fs.writeFileSync(indexPath, html, 'utf8')
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), sriPlugin()],
  server: {
    proxy: {
      '/vlr-api': {
        target: 'https://vlrggapi.vercel.app',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/vlr-api/, ''),
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'react-vendor'
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'lucide-icons'
          }
        },
      },
    },
  },
})
