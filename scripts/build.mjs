import { build } from 'vite'
import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

await build()
await build({
  logLevel: 'warn',
  build: {
    ssr: 'src/entry-server.jsx',
    outDir: '.checks/prerender',
    emptyOutDir: true,
    rollupOptions: { output: { entryFileNames: 'entry-server.mjs' } },
  },
})
const { render } = await import(pathToFileURL(path.resolve('.checks/prerender/entry-server.mjs')).href)
const indexPath = 'dist/index.html'
const template = await fs.readFile(indexPath, 'utf8')
const placeholder = '<div id="root"></div>'
if (!template.includes(placeholder)) throw new Error('Cannot find the portfolio render placeholder')
await fs.writeFile(indexPath, template.replace(placeholder, `<div id="root">${render()}</div>`))
console.log('Pre-rendered portfolio HTML in dist/index.html')
