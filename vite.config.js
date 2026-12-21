import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

const prerenderPortfolio = {
  name: 'portfolio-initial-html',
  async transformIndexHtml(html, context) {
    if (!context.server) return html
    const { render } = await context.server.ssrLoadModule('/src/entry-server.jsx')
    return html.replace('<div id="root"></div>', `<div id="root">${render()}</div>`)
  },
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), prerenderPortfolio],
  ssr: { noExternal: ['gsap'] },
  server: { watch: { ignored: ['**/.browser-check/**', '**/.checks/**'] } },
  build: { assetsInlineLimit: 4096 }
})
